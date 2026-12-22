import { prisma } from '../../shared/db/prisma'

const authorSelect = { id: true, name: true } as const

export const historyRepository = {
  listVersions(boardId: string) {
    return prisma.boardVersion.findMany({
      where: { boardId },
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: { author: { select: authorSelect } },
    })
  },

  findVersion(boardId: string, versionId: string) {
    return prisma.boardVersion.findFirst({ where: { id: versionId, boardId } })
  },
}
