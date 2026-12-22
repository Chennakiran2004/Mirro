import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { pinoHttp } from 'pino-http'

import { env } from './config/env'
import { apiRoutes } from './modules'
import { logger } from './shared/logger/logger'
import { errorHandler } from './shared/middleware/errorHandler'
import { notFound } from './shared/middleware/notFound'

export const createApp = () => {
  const app = express()

  app.use(helmet())
  app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()), credentials: true }))
  app.use(express.json({ limit: '1mb' }))
  app.use(
    pinoHttp({
      logger,
      customLogLevel: (_req, res, error) => (error || res.statusCode >= 500 ? 'warn' : 'debug'),
    }),
  )

  app.use('/api', apiRoutes)

  app.use(notFound)
  app.use(errorHandler)

  return app
}
