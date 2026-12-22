import { boardWriter } from '../../realtime/boardWriter'
import { createObject, deleteObject, listObjects, updateObject } from '../../realtime/boardObjects'
import { AppError } from '../../shared/errors/AppError'
import type { CreateBoardObjectInput, UpdateBoardObjectInput } from '../../shared/schemas/boardObject'

const restUserId = (userId?: string) => userId ?? 'guest'

export const objectsService = {
  list(boardId: string) {
    return boardWriter.transact(boardId, (doc) => listObjects(doc))
  },

  create(boardId: string, input: CreateBoardObjectInput, userId?: string) {
    return boardWriter.transact(boardId, (doc) => createObject(doc, input, restUserId(userId)))
  },

  async update(boardId: string, objectId: string, changes: UpdateBoardObjectInput, userId?: string) {
    const updated = await boardWriter.transact(boardId, (doc) =>
      updateObject(doc, objectId, changes, restUserId(userId)),
    )

    if (!updated) {
      throw AppError.notFound('Object not found')
    }

    return updated
  },

  async remove(boardId: string, objectId: string) {
    const removed = await boardWriter.transact(boardId, (doc) => deleteObject(doc, objectId))

    if (!removed) {
      throw AppError.notFound('Object not found')
    }
  },
}
