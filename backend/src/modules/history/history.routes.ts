import { Router } from 'express'
import { z } from 'zod'

import { BoardRole } from '../../shared/auth/roles'
import { optionalAuth } from '../../shared/middleware/authenticate'
import { requireBoardRole } from '../../shared/middleware/requireBoardRole'
import { validate } from '../../shared/middleware/validate'

import { historyController } from './history.controller'

const createVersionSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
})

const viewer = [optionalAuth, requireBoardRole(BoardRole.VIEWER)]

const editor = [optionalAuth, requireBoardRole(BoardRole.EDITOR)]

export const historyRoutes = Router()

historyRoutes.get('/boards/:boardId/versions', viewer, historyController.list)
historyRoutes.post(
  '/boards/:boardId/versions',
  editor,
  validate({ body: createVersionSchema }),
  historyController.create,
)
historyRoutes.post('/boards/:boardId/versions/:versionId/restore', editor, historyController.restore)
