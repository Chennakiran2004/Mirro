import { randomBytes } from 'node:crypto'

import { createGuestEmail, guestName, isGuestEmail } from '../../shared/auth/guests'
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

const pickCursorColor = () =>
  cursorColors[Math.floor(Math.random() * cursorColors.length)] ?? '#2456C9'

const toPublicUser = (user: UserRecord) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  cursorColor: user.cursorColor,
  isGuest: isGuestEmail(user.email),
})

const toSession = (user: UserRecord) => ({
  token: signAccessToken({ userId: user.id, isGuest: isGuestEmail(user.email) }),
  user: toPublicUser(user),
})

const findGuest = async (guestId?: string) => {
  if (!guestId) {
    return null
  }

  const user = await authRepository.findById(guestId)

  return user && isGuestEmail(user.email) ? user : null
}

export const authService = {
  async startGuest() {
    const user = await authRepository.create({
      email: createGuestEmail(),
      name: guestName,
      passwordHash: await hashPassword(randomBytes(32).toString('hex')),
      cursorColor: pickCursorColor(),
    })

    return toSession(user)
  },

  async register(input: RegisterInput, guestId?: string) {
    const existing = await authRepository.findByEmail(input.email)

    if (existing) {
      throw AppError.conflict('An account with this email already exists')
    }

    const guest = await findGuest(guestId)
    const passwordHash = await hashPassword(input.password)

    if (guest) {
      const user = await authRepository.convertGuest(guest.id, {
        email: input.email,
        name: input.name,
        passwordHash,
      })

      return toSession(user)
    }

    const user = await authRepository.create({
      email: input.email,
      name: input.name,
      passwordHash,
      cursorColor: pickCursorColor(),
    })

    return toSession(user)
  },

  async login(input: LoginInput, guestId?: string) {
    const user = await authRepository.findByEmail(input.email)
    const isValid = user ? await verifyPassword(input.password, user.passwordHash) : false

    if (!user || !isValid || isGuestEmail(user.email)) {
      throw AppError.unauthorized('Email or password is incorrect')
    }

    const guest = await findGuest(guestId)

    if (guest) {
      await authRepository.mergeGuest(guest.id, user.id)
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
