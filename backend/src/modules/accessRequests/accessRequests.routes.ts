import { Router } from 'express'

import { BoardRole } from '../../shared/auth/roles'
import { authenticate, requireAccount } from '../../shared/middleware/authenticate'
import { requireBoardRole } from '../../shared/middleware/requireBoardRole'
import { validate } from '../../shared/middleware/validate'

import { accessRequestsController } from './accessRequests.controller'
import { approveRequestSchema, createRequestSchema } from './accessRequests.schema'

const account = [authenticate, requireAccount]

const owner = [authenticate, requireAccount, requireBoardRole(BoardRole.OWNER)]

export const accessRequestsRoutes = Router()

accessRequestsRoutes.post(
  '/boards/:boardId/access-requests',
  account,
  validate({ body: createRequestSchema }),
  accessRequestsController.create,
)
accessRequestsRoutes.get(
  '/boards/:boardId/access-requests/mine',
  account,
  accessRequestsController.getOwn,
)
accessRequestsRoutes.get('/boards/:boardId/access-requests', owner, accessRequestsController.list)
accessRequestsRoutes.get(
  '/boards/:boardId/access-requests/count',
  owner,
  accessRequestsController.count,
)
accessRequestsRoutes.post(
  '/boards/:boardId/access-requests/:userId/approve',
  owner,
  validate({ body: approveRequestSchema }),
  accessRequestsController.approve,
)
accessRequestsRoutes.delete(
  '/boards/:boardId/access-requests/:userId',
  owner,
  accessRequestsController.decline,
)
