import type { AIJobType } from '../../generated/prisma/enums'
import { updateObject } from '../../realtime/boardObjects'
import { boardWriter } from '../../realtime/boardWriter'
import { AppError } from '../../shared/errors/AppError'

import { removeOperationObjects } from './ai.processor'
import { aiJobEvent, aiQueue } from './ai.queue'
import { aiRepository } from './ai.repository'
import type { UndoData } from './ai.schema'

type JobRecord = NonNullable<Awaited<ReturnType<typeof aiRepository.findById>>>

type StoredResult = Record<string, unknown> & {
  undone?: boolean
}

const readResult = (record: JobRecord): StoredResult | null =>
  typeof record.result === 'object' && record.result !== null && !Array.isArray(record.result)
    ? (record.result as StoredResult)
    : null

const toJob = (record: JobRecord) => {
  const result = readResult(record)
  const isUndone = result?.undone === true
  const changesBoard = record.type !== 'SUMMARIZE'

  return {
    id: record.id,
    type: record.type,
    status: record.status,
    attempts: record.attempts,
    error: record.error,
    result,
    isUndone,
    canUndo: changesBoard && record.status === 'DONE' && !isUndone,
    createdAt: record.createdAt,
  }
}

const requireJob = async (jobId: string) => {
  const record = await aiRepository.findById(jobId)

  if (!record) {
    throw AppError.notFound('AI job not found')
  }

  return record
}

export const aiService = {
  async start(boardId: string, userId: string, type: AIJobType, input: object) {
    const record = await aiRepository.create(boardId, userId, type, input)

    await aiQueue.enqueue(record.id)
    boardWriter.notify(boardId, aiJobEvent)

    return toJob(record)
  },

  async get(jobId: string) {
    return toJob(await requireJob(jobId))
  },

  async getBoardId(jobId: string) {
    const record = await requireJob(jobId)

    return record.boardId
  },

  async list(boardId: string) {
    const records = await aiRepository.listForBoard(boardId)

    return records.map(toJob)
  },

  async undo(jobId: string, userId: string) {
    const record = await requireJob(jobId)

    if (!toJob(record).canUndo) {
      throw AppError.conflict('This AI operation cannot be undone')
    }

    const undoData = (record.undoData ?? { moved: [] }) as UndoData

    await boardWriter.transact(record.boardId, (doc) => {
      removeOperationObjects(doc, record.id)

      undoData.moved.forEach((move) => {
        updateObject(doc, move.id, { x: move.x, y: move.y }, userId)
      })
    })

    const updated = await aiRepository.setResult(record.id, { ...readResult(record), undone: true })

    boardWriter.notify(record.boardId, aiJobEvent)

    return toJob(updated)
  },
}
