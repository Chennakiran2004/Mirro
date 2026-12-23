import { createApp } from './app'
import { env } from './config/env'
import { aiQueue } from './modules/ai/ai.queue'
import { guestCleanup } from './modules/auth/auth.cleanup'
import { ensureDemoBoard, seedDemoBoard } from './realtime/demoBoard'
import { boardPersistence } from './realtime/persistence'
import { getRealtimeServer } from './realtime/server'
import { attachRealtimeProxy } from './realtime/upgradeProxy'
import { connectRedis, redis } from './shared/cache/redis'
import { prisma } from './shared/db/prisma'
import { logger } from './shared/logger/logger'

const start = async () => {
  await connectRedis()
  await ensureDemoBoard()

  const realtime = getRealtimeServer()

  await realtime.listen()
  await seedDemoBoard()

  logger.info(`Realtime server listening on ws://localhost:${env.REALTIME_PORT}`)

  aiQueue.startWorker()
  guestCleanup.start()

  const api = createApp().listen(env.PORT, () => {
    logger.info(`API listening on http://localhost:${env.PORT}`)
  })

  attachRealtimeProxy(api)

  const shutdown = async (signal: string) => {
    logger.info(`${signal} received, shutting down`)

    api.close()

    await aiQueue.close()
    await realtime.destroy()
    await boardPersistence.flushAll()

    redis.disconnect()
    await prisma.$disconnect()

    process.exit(0)
  }

  process.on('SIGINT', () => void shutdown('SIGINT'))
  process.on('SIGTERM', () => void shutdown('SIGTERM'))
}

start().catch((error) => {
  logger.error({ err: error }, 'Server failed to start')

  process.exit(1)
})
