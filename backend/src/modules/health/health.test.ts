import { beforeEach, describe, expect, it, vi } from 'vitest'

import { healthRepository } from './health.repository'
import { healthService } from './health.service'

vi.mock('./health.repository', () => ({
  healthRepository: {
    pingDatabase: vi.fn(),
    pingRedis: vi.fn(),
  },
}))

const pingDatabase = vi.mocked(healthRepository.pingDatabase)

const pingRedis = vi.mocked(healthRepository.pingRedis)

describe('healthService.getReport', () => {
  beforeEach(() => {
    pingDatabase.mockReset()
    pingRedis.mockReset()
  })

  it('reports ok when every dependency responds', async () => {
    pingDatabase.mockResolvedValue()
    pingRedis.mockResolvedValue()

    const report = await healthService.getReport()

    expect(report.status).toBe('ok')
    expect(report.dependencies).toEqual({ database: 'up', redis: 'up' })
  })

  it('reports degraded when a dependency fails', async () => {
    pingDatabase.mockRejectedValue(new Error('connection refused'))
    pingRedis.mockResolvedValue()

    const report = await healthService.getReport()

    expect(report.status).toBe('degraded')
    expect(report.dependencies).toEqual({ database: 'down', redis: 'up' })
  })
})
