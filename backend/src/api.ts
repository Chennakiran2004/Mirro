import { createApp } from './app'
import { env } from './config/env'
import { connectRedis, redis } from './shared/cache/redis'
import { prisma } from './shared/db/prisma'
import { logger } from './shared/logger/logger'

const start = async () => {
  await connectRedis()

  const app = createApp()

  const server = app.listen(env.PORT, () => {
    logger.info(`API listening on http://localhost:${env.PORT}`)
  })

  const shutdown = async (signal: string) => {
    logger.info(`${signal} received, shutting down`)

    server.close()
    redis.disconnect()
    await prisma.$disconnect()

    process.exit(0)
  }

  process.on('SIGINT', () => void shutdown('SIGINT'))
  process.on('SIGTERM', () => void shutdown('SIGTERM'))
}

start().catch((error) => {
  logger.error({ err: error }, 'API failed to start')

  process.exit(1)
})
