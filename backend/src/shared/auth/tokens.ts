import jwt from 'jsonwebtoken'

import { env } from '../../config/env'

type AccessTokenPayload = {
  sub: string
}

const secondsPerDay = 60 * 60 * 24

export const signAccessToken = (userId: string) =>
  jwt.sign({ sub: userId }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN_DAYS * secondsPerDay,
  })

export const verifyAccessToken = (token: string): string | null => {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as AccessTokenPayload

    return typeof payload.sub === 'string' ? payload.sub : null
  } catch {
    return null
  }
}
