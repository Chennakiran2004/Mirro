import type { Request, RequestHandler } from 'express'

import { verifyAccessToken } from '../auth/tokens'
import { AppError } from '../errors/AppError'

const bearerPrefix = 'Bearer '

const readUserId = (req: Request) => {
  const header = req.header('authorization')

  if (!header?.startsWith(bearerPrefix)) {
    return null
  }

  return verifyAccessToken(header.slice(bearerPrefix.length))
}

export const authenticate: RequestHandler = (req, res, next) => {
  const userId = readUserId(req)

  if (!userId) {
    next(AppError.unauthorized())

    return
  }

  res.locals.userId = userId

  next()
}

export const optionalAuth: RequestHandler = (req, res, next) => {
  const userId = readUserId(req)

  if (userId) {
    res.locals.userId = userId
  }

  next()
}
