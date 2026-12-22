import type { RequestHandler } from 'express'

import { getBody, getUserId } from '../../shared/http/requestContext'

import type { LoginInput, RegisterInput, UpdateProfileInput } from './auth.schema'
import { authService } from './auth.service'

export const authController = {
  register: (async (_req, res) => {
    const session = await authService.register(getBody<RegisterInput>(res))

    res.status(201).json(session)
  }) satisfies RequestHandler,

  login: (async (_req, res) => {
    const session = await authService.login(getBody<LoginInput>(res))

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
