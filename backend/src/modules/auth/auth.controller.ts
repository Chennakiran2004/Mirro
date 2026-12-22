import type { RequestHandler, Response } from 'express'

import { getBody, getIsGuest, getOptionalUserId, getUserId } from '../../shared/http/requestContext'

import type { LoginInput, RegisterInput, UpdateProfileInput } from './auth.schema'
import { authService } from './auth.service'

const getGuestId = (res: Response) => (getIsGuest(res) ? getOptionalUserId(res) : undefined)

export const authController = {
  startGuest: (async (_req, res) => {
    const session = await authService.startGuest()

    res.status(201).json(session)
  }) satisfies RequestHandler,

  register: (async (_req, res) => {
    const session = await authService.register(getBody<RegisterInput>(res), getGuestId(res))

    res.status(201).json(session)
  }) satisfies RequestHandler,

  login: (async (_req, res) => {
    const session = await authService.login(getBody<LoginInput>(res), getGuestId(res))

    res.json(session)
  }) satisfies RequestHandler,

  getProfile: (async (_req, res) => {
    const user = await authService.getProfile(getUserId(res))

    res.json({ user })
  }) satisfies RequestHandler,

  updateProfile: (async (_req, res) => {
    const user = await authService.updateProfile(getUserId(res), getBody<UpdateProfileInput>(res))

    res.json({ user })
  }) satisfies RequestHandler,
}
