import type { Response } from 'express'

import type { BoardRole } from '../auth/roles'
import { AppError } from '../errors/AppError'

export const getUserId = (res: Response): string => {
  const userId: unknown = res.locals.userId

  if (typeof userId !== 'string') {
    throw AppError.unauthorized()
  }

  return userId
}

export const getOptionalUserId = (res: Response): string | undefined => {
  const userId: unknown = res.locals.userId

  return typeof userId === 'string' ? userId : undefined
}

export const getIsGuest = (res: Response): boolean => res.locals.isGuest === true

export const getBoardRole = (res: Response): BoardRole => {
  const role: unknown = res.locals.boardRole

  if (typeof role !== 'string') {
    throw AppError.forbidden()
  }

  return role as BoardRole
}

export const getBody = <T>(res: Response) => res.locals.body as T

export const getParams = <T>(res: Response) => res.locals.params as T

export const getQuery = <T>(res: Response) => res.locals.query as T
