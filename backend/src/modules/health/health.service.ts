import { healthRepository } from './health.repository'

type DependencyStatus = 'up' | 'down'

export type HealthReport = {
  status: 'ok' | 'degraded'
  uptimeSeconds: number
  timestamp: string
  dependencies: {
    database: DependencyStatus
    redis: DependencyStatus
  }
}

const check = async (ping: () => Promise<void>): Promise<DependencyStatus> => {
  try {
    await ping()

    return 'up'
  } catch {
    return 'down'
  }
}

export const healthService = {
  async getReport(): Promise<HealthReport> {
    const [database, redis] = await Promise.all([
      check(healthRepository.pingDatabase),
      check(healthRepository.pingRedis),
    ])

    const allUp = database === 'up' && redis === 'up'

    return {
      status: allUp ? 'ok' : 'degraded',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      dependencies: { database, redis },
    }
  },
}
