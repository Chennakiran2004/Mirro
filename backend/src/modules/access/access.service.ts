import { env } from '../../config/env'
import { BoardRole, highestRole } from '../../shared/auth/roles'

import { accessRepository } from './access.repository'

type AccessRequest = {
  boardId: string
  userId?: string
  shareToken?: string
}

const resolveMemberRole = async (boardId: string, ownerId: string, userId?: string) => {
  if (!userId) {
    return null
  }

  if (userId === ownerId) {
    return BoardRole.OWNER
  }

  const membership = await accessRepository.findMembership(boardId, userId)

  return membership?.role ?? null
}

const resolveLinkRole = async (boardId: string, shareToken?: string) => {
  if (!shareToken) {
    return null
  }

  const link = await accessRepository.findShareLink(boardId, shareToken)

  if (!link) {
    return null
  }

  const isExpired = link.expiresAt !== null && link.expiresAt.getTime() < Date.now()

  return isExpired ? null : link.role
}

const resolveDemoRole = (boardId: string, userId?: string) => {
  if (boardId !== env.DEMO_BOARD_ID) {
    return null
  }

  return userId ? BoardRole.EDITOR : BoardRole.VIEWER
}

export const accessService = {
  async resolveBoardRole(request: AccessRequest): Promise<BoardRole | null> {
    const board = await accessRepository.findBoardOwner(request.boardId)

    if (!board) {
      return null
    }

    const [memberRole, linkRole] = await Promise.all([
      resolveMemberRole(board.id, board.ownerId, request.userId),
      resolveLinkRole(board.id, request.shareToken),
    ])

    const demoRole = resolveDemoRole(board.id, request.userId)

    const roles = [memberRole, linkRole, demoRole].filter((role): role is BoardRole => role !== null)

    return highestRole(roles)
  },
}
