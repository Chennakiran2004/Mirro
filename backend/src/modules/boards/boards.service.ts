import { randomBytes } from 'node:crypto'

import { guestBoardLimit } from '../../shared/auth/guests'
import { BoardRole } from '../../shared/auth/roles'
import { boardEvents } from '../../realtime/boardEvents'
import { boardWriter } from '../../realtime/boardWriter'
import { AppError } from '../../shared/errors/AppError'

import { boardsRepository } from './boards.repository'
import type { AddMemberInput, CreateShareLinkInput } from './boards.schema'

const defaultBoardName = 'Untitled board'

const millisecondsPerDay = 24 * 60 * 60 * 1000

const createShareToken = () => randomBytes(24).toString('base64url')

const requireBoard = async (boardId: string) => {
  const board = await boardsRepository.findById(boardId)

  if (!board) {
    throw AppError.notFound('Board not found')
  }

  return board
}

export const boardsService = {
  async listForUser(userId: string) {
    const boards = await boardsRepository.listForUser(userId)

    return boards.map((board) => ({
      id: board.id,
      name: board.name,
      role:
        board.ownerId === userId ? BoardRole.OWNER : (board.members[0]?.role ?? BoardRole.VIEWER),
      memberCount: board._count.members + 1,
      updatedAt: board.updatedAt,
    }))
  },

  async create(userId: string, name: string | undefined, isGuest: boolean) {
    if (isGuest && (await boardsRepository.countOwned(userId)) >= guestBoardLimit) {
      throw AppError.forbidden(`Sign in to create more than ${guestBoardLimit} boards`)
    }

    const board = await boardsRepository.create(userId, name || defaultBoardName)

    return {
      id: board.id,
      name: board.name,
      role: BoardRole.OWNER,
      memberCount: 1,
      updatedAt: board.updatedAt,
    }
  },

  async getAccess(boardId: string, role: BoardRole) {
    const board = await requireBoard(boardId)

    return { role, board: { id: board.id, name: board.name } }
  },

  async rename(boardId: string, name: string) {
    await requireBoard(boardId)

    const board = await boardsRepository.rename(boardId, name)

    boardWriter.notify(boardId, boardEvents.renamed)

    return { id: board.id, name: board.name }
  },

  async remove(boardId: string) {
    await requireBoard(boardId)
    await boardsRepository.remove(boardId)
  },

  async listMembers(boardId: string) {
    const [ownerRecord, members] = await Promise.all([
      boardsRepository.findOwner(boardId),
      boardsRepository.listMembers(boardId),
    ])

    if (!ownerRecord) {
      throw AppError.notFound('Board not found')
    }

    return [
      { ...ownerRecord.owner, role: BoardRole.OWNER },
      ...members.map((member) => ({ ...member.user, role: member.role })),
    ]
  },

  async addMember(boardId: string, input: AddMemberInput) {
    const board = await requireBoard(boardId)
    const user = await boardsRepository.findUserByEmail(input.email)

    if (!user) {
      throw AppError.notFound('No account uses this email')
    }

    if (user.id === board.ownerId) {
      throw AppError.conflict('The owner already has full access')
    }

    const member = await boardsRepository.upsertMember(boardId, user.id, input.role)

    boardWriter.notify(boardId, boardEvents.accessChanged)
    boardWriter.disconnectUser(boardId, user.id)

    return { ...member.user, role: member.role }
  },

  async updateMember(boardId: string, userId: string, role: BoardRole) {
    const board = await requireBoard(boardId)

    if (userId === board.ownerId) {
      throw AppError.conflict('The owner role cannot be changed')
    }

    const member = await boardsRepository.upsertMember(boardId, userId, role)

    boardWriter.notify(boardId, boardEvents.accessChanged)
    boardWriter.disconnectUser(boardId, userId)

    return { ...member.user, role: member.role }
  },

  async removeMember(boardId: string, userId: string) {
    await boardsRepository.removeMember(boardId, userId)

    boardWriter.notify(boardId, boardEvents.accessChanged)
    boardWriter.disconnectUser(boardId, userId)
  },

  async listShareLinks(boardId: string) {
    const links = await boardsRepository.listShareLinks(boardId)

    return links.map((link) => ({
      id: link.id,
      token: link.token,
      role: link.role,
      expiresAt: link.expiresAt,
    }))
  },

  async createShareLink(boardId: string, input: CreateShareLinkInput) {
    const expiresAt = input.expiresInDays
      ? new Date(Date.now() + input.expiresInDays * millisecondsPerDay)
      : null

    const link = await boardsRepository.createShareLink(
      boardId,
      createShareToken(),
      BoardRole.VIEWER,
      expiresAt,
    )

    return { id: link.id, token: link.token, role: link.role, expiresAt: link.expiresAt }
  },

  async removeShareLink(boardId: string, linkId: string) {
    await boardsRepository.removeShareLink(boardId, linkId)

    boardWriter.notify(boardId, boardEvents.accessChanged)
    boardWriter.disconnectVisitors(boardId)
  },
}
