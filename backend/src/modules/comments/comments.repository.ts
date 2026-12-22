import { prisma } from '../../shared/db/prisma'

const authorSelect = { id: true, name: true, cursorColor: true } as const

const threadInclude = {
  comments: {
    orderBy: { createdAt: 'asc' },
    include: { author: { select: authorSelect } },
  },
} as const

export const commentsRepository = {
  listThreads(boardId: string) {
    return prisma.commentThread.findMany({
      where: { boardId },
      orderBy: { createdAt: 'desc' },
      include: threadInclude,
    })
  },

  findThread(threadId: string) {
    return prisma.commentThread.findUnique({ where: { id: threadId }, include: threadInclude })
  },

  createThread(boardId: string, objectId: string | null, authorId: string, text: string, mentions: string[]) {
    return prisma.commentThread.create({
      data: {
        boardId,
        objectId,
        comments: { create: { authorId, text, mentions } },
      },
      include: threadInclude,
    })
  },

  addComment(threadId: string, authorId: string, text: string, mentions: string[]) {
    return prisma.comment.create({
      data: { threadId, authorId, text, mentions },
      include: { author: { select: authorSelect } },
    })
  },

  touchThread(threadId: string) {
    return prisma.commentThread.update({ where: { id: threadId }, data: { updatedAt: new Date() } })
  },

  setResolved(threadId: string, resolved: boolean) {
    return prisma.commentThread.update({
      where: { id: threadId },
      data: { resolved },
      include: threadInclude,
    })
  },

  async listBoardPeople(boardId: string) {
    const board = await prisma.board.findUnique({
      where: { id: boardId },
      select: {
        owner: { select: { id: true, name: true } },
        members: { select: { user: { select: { id: true, name: true } } } },
      },
    })

    if (!board) {
      return []
    }

    return [board.owner, ...board.members.map((member) => member.user)]
  },

  createNotifications(commentId: string, userIds: string[]) {
    return prisma.notification.createMany({
      data: userIds.map((userId) => ({ userId, commentId })),
    })
  },
}
