import { Router } from 'express'

import { BoardRole } from '../../shared/auth/roles'
import { optionalAuth } from '../../shared/middleware/authenticate'
import { requireBoardRole } from '../../shared/middleware/requireBoardRole'
import { validate } from '../../shared/middleware/validate'
import { createBoardObjectSchema, updateBoardObjectSchema } from '../../shared/schemas/boardObject'

import { objectsController } from './objects.controller'

const viewer = [optionalAuth, requireBoardRole(BoardRole.VIEWER)]

const editor = [optionalAuth, requireBoardRole(BoardRole.EDITOR)]

export const objectsRoutes = Router()

objectsRoutes.get('/boards/:boardId/objects', viewer, objectsController.list)
objectsRoutes.post(
  '/boards/:boardId/objects',
  editor,
  validate({ body: createBoardObjectSchema }),
  objectsController.create,
)
objectsRoutes.patch(
  '/boards/:boardId/objects/:objectId',
  editor,
  validate({ body: updateBoardObjectSchema }),
  objectsController.update,
)
objectsRoutes.delete('/boards/:boardId/objects/:objectId', editor, objectsController.remove)
