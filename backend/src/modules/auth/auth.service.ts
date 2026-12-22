import { hashPassword, verifyPassword } from '../../shared/auth/passwords'
import { signAccessToken } from '../../shared/auth/tokens'
import { AppError } from '../../shared/errors/AppError'

import { authRepository } from './auth.repository'
import type { LoginInput, RegisterInput, UpdateProfileInput } from './auth.schema'

type UserRecord = {
  id: string
  email: string
  name: string
  cursorColor: string
}

const cursorColors = ['#C2385F', '#0B7A6C', '#2456C9', '#8A3FC4', '#B3530B', '#1E7B46']

const pickCursorColor = () => cursorColors[Math.floor(Math.random() * cursorColors.length)] ?? '#2456C9'

const toPublicUser = (user: UserRecord) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  cursorColor: user.cursorColor,
})

const toSession = (user: UserRecord) => ({
  token: signAccessToken(user.id),
  user: toPublicUser(user),
})

export const authService = {
  async register(input: RegisterInput) {
    const existing = await authRepository.findByEmail(input.email)

    if (existing) {
      throw AppError.conflict('An account with this email already exists')
    }

    const user = await authRepository.create({
      email: input.email,
      name: input.name,
      passwordHash: await hashPassword(input.password),
      cursorColor: pickCursorColor(),
    })

    return toSession(user)
  },

  async login(input: LoginInput) {
    const user = await authRepository.findByEmail(input.email)
    const isValid = user ? await verifyPassword(input.password, user.passwordHash) : false

    if (!user || !isValid) {
      throw AppError.unauthorized('Email or password is incorrect')
    }

    return toSession(user)
  },

  async getProfile(userId: string) {
    const user = await authRepository.findById(userId)

    if (!user) {
      throw AppError.unauthorized()
    }

    return toPublicUser(user)
  },

  async updateProfile(userId: string, changes: UpdateProfileInput) {
    const user = await authRepository.updateProfile(userId, changes)

    return toPublicUser(user)
  },
}
