import type { RequestHandler } from 'express'

import { getUserId } from '../../shared/http/requestContext'

import { notificationsService } from './notifications.service'

type NotificationParams = {
  notificationId: string
}

export const notificationsController = {
  list: (async (_req, res) => {
    const result = await notificationsService.list(getUserId(res))

    res.json(result)
  }) satisfies RequestHandler,

  markRead: (async (req, res) => {
    await notificationsService.markRead(getUserId(res), req.params.notificationId)

    res.status(204).end()
  }) satisfies RequestHandler<NotificationParams>,

  markAllRead: (async (_req, res) => {
    await notificationsService.markAllRead(getUserId(res))

    res.status(204).end()
  }) satisfies RequestHandler,
}
