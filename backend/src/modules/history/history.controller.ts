import type { RequestHandler } from 'express'

import { getBody, getOptionalUserId } from '../../shared/http/requestContext'

import { historyService } from './history.service'

type HistoryParams = {
  boardId: string
  versionId: string
}

type CreateVersionBody = {
  name?: string
}

export const historyController = {
  list: (async (req, res) => {
    const versions = await historyService.list(req.params.boardId)

    res.json({ versions })
  }) satisfies RequestHandler<HistoryParams>,

  create: (async (req, res) => {
    const version = await historyService.create(
      req.params.boardId,
      getBody<CreateVersionBody>(res).name,
      getOptionalUserId(res),
    )

    res.status(201).json({ version })
  }) satisfies RequestHandler<HistoryParams>,

  restore: (async (req, res) => {
    const result = await historyService.restore(
      req.params.boardId,
      req.params.versionId,
      getOptionalUserId(res),
    )

    res.json(result)
  }) satisfies RequestHandler<HistoryParams>,
}
