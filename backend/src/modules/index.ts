import { Router } from 'express'

import { healthRoutes } from './health/health.routes'

export const apiRoutes = Router()

apiRoutes.use('/health', healthRoutes)
