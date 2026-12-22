import { prisma } from '../../shared/db/prisma'

export const notificationsRepository = {
  listForUser(userId: string) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        comment: {
          select: {
            text: true,
            author: { select: { id: true, name: true } },
            thread: {
              select: {
                id: true,
                objectId: true,
                board: { select: { id: true, name: true } },
              },
            },
          },
        },
      },
    })
  },

  countUnread(userId: string) {
    return prisma.notification.count({ where: { userId, read: false } })
  },

  markRead(userId: string, notificationId: string) {
    return prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { read: true },
    })
  },

  markAllRead(userId: string) {
    return prisma.notification.updateMany({ where: { userId, read: false }, data: { read: true } })
  },
}
