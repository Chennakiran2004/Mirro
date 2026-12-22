import * as Y from 'yjs'

import { listObjects, replaceObjects } from '../../realtime/boardObjects'
import { boardWriter } from '../../realtime/boardWriter'
import { boardPersistence } from '../../realtime/persistence'
import { persistenceRepository } from '../../realtime/persistence.repository'
import { AppError } from '../../shared/errors/AppError'

import { historyRepository } from './history.repository'

type VersionRecord = {
  id: string
  name: string | null
  createdAt: Date
  author: { id: string; name: string } | null
}

const toVersion = (version: VersionRecord) => ({
  id: version.id,
  name: version.name,
  createdAt: version.createdAt,
  author: version.author,
  isAutomatic: version.author === null && version.name === null,
})

const saveVersion = async (boardId: string, name: string | null, authorId: string | null) => {
  const snapshot = await boardPersistence.createSnapshot(boardId, () =>
    boardWriter.transact(boardId, (doc) => Y.encodeStateAsUpdate(doc)),
  )

  return persistenceRepository.createVersion(boardId, snapshot.id, name, authorId)
}

export const historyService = {
  async list(boardId: string) {
    const versions = await historyRepository.listVersions(boardId)

    return versions.map(toVersion)
  },

  async create(boardId: string, name: string | undefined, authorId: string | undefined) {
    const version = await saveVersion(boardId, name ?? null, authorId ?? null)

    return toVersion(version)
  },

  async restore(boardId: string, versionId: string, authorId: string | undefined) {
    const version = await historyRepository.findVersion(boardId, versionId)

    if (!version) {
      throw AppError.notFound('Version not found')
    }

    const snapshotDoc = await boardPersistence.readSnapshotDoc(boardId, version.snapshotId)

    if (!snapshotDoc) {
      throw AppError.notFound('Version data is no longer available')
    }

    const target = listObjects(snapshotDoc)

    await saveVersion(boardId, 'Before restore', authorId ?? null)
    await boardWriter.transact(boardId, (doc) => replaceObjects(doc, target))

    return { restoredObjects: target.length }
  },
}
