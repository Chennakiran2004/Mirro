import type { ZodType } from 'zod'

import { env } from '../../config/env'

import { clusterResultSchema, diagramResultSchema, summaryResultSchema } from './ai.schema'

const requestTimeoutMs = 60000

export class AiServiceError extends Error {
  readonly isRetryable: boolean

  constructor(message: string, isRetryable: boolean) {
    super(message)

    this.name = 'AiServiceError'
    this.isRetryable = isRetryable
  }
}

const wrongServiceMessage = `No Mirro AI service answered at ${env.AI_SERVICE_URL}. Start it, or check AI_SERVICE_URL`

const readFailure = async (response: Response) => {
  const text = await response.text()

  try {
    const body: unknown = JSON.parse(text)
    const detail = typeof body === 'object' && body !== null ? (body as { detail?: unknown }).detail : undefined

    return typeof detail === 'string' ? `AI service error: ${detail}` : `AI service error ${response.status}`
  } catch {
    return wrongServiceMessage
  }
}

const post = async <T>(path: string, body: unknown, schema: ZodType<T>): Promise<T> => {
  let response: Response

  try {
    response = await fetch(`${env.AI_SERVICE_URL}${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-internal-key': env.AI_INTERNAL_KEY },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(requestTimeoutMs),
    })
  } catch {
    throw new AiServiceError('The AI service cannot be reached', true)
  }

  if (!response.ok) {
    const isRetryable = response.status >= 500

    throw new AiServiceError(await readFailure(response), isRetryable)
  }

  const parsed = schema.safeParse(await response.json())

  if (!parsed.success) {
    throw new AiServiceError('The AI service returned an invalid result', true)
  }

  return parsed.data
}

export const aiClient = {
  cluster(notes: Array<{ id: string; text: string }>) {
    return post('/ai/cluster', { notes }, clusterResultSchema)
  },

  diagram(prompt: string) {
    return post('/ai/diagram', { prompt }, diagramResultSchema)
  },

  summarize(items: Array<{ type: string; text: string }>) {
    return post('/ai/summarize', { items }, summaryResultSchema)
  },
}
