import { Router } from 'express'

import { BoardRole } from '../../shared/auth/roles'
import { authenticate, requireAccount } from '../../shared/middleware/authenticate'
import { requireBoardRole } from '../../shared/middleware/requireBoardRole'
import { validate } from '../../shared/middleware/validate'

import { invitesController } from './invites.controller'
import { acceptInviteSchema, createInviteSchema } from './invites.schema'

const account = [authenticate, requireAccount]

const owner = [authenticate, requireAccount, requireBoardRole(BoardRole.OWNER)]

export const invitesRoutes = Router()

invitesRoutes.get('/boards/:boardId/invites', owner, invitesController.list)
invitesRoutes.post(
  '/boards/:boardId/invites',
  owner,
  validate({ body: createInviteSchema }),
  invitesController.create,
)
invitesRoutes.post(
  '/boards/:boardId/invites/accept',
  account,
  validate({ body: acceptInviteSchema }),
  invitesController.accept,
)
invitesRoutes.delete('/boards/:boardId/invites/:email', owner, invitesController.cancel)
