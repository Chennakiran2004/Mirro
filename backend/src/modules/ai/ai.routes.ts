import { Router } from 'express'
import type { RequestHandler } from 'express'
import { rateLimit } from 'express-rate-limit'

import { BoardRole } from '../../shared/auth/roles'
import { authenticate, optionalAuth } from '../../shared/middleware/authenticate'
import { requireBoardRole } from '../../shared/middleware/requireBoardRole'
import { validate } from '../../shared/middleware/validate'

import { aiController } from './ai.controller'
import { clusterRequestSchema, diagramRequestSchema } from './ai.schema'
import { aiService } from './ai.service'

const startLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
})

const attachJobBoard: RequestHandler = async (req, _res, next) => {
  const jobId = req.params.jobId

  if (typeof jobId === 'string') {
    req.params.boardId = await aiService.getBoardId(jobId)
  }

  next()
}

const editor = [authenticate, requireBoardRole(BoardRole.EDITOR)]

const viewer = [optionalAuth, requireBoardRole(BoardRole.VIEWER)]

export const aiRoutes = Router()

aiRoutes.post(
  '/boards/:boardId/ai/cluster',
  startLimiter,
  editor,
  validate({ body: clusterRequestSchema }),
  aiController.cluster,
)
aiRoutes.post(
  '/boards/:boardId/ai/diagram',
  startLimiter,
  editor,
  validate({ body: diagramRequestSchema }),
  aiController.diagram,
)
aiRoutes.post('/boards/:boardId/ai/summarize', startLimiter, editor, aiController.summarize)

aiRoutes.get('/boards/:boardId/ai/jobs', viewer, aiController.list)
aiRoutes.get('/ai/jobs/:jobId', optionalAuth, attachJobBoard, requireBoardRole(BoardRole.VIEWER), aiController.get)
aiRoutes.post(
  '/ai/jobs/:jobId/undo',
  authenticate,
  attachJobBoard,
  requireBoardRole(BoardRole.EDITOR),
  aiController.undo,
)
