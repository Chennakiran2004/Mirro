import { prisma } from '../shared/db/prisma'

export const persistenceRepository = {
  findLatestSnapshot(boardId: string) {
    return prisma.boardSnapshot.findFirst({
      where: { boardId },
      orderBy: { lastUpdateId: 'desc' },
    })
  },

  findSnapshot(boardId: string, snapshotId: string) {
    return prisma.boardSnapshot.findFirst({ where: { id: snapshotId, boardId } })
  },

  listUpdatesAfter(boardId: string, afterId: bigint) {
    return prisma.boardUpdate.findMany({
      where: { boardId, id: { gt: afterId } },
      orderBy: { id: 'asc' },
      select: { id: true, data: true },
    })
  },

  appendUpdate(boardId: string, data: Uint8Array<ArrayBuffer>) {
    return prisma.boardUpdate.create({ data: { boardId, data }, select: { id: true } })
  },

  countUpdates(boardId: string) {
    return prisma.boardUpdate.count({ where: { boardId } })
  },

  async findLastUpdateId(boardId: string) {
    const last = await prisma.boardUpdate.findFirst({
      where: { boardId },
      orderBy: { id: 'desc' },
      select: { id: true },
    })

    return last?.id ?? null
  },

  createSnapshot(boardId: string, data: Uint8Array<ArrayBuffer>, lastUpdateId: bigint) {
    return prisma.boardSnapshot.create({ data: { boardId, data, lastUpdateId } })
  },

  deleteUpdatesUpTo(boardId: string, lastUpdateId: bigint) {
    return prisma.boardUpdate.deleteMany({ where: { boardId, id: { lte: lastUpdateId } } })
  },

  deleteUnusedSnapshots(boardId: string, keepSnapshotId: string) {
    return prisma.boardSnapshot.deleteMany({
      where: { boardId, id: { not: keepSnapshotId }, versions: { none: {} } },
    })
  },

  findLatestVersion(boardId: string) {
    return prisma.boardVersion.findFirst({
      where: { boardId },
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true },
    })
  },

  createVersion(boardId: string, snapshotId: string, name: string | null, authorId: string | null) {
    return prisma.boardVersion.create({
      data: { boardId, snapshotId, name, authorId },
      include: { author: { select: { id: true, name: true } } },
    })
  },

  touchBoard(boardId: string) {
    return prisma.board.updateMany({ where: { id: boardId }, data: { updatedAt: new Date() } })
  },
}
