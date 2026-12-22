import type { RequestHandler } from 'express'

import { getBody, getUserId } from '../../shared/http/requestContext'

import type { ClusterRequest, DiagramRequest } from './ai.schema'
import { aiService } from './ai.service'

type AiParams = {
  boardId: string
  jobId: string
}

export const aiController = {
  cluster: (async (req, res) => {
    const job = await aiService.start(req.params.boardId, getUserId(res), 'CLUSTER', getBody<ClusterRequest>(res))

    res.status(202).json({ job })
  }) satisfies RequestHandler<AiParams>,

  diagram: (async (req, res) => {
    const job = await aiService.start(req.params.boardId, getUserId(res), 'DIAGRAM', getBody<DiagramRequest>(res))

    res.status(202).json({ job })
  }) satisfies RequestHandler<AiParams>,

  summarize: (async (req, res) => {
    const job = await aiService.start(req.params.boardId, getUserId(res), 'SUMMARIZE', {})

    res.status(202).json({ job })
  }) satisfies RequestHandler<AiParams>,

  list: (async (req, res) => {
    const jobs = await aiService.list(req.params.boardId)

    res.json({ jobs })
  }) satisfies RequestHandler<AiParams>,

  get: (async (req, res) => {
    const job = await aiService.get(req.params.jobId)

    res.json({ job })
  }) satisfies RequestHandler<AiParams>,

  undo: (async (req, res) => {
    const job = await aiService.undo(req.params.jobId, getUserId(res))

    res.json({ job })
  }) satisfies RequestHandler<AiParams>,
}
