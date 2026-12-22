import { apiClient } from '@/shared/lib/apiClient'

export type DependencyStatus = 'up' | 'down'

export type HealthReport = {
  status: 'ok' | 'degraded'
  uptimeSeconds: number
  timestamp: string
  dependencies: {
    database: DependencyStatus
    redis: DependencyStatus
  }
}

export const healthService = {
  async fetchHealth(): Promise<HealthReport> {
    const response = await apiClient.get<HealthReport>('/health', {
      validateStatus: (status) => status === 200 || status === 503,
    })

    return response.data
  },
}
