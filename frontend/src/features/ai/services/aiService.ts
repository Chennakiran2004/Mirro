import { apiClient } from '@/shared/lib/apiClient'

export type AiJobType = 'CLUSTER' | 'DIAGRAM' | 'SUMMARIZE'

export type AiJobStatus = 'QUEUED' | 'RUNNING' | 'DONE' | 'FAILED'

export type BoardSummary = {
  summary: string
  discussionPoints: string[]
  decisions: string[]
  openQuestions: string[]
  actionItems: string[]
  nextSteps: string[]
}

export type AiJob = {
  id: string
  type: AiJobType
  status: AiJobStatus
  attempts: number
  error: string | null
  result: Record<string, unknown> | null
  isUndone: boolean
  canUndo: boolean
  createdAt: string
}

type JobResponse = {
  job: AiJob
}

type Point = {
  x: number
  y: number
}

export const aiService = {
  async listJobs(boardId: string) {
    const response = await apiClient.get<{ jobs: AiJob[] }>(`/boards/${boardId}/ai/jobs`)

    return response.data.jobs
  },

  async cluster(boardId: string, objectIds: string[]) {
    const response = await apiClient.post<JobResponse>(`/boards/${boardId}/ai/cluster`, { objectIds })

    return response.data.job
  },

  async diagram(boardId: string, prompt: string, origin: Point) {
    const response = await apiClient.post<JobResponse>(`/boards/${boardId}/ai/diagram`, { prompt, origin })

    return response.data.job
  },

  async summarize(boardId: string) {
    const response = await apiClient.post<JobResponse>(`/boards/${boardId}/ai/summarize`)

    return response.data.job
  },

  async undo(jobId: string) {
    const response = await apiClient.post<JobResponse>(`/ai/jobs/${jobId}/undo`)

    return response.data.job
  },
}
