import { notificationsRepository } from './notifications.repository'

export const notificationsService = {
  async list(userId: string) {
    const [records, unreadCount] = await Promise.all([
      notificationsRepository.listForUser(userId),
      notificationsRepository.countUnread(userId),
    ])

    const notifications = records.map((record) => ({
      id: record.id,
      read: record.read,
      createdAt: record.createdAt,
      text: record.comment.text,
      author: record.comment.author,
      threadId: record.comment.thread.id,
      objectId: record.comment.thread.objectId,
      board: record.comment.thread.board,
    }))

    return { notifications, unreadCount }
  },

  async markRead(userId: string, notificationId: string) {
    await notificationsRepository.markRead(userId, notificationId)
  },

  async markAllRead(userId: string) {
    await notificationsRepository.markAllRead(userId)
  },
}
