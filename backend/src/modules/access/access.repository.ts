import { prisma } from '../../shared/db/prisma'

export const accessRepository = {
  findBoardOwner(boardId: string) {
    return prisma.board.findUnique({
      where: { id: boardId },
      select: { id: true, ownerId: true },
    })
  },

  findMembership(boardId: string, userId: string) {
    return prisma.boardMember.findUnique({
      where: { boardId_userId: { boardId, userId } },
      select: { role: true },
    })
  },

  findShareLink(boardId: string, token: string) {
    return prisma.shareLink.findFirst({
      where: { boardId, token },
      select: { role: true, expiresAt: true },
    })
  },
}
