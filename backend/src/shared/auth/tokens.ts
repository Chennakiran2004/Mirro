import jwt from 'jsonwebtoken'

import { env } from '../../config/env'

type AccessTokenPayload = {
  sub: string
  guest?: boolean
}

export type Identity = {
  userId: string
  isGuest: boolean
}

const secondsPerDay = 60 * 60 * 24

export const signAccessToken = (identity: Identity) =>
  jwt.sign({ sub: identity.userId, guest: identity.isGuest }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN_DAYS * secondsPerDay,
  })

export const verifyAccessToken = (token: string): Identity | null => {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as AccessTokenPayload

    return typeof payload.sub === 'string'
      ? { userId: payload.sub, isGuest: payload.guest === true }
      : null
  } catch {
    return null
  }
}
