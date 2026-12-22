import type { RequestHandler } from 'express'

import { accessService } from '../../modules/access/access.service'
import type { BoardRole } from '../auth/roles'
import { hasRole } from '../auth/roles'
import { AppError } from '../errors/AppError'
import { getIsGuest, getOptionalUserId } from '../http/requestContext'

export const shareTokenHeader = 'x-share-token'

export const requireBoardRole = (minimum: BoardRole): RequestHandler => {
  return async (req, res, next) => {
    const boardId = req.params.boardId

    if (typeof boardId !== 'string') {
      next(AppError.notFound('Board not found'))

      return
    }

    const userId = getOptionalUserId(res)
    const shareToken = req.header(shareTokenHeader)
    const role = await accessService.resolveBoardRole({
      boardId,
      userId,
      isGuest: getIsGuest(res),
      shareToken,
    })

    if (!role) {
      next(userId ? AppError.forbidden() : AppError.unauthorized())

      return
    }

    if (!hasRole(role, minimum)) {
      next(AppError.forbidden())

      return
    }

    res.locals.boardRole = role

    next()
  }
}
