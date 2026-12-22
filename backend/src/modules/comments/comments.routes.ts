import { Router } from 'express'
import type { RequestHandler } from 'express'
import { z } from 'zod'

import { BoardRole } from '../../shared/auth/roles'
import { authenticate, optionalAuth } from '../../shared/middleware/authenticate'
import { requireBoardRole } from '../../shared/middleware/requireBoardRole'
import { validate } from '../../shared/middleware/validate'

import { commentsController } from './comments.controller'
import { commentsService } from './comments.service'

const commentTextSchema = z.string().trim().min(1).max(2000)

const createThreadSchema = z.object({
  text: commentTextSchema,
  objectId: z.string().min(1).optional(),
})

const commentSchema = z.object({
  text: commentTextSchema,
})

const resolveSchema = z.object({
  resolved: z.boolean(),
})

const attachThreadBoard: RequestHandler = async (req, _res, next) => {
  const threadId = req.params.threadId

  if (typeof threadId === 'string') {
    req.params.boardId = await commentsService.getThreadBoardId(threadId)
  }

  next()
}

const viewer = [optionalAuth, requireBoardRole(BoardRole.VIEWER)]

const commenter = [authenticate, requireBoardRole(BoardRole.COMMENTER)]

const threadCommenter = [authenticate, attachThreadBoard, requireBoardRole(BoardRole.COMMENTER)]

export const commentsRoutes = Router()

commentsRoutes.get('/boards/:boardId/threads', viewer, commentsController.listThreads)
commentsRoutes.get('/boards/:boardId/people', viewer, commentsController.listPeople)
commentsRoutes.post(
  '/boards/:boardId/threads',
  commenter,
  validate({ body: createThreadSchema }),
  commentsController.createThread,
)
commentsRoutes.post(
  '/threads/:threadId/comments',
  threadCommenter,
  validate({ body: commentSchema }),
  commentsController.addComment,
)
commentsRoutes.patch(
  '/threads/:threadId',
  threadCommenter,
  validate({ body: resolveSchema }),
  commentsController.setResolved,
)
