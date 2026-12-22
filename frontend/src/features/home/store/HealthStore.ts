import { makeAutoObservable, runInAction } from 'mobx'

import { healthService } from '../services/healthService'
import type { HealthReport } from '../services/healthService'

export type ConnectionState = 'idle' | 'loading' | 'connected' | 'degraded' | 'unreachable'

export class HealthStore {
  state: ConnectionState = 'idle'

  report: HealthReport | null = null

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true })
  }

  get isLoading() {
    return this.state === 'loading'
  }

  async load() {
    this.state = 'loading'

    try {
      const report = await healthService.fetchHealth()

      runInAction(() => {
        this.report = report
        this.state = report.status === 'ok' ? 'connected' : 'degraded'
      })
    } catch {
      runInAction(() => {
        this.report = null
        this.state = 'unreachable'
      })
    }
  }
}
