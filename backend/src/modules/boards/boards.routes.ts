import { Router } from 'express'

import { BoardRole } from '../../shared/auth/roles'
import { authenticate, optionalAuth } from '../../shared/middleware/authenticate'
import { requireBoardRole } from '../../shared/middleware/requireBoardRole'
import { validate } from '../../shared/middleware/validate'

import { boardsController } from './boards.controller'
import {
  addMemberSchema,
  boardNameSchema,
  createShareLinkSchema,
  updateMemberSchema,
} from './boards.schema'

const ownerOnly = [authenticate, requireBoardRole(BoardRole.OWNER)]

export const boardsRoutes = Router()

boardsRoutes.get('/boards', authenticate, boardsController.list)
boardsRoutes.post('/boards', authenticate, validate({ body: boardNameSchema }), boardsController.create)

boardsRoutes.get(
  '/boards/:boardId/access',
  optionalAuth,
  requireBoardRole(BoardRole.VIEWER),
  boardsController.getAccess,
)

boardsRoutes.patch('/boards/:boardId', ownerOnly, validate({ body: boardNameSchema }), boardsController.rename)
boardsRoutes.delete('/boards/:boardId', ownerOnly, boardsController.remove)

boardsRoutes.get('/boards/:boardId/members', ownerOnly, boardsController.listMembers)
boardsRoutes.post(
  '/boards/:boardId/members',
  ownerOnly,
  validate({ body: addMemberSchema }),
  boardsController.addMember,
)
boardsRoutes.patch(
  '/boards/:boardId/members/:userId',
  ownerOnly,
  validate({ body: updateMemberSchema }),
  boardsController.updateMember,
)
boardsRoutes.delete('/boards/:boardId/members/:userId', ownerOnly, boardsController.removeMember)

boardsRoutes.get('/boards/:boardId/share-links', ownerOnly, boardsController.listShareLinks)
boardsRoutes.post(
  '/boards/:boardId/share-links',
  ownerOnly,
  validate({ body: createShareLinkSchema }),
  boardsController.createShareLink,
)
boardsRoutes.delete('/boards/:boardId/share-links/:linkId', ownerOnly, boardsController.removeShareLink)
