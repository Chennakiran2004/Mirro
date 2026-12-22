import { makeAutoObservable, runInAction } from 'mobx'

import { getErrorMessage } from '@/shared/lib/apiClient'

import { aiService } from '../services/aiService'
import type { AiJob, BoardSummary } from '../services/aiService'

type Point = {
  x: number
  y: number
}

const pollIntervalMs = 1500

const isActive = (job: AiJob) => job.status === 'QUEUED' || job.status === 'RUNNING'

const isSummary = (value: unknown): value is BoardSummary =>
  typeof value === 'object' && value !== null && typeof (value as BoardSummary).summary === 'string'

export class AiStore {
  jobs: AiJob[] = []

  error: string | null = null

  isStarting = false

  private readonly boardId: string

  private pollTimer: ReturnType<typeof setTimeout> | null = null

  constructor(boardId: string) {
    this.boardId = boardId

    makeAutoObservable<AiStore, 'pollTimer'>(this, { pollTimer: false }, { autoBind: true })
  }

  get hasActiveJob() {
    return this.jobs.some(isActive)
  }

  get latestSummary(): BoardSummary | null {
    const job = this.jobs.find((candidate) => candidate.type === 'SUMMARIZE' && candidate.status === 'DONE')

    return job && isSummary(job.result) ? job.result : null
  }

  async load() {
    try {
      const jobs = await aiService.listJobs(this.boardId)

      runInAction(() => {
        this.jobs = jobs
      })

      this.schedulePoll()
    } catch (error) {
      runInAction(() => {
        this.error = getErrorMessage(error)
      })
    }
  }

  cluster(objectIds: string[]) {
    return this.start(() => aiService.cluster(this.boardId, objectIds))
  }

  diagram(prompt: string, origin: Point) {
    return this.start(() => aiService.diagram(this.boardId, prompt, origin))
  }

  summarize() {
    return this.start(() => aiService.summarize(this.boardId))
  }

  async undo(jobId: string) {
    this.error = null

    try {
      await aiService.undo(jobId)
      await this.load()
    } catch (error) {
      runInAction(() => {
        this.error = getErrorMessage(error)
      })
    }
  }

  dispose() {
    if (this.pollTimer) {
      clearTimeout(this.pollTimer)
      this.pollTimer = null
    }
  }

  private async start(request: () => Promise<AiJob>) {
    this.isStarting = true
    this.error = null

    try {
      const job = await request()

      runInAction(() => {
        this.jobs = [job, ...this.jobs.filter((current) => current.id !== job.id)]
      })

      this.schedulePoll()

      return true
    } catch (error) {
      runInAction(() => {
        this.error = getErrorMessage(error)
      })

      return false
    } finally {
      runInAction(() => {
        this.isStarting = false
      })
    }
  }

  private schedulePoll() {
    this.dispose()

    if (this.hasActiveJob) {
      this.pollTimer = setTimeout(() => void this.load(), pollIntervalMs)
    }
  }
}
