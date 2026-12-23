import { Router } from 'express'

import { accessRequestsRoutes } from './accessRequests/accessRequests.routes'
import { invitesRoutes } from './invites/invites.routes'
import { aiRoutes } from './ai/ai.routes'
import { authRoutes } from './auth/auth.routes'
import { boardsRoutes } from './boards/boards.routes'
import { commentsRoutes } from './comments/comments.routes'
import { healthRoutes } from './health/health.routes'
import { imagesRoutes } from './images/images.routes'
import { historyRoutes } from './history/history.routes'
import { notificationsRoutes } from './notifications/notifications.routes'
import { objectsRoutes } from './objects/objects.routes'

export const apiRoutes = Router()

apiRoutes.use('/health', healthRoutes)
apiRoutes.use(authRoutes)
apiRoutes.use(boardsRoutes)
apiRoutes.use(accessRequestsRoutes)
apiRoutes.use(invitesRoutes)
apiRoutes.use(objectsRoutes)
apiRoutes.use(historyRoutes)
apiRoutes.use(imagesRoutes)
apiRoutes.use(commentsRoutes)
apiRoutes.use(notificationsRoutes)
apiRoutes.use(aiRoutes)
