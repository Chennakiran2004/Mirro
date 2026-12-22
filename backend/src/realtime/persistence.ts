import * as Y from 'yjs'

import { logger } from '../shared/logger/logger'

import { persistenceRepository } from './persistence.repository'

export const loadOrigin = 'mirro-persistence-load'

const flushDelayMs = 300

const compactionThreshold = 200

const autoVersionIntervalMs = 10 * 60 * 1000

const pendingUpdates = new Map<string, Uint8Array[]>()

const flushTimers = new Map<string, NodeJS.Timeout>()

const flushChains = new Map<string, Promise<void>>()

const toBytes = (data: Uint8Array): Uint8Array<ArrayBuffer> => {
  const copy = new Uint8Array(data.byteLength)

  copy.set(data)

  return copy
}

const writePending = async (boardId: string) => {
  const updates = pendingUpdates.get(boardId)

  if (!updates || updates.length === 0) {
    return
  }

  pendingUpdates.delete(boardId)

  try {
    await persistenceRepository.appendUpdate(boardId, toBytes(Y.mergeUpdates(updates)))
  } catch (error) {
    const queued = pendingUpdates.get(boardId) ?? []

    pendingUpdates.set(boardId, [...updates, ...queued])
    logger.error({ err: error, boardId }, 'Failed to persist board updates')

    throw error
  }
}

const flush = (boardId: string) => {
  const timer = flushTimers.get(boardId)

  if (timer) {
    clearTimeout(timer)
    flushTimers.delete(boardId)
  }

  const previous = flushChains.get(boardId) ?? Promise.resolve()
  const next = previous.catch(() => undefined).then(() => writePending(boardId))

  flushChains.set(boardId, next)

  return next
}

type StateEncoder = () => Uint8Array | Promise<Uint8Array>

const createSnapshot = async (boardId: string, encodeState: StateEncoder) => {
  await flush(boardId)

  const lastUpdateId = await persistenceRepository.findLastUpdateId(boardId)
  const latest = await persistenceRepository.findLatestSnapshot(boardId)
  const snapshotUpdateId = lastUpdateId ?? latest?.lastUpdateId ?? 0n
  const state = await encodeState()

  const snapshot = await persistenceRepository.createSnapshot(boardId, toBytes(state), snapshotUpdateId)

  await persistenceRepository.deleteUpdatesUpTo(boardId, snapshotUpdateId)
  await persistenceRepository.deleteUnusedSnapshots(boardId, snapshot.id)

  return snapshot
}

const createAutoVersionIfDue = async (boardId: string, snapshotId: string) => {
  const latest = await persistenceRepository.findLatestVersion(boardId)
  const isDue = !latest || Date.now() - latest.createdAt.getTime() >= autoVersionIntervalMs

  if (isDue) {
    await persistenceRepository.createVersion(boardId, snapshotId, null, null)
  }
}

export const boardPersistence = {
  async loadInto(boardId: string, doc: Y.Doc) {
    const snapshot = await persistenceRepository.findLatestSnapshot(boardId)
    const updates = await persistenceRepository.listUpdatesAfter(boardId, snapshot?.lastUpdateId ?? 0n)

    doc.transact(() => {
      if (snapshot) {
        Y.applyUpdate(doc, snapshot.data, loadOrigin)
      }

      updates.forEach((update) => {
        Y.applyUpdate(doc, update.data, loadOrigin)
      })
    }, loadOrigin)
  },

  queueUpdate(boardId: string, update: Uint8Array) {
    const queued = pendingUpdates.get(boardId) ?? []

    queued.push(update)
    pendingUpdates.set(boardId, queued)

    if (!flushTimers.has(boardId)) {
      const timer = setTimeout(() => {
        flush(boardId).catch(() => undefined)
      }, flushDelayMs)

      flushTimers.set(boardId, timer)
    }
  },

  flush,

  async flushAll() {
    await Promise.all([...pendingUpdates.keys()].map((boardId) => flush(boardId)))
  },

  async compactIfNeeded(boardId: string, doc: Y.Doc) {
    await flush(boardId)

    const updateCount = await persistenceRepository.countUpdates(boardId)

    if (updateCount === 0) {
      return
    }

    await persistenceRepository.touchBoard(boardId)

    if (updateCount < compactionThreshold) {
      return
    }

    const snapshot = await createSnapshot(boardId, () => Y.encodeStateAsUpdate(doc))

    await createAutoVersionIfDue(boardId, snapshot.id)
  },

  createSnapshot,

  async readSnapshotDoc(boardId: string, snapshotId: string) {
    const snapshot = await persistenceRepository.findSnapshot(boardId, snapshotId)

    if (!snapshot) {
      return null
    }

    const doc = new Y.Doc()

    Y.applyUpdate(doc, snapshot.data)

    return doc
  },
}
