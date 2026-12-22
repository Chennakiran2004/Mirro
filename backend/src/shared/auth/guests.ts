import { randomBytes } from 'node:crypto'

export const guestEmailDomain = 'guest.mirro.local'

export const guestName = 'Guest'

export const guestBoardLimit = 3

export const guestAiRunLimit = 3

export const guestLifetimeDays = 7

export const isGuestEmail = (email: string) => email.endsWith(`@${guestEmailDomain}`)

export const createGuestEmail = () => `guest-${randomBytes(12).toString('hex')}@${guestEmailDomain}`
