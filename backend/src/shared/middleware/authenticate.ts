import type { Request, RequestHandler } from 'express'

import { verifyAccessToken } from '../auth/tokens'
import { AppError } from '../errors/AppError'
import { getIsGuest } from '../http/requestContext'

const bearerPrefix = 'Bearer '

const readIdentity = (req: Request) => {
  const header = req.header('authorization')

  if (!header?.startsWith(bearerPrefix)) {
    return null
  }

  return verifyAccessToken(header.slice(bearerPrefix.length))
}

export const authenticate: RequestHandler = (req, res, next) => {
  const identity = readIdentity(req)

  if (!identity) {
    next(AppError.unauthorized())

    return
  }

  res.locals.userId = identity.userId
  res.locals.isGuest = identity.isGuest

  next()
}

export const optionalAuth: RequestHandler = (req, res, next) => {
  const identity = readIdentity(req)

  if (identity) {
    res.locals.userId = identity.userId
    res.locals.isGuest = identity.isGuest
  }

  next()
}

export const requireAccount: RequestHandler = (_req, res, next) => {
  if (getIsGuest(res)) {
    next(AppError.forbidden('Sign in to an account to do this'))

    return
  }

  next()
}
