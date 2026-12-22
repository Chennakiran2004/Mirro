import type { BoardRole } from '../../shared/auth/roles'
import { prisma } from '../../shared/db/prisma'

const memberUserSelect = { id: true, name: true, email: true, cursorColor: true } as const

export const boardsRepository = {
  listForUser(userId: string) {
    return prisma.board.findMany({
      where: { OR: [{ ownerId: userId }, { members: { some: { userId } } }] },
      orderBy: { updatedAt: 'desc' },
      include: {
        members: { where: { userId }, select: { role: true } },
        _count: { select: { members: true } },
      },
    })
  },

  create(ownerId: string, name: string) {
    return prisma.board.create({ data: { ownerId, name } })
  },

  countOwned(ownerId: string) {
    return prisma.board.count({ where: { ownerId } })
  },

  findById(boardId: string) {
    return prisma.board.findUnique({ where: { id: boardId } })
  },

  rename(boardId: string, name: string) {
    return prisma.board.update({ where: { id: boardId }, data: { name } })
  },

  remove(boardId: string) {
    return prisma.board.delete({ where: { id: boardId } })
  },

  touch(boardId: string) {
    return prisma.board.update({ where: { id: boardId }, data: { updatedAt: new Date() } })
  },

  findOwner(boardId: string) {
    return prisma.board.findUnique({
      where: { id: boardId },
      select: { owner: { select: memberUserSelect } },
    })
  },

  listMembers(boardId: string) {
    return prisma.boardMember.findMany({
      where: { boardId },
      orderBy: { createdAt: 'asc' },
      include: { user: { select: memberUserSelect } },
    })
  },

  findUserByEmail(email: string) {
    return prisma.user.findUnique({ where: { email }, select: memberUserSelect })
  },

  upsertMember(boardId: string, userId: string, role: BoardRole) {
    return prisma.boardMember.upsert({
      where: { boardId_userId: { boardId, userId } },
      create: { boardId, userId, role },
      update: { role },
      include: { user: { select: memberUserSelect } },
    })
  },

  removeMember(boardId: string, userId: string) {
    return prisma.boardMember.deleteMany({ where: { boardId, userId } })
  },

  listShareLinks(boardId: string) {
    return prisma.shareLink.findMany({ where: { boardId }, orderBy: { createdAt: 'desc' } })
  },

  createShareLink(boardId: string, token: string, role: BoardRole, expiresAt: Date | null) {
    return prisma.shareLink.create({ data: { boardId, token, role, expiresAt } })
  },

  removeShareLink(boardId: string, linkId: string) {
    return prisma.shareLink.deleteMany({ where: { id: linkId, boardId } })
  },
}
