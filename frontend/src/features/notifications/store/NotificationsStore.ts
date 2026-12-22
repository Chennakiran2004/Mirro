import { makeAutoObservable, runInAction } from 'mobx'

import { notificationsService } from '../services/notificationsService'
import type { AppNotification } from '../services/notificationsService'

const pollIntervalMs = 30000

export class NotificationsStore {
  notifications: AppNotification[] = []

  unreadCount = 0

  private pollTimer: ReturnType<typeof setInterval> | null = null

  constructor() {
    makeAutoObservable<NotificationsStore, 'pollTimer'>(this, { pollTimer: false }, { autoBind: true })
  }

  async load() {
    try {
      const result = await notificationsService.list()

      runInAction(() => {
        this.notifications = result.notifications
        this.unreadCount = result.unreadCount
      })
    } catch {
      return
    }
  }

  startPolling() {
    void this.load()

    this.pollTimer ??= setInterval(() => void this.load(), pollIntervalMs)
  }

  stopPolling() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer)
      this.pollTimer = null
    }
  }

  clear() {
    this.notifications = []
    this.unreadCount = 0
  }

  async markRead(notificationId: string) {
    await notificationsService.markRead(notificationId).catch(() => undefined)
    await this.load()
  }

  async markAllRead() {
    await notificationsService.markAllRead().catch(() => undefined)
    await this.load()
  }
}
