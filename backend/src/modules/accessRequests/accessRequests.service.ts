import { boardEvents } from '../../realtime/boardEvents'
import { boardWriter } from '../../realtime/boardWriter'
import { BoardRole, canEditCanvas } from '../../shared/auth/roles'
import { AppError } from '../../shared/errors/AppError'
import { accessService } from '../access/access.service'
import { boardsRepository } from '../boards/boards.repository'

import { accessRequestsRepository } from './accessRequests.repository'

const requireBoard = async (boardId: string) => {
  const board = await boardsRepository.findById(boardId)

  if (!board) {
    throw AppError.notFound('Board not found')
  }

  return board
}

export const accessRequestsService = {
  async create(boardId: string, userId: string, message: string) {
    await requireBoard(boardId)

    const role = await accessService.resolveBoardRole({ boardId, userId })

    if (role && canEditCanvas(role)) {
      throw AppError.conflict('You can already edit this board')
    }

    await accessRequestsRepository.save(boardId, userId, { message, createdAt: Date.now() })

    boardWriter.notify(boardId, boardEvents.requestsChanged)

    return { status: 'pending' as const }
  },

  async getOwn(boardId: string, userId: string) {
    const request = await accessRequestsRepository.find(boardId, userId)

    return { status: request ? ('pending' as const) : ('none' as const) }
  },

  async list(boardId: string) {
    const requests = await accessRequestsRepository.list(boardId)
    const users = await accessRequestsRepository.findUsers(requests.map((item) => item.userId))
    const usersById = new Map(users.map((user) => [user.id, user]))

    return requests
      .flatMap((request) => {
        const user = usersById.get(request.userId)

        return user ? [{ user, message: request.message, createdAt: request.createdAt }] : []
      })
      .sort((a, b) => a.createdAt - b.createdAt)
  },

  async count(boardId: string) {
    return { count: await accessRequestsRepository.count(boardId) }
  },

  async approve(boardId: string, userId: string, role: BoardRole) {
    const board = await requireBoard(boardId)
    const wasPending = await accessRequestsRepository.remove(boardId, userId)

    if (!wasPending || userId === board.ownerId) {
      throw AppError.notFound('Request not found')
    }

    await boardsRepository.upsertMember(boardId, userId, role)

    boardWriter.notify(boardId, boardEvents.requestsChanged)
    boardWriter.notify(boardId, boardEvents.accessChanged)
    boardWriter.disconnectUser(boardId, userId)
  },

  async decline(boardId: string, userId: string) {
    await accessRequestsRepository.remove(boardId, userId)

    boardWriter.notify(boardId, boardEvents.requestsChanged)
  },
}
