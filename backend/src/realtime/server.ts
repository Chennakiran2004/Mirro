import { Server } from '@hocuspocus/server'

import { env } from '../config/env'
import { logger } from '../shared/logger/logger'

export const createRealtimeServer = () => {
  return new Server({
    name: 'mirro-realtime',
    port: env.REALTIME_PORT,
    quiet: true,

    async onConnect({ documentName }) {
      logger.debug({ board: documentName }, 'Client connected')
    },

    async onDisconnect({ documentName }) {
      logger.debug({ board: documentName }, 'Client disconnected')
    },
  })
}
