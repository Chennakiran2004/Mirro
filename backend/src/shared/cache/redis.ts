import { Redis } from 'ioredis'

import { env } from '../../config/env'
import { logger } from '../logger/logger'

export const redis = new Redis(env.REDIS_URL, {
  lazyConnect: true,
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
})

redis.on('error', (error) => {
  logger.warn({ err: error.message }, 'Redis connection error')
})

export const connectRedis = async () => {
  try {
    await redis.connect()
  } catch (error) {
    logger.warn({ err: error }, 'Redis is not reachable yet')
  }
}
