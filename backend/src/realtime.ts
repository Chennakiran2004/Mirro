import { env } from './config/env'
import { createRealtimeServer } from './realtime/server'
import { logger } from './shared/logger/logger'

const start = async () => {
  const server = createRealtimeServer()

  await server.listen()

  logger.info(`Realtime server listening on ws://localhost:${env.REALTIME_PORT}`)

  const shutdown = async (signal: string) => {
    logger.info(`${signal} received, shutting down`)

    await server.destroy()

    process.exit(0)
  }

  process.on('SIGINT', () => void shutdown('SIGINT'))
  process.on('SIGTERM', () => void shutdown('SIGTERM'))
}

start().catch((error) => {
  logger.error({ err: error }, 'Realtime server failed to start')

  process.exit(1)
})
