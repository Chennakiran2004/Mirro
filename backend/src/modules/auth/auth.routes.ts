import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'

import { authenticate, optionalAuth } from '../../shared/middleware/authenticate'
import { validate } from '../../shared/middleware/validate'

import { authController } from './auth.controller'
import { loginSchema, registerSchema, updateProfileSchema } from './auth.schema'

const credentialLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
})

const guestLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
})

export const authRoutes = Router()

authRoutes.post('/auth/guest', guestLimiter, authController.startGuest)
authRoutes.post(
  '/auth/register',
  credentialLimiter,
  optionalAuth,
  validate({ body: registerSchema }),
  authController.register,
)
authRoutes.post(
  '/auth/login',
  credentialLimiter,
  optionalAuth,
  validate({ body: loginSchema }),
  authController.login,
)

authRoutes.get('/me', authenticate, authController.getProfile)
authRoutes.patch(
  '/me',
  authenticate,
  validate({ body: updateProfileSchema }),
  authController.updateProfile,
)
