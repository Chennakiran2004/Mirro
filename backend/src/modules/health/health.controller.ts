import type { RequestHandler } from 'express'

import { healthService } from './health.service'

export const healthController = {
  getHealth: (async (_req, res) => {
    const report = await healthService.getReport()

    res.status(report.status === 'ok' ? 200 : 503).json(report)
  }) satisfies RequestHandler,
}
