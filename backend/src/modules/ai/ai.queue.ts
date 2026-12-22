import { Queue, UnrecoverableError, Worker } from 'bullmq'
import type { Job } from 'bullmq'

import { env } from '../../config/env'
import { boardWriter } from '../../realtime/boardWriter'
import { logger } from '../../shared/logger/logger'

import { AiServiceError } from './ai.client'
import { AiInputError, aiProcessor } from './ai.processor'
import { aiRepository } from './ai.repository'

type QueuePayload = {
  jobId: string
}

const queueName = 'mirro-ai-jobs'

const maxAttempts = 3

export const aiJobEvent = 'ai:jobs:changed'

const buildConnection = () => {
  const url = new URL(env.REDIS_URL)

  return {
    host: url.hostname,
    port: Number(url.port || 6379),
    username: url.username || undefined,
    password: url.password || undefined,
    maxRetriesPerRequest: null,
  }
}

let queue: Queue<QueuePayload> | null = null

let worker: Worker<QueuePayload> | null = null

const getQueue = () => {
  queue ??= new Queue<QueuePayload>(queueName, { connection: buildConnection() })

  return queue
}

const describeError = (error: unknown) => (error instanceof Error ? error.message : 'The AI job failed')

const isFinalFailure = (error: unknown, job: Job<QueuePayload>) => {
  const isPermanent = error instanceof AiInputError || (error instanceof AiServiceError && !error.isRetryable)

  return isPermanent || job.attemptsMade + 1 >= maxAttempts
}

const processJob = async (job: Job<QueuePayload>) => {
  const record = await aiRepository.findById(job.data.jobId)

  if (!record || record.status === 'DONE') {
    return
  }

  await aiRepository.markRunning(record.id, job.attemptsMade + 1)
  boardWriter.notify(record.boardId, aiJobEvent)

  try {
    const outcome = await aiProcessor.run(
      record.type,
      { jobId: record.id, boardId: record.boardId, userId: record.requestedBy },
      record.input,
    )

    await aiRepository.markDone(record.id, outcome.result as object, outcome.undoData)
    boardWriter.notify(record.boardId, aiJobEvent)
  } catch (error) {
    if (!isFinalFailure(error, job)) {
      throw error
    }

    await aiRepository.markFailed(record.id, describeError(error))
    boardWriter.notify(record.boardId, aiJobEvent)

    throw new UnrecoverableError(describeError(error))
  }
}

export const aiQueue = {
  async enqueue(jobId: string) {
    await getQueue().add(
      'run',
      { jobId },
      {
        attempts: maxAttempts,
        backoff: { type: 'exponential', delay: 2000 },
        removeOnComplete: true,
        removeOnFail: true,
      },
    )
  },

  startWorker() {
    worker ??= new Worker<QueuePayload>(queueName, processJob, {
      connection: buildConnection(),
      concurrency: 2,
    })

    worker.on('failed', (job, error) => {
      logger.warn({ jobId: job?.data.jobId, err: error.message }, 'AI job attempt failed')
    })

    worker.on('error', (error) => {
      logger.warn({ err: error.message }, 'AI worker error')
    })
  },

  async close() {
    await worker?.close()
    await queue?.close()
  },
}
