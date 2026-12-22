import { apiClient } from '@/shared/lib/apiClient'

export type AppNotification = {
  id: string
  read: boolean
  createdAt: string
  text: string
  author: { id: string; name: string }
  threadId: string
  objectId: string | null
  board: { id: string; name: string }
}

type NotificationsResponse = {
  notifications: AppNotification[]
  unreadCount: number
}

export const notificationsService = {
  async list() {
    const response = await apiClient.get<NotificationsResponse>('/notifications')

    return response.data
  },

  async markRead(notificationId: string) {
    await apiClient.post(`/notifications/${notificationId}/read`)
  },

  async markAllRead() {
    await apiClient.post('/notifications/read-all')
  },
}
