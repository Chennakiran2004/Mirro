import { guestLifetimeDays } from '../../shared/auth/guests'
import { logger } from '../../shared/logger/logger'

import { authRepository } from './auth.repository'

const millisecondsPerDay = 24 * 60 * 60 * 1000

const cleanupIntervalMs = 6 * 60 * 60 * 1000

const removeExpiredGuests = async () => {
  const cutoff = new Date(Date.now() - guestLifetimeDays * millisecondsPerDay)

  try {
    const removed = await authRepository.deleteGuestsCreatedBefore(cutoff)

    if (removed.count > 0) {
      logger.info(`Removed ${removed.count} expired guest sessions and their boards`)
    }
  } catch (error) {
    logger.error({ err: error }, 'Guest cleanup failed')
  }
}

export const guestCleanup = {
  start() {
    void removeExpiredGuests()

    const timer = setInterval(() => void removeExpiredGuests(), cleanupIntervalMs)

    timer.unref()

    return timer
  },
}
