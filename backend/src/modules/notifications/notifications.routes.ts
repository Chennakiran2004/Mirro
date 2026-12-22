import { Router } from 'express'

import { authenticate } from '../../shared/middleware/authenticate'

import { notificationsController } from './notifications.controller'

export const notificationsRoutes = Router()

notificationsRoutes.get('/notifications', authenticate, notificationsController.list)
notificationsRoutes.post('/notifications/read-all', authenticate, notificationsController.markAllRead)
notificationsRoutes.post(
  '/notifications/:notificationId/read',
  authenticate,
  notificationsController.markRead,
)
