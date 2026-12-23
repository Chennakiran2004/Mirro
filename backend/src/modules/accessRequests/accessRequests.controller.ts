import type { RequestHandler } from 'express'

import { getBody, getUserId } from '../../shared/http/requestContext'

import type { ApproveRequestInput, CreateRequestInput } from './accessRequests.schema'
import { accessRequestsService } from './accessRequests.service'

type RequestParams = {
  boardId: string
  userId: string
}

export const accessRequestsController = {
  create: (async (req, res) => {
    const result = await accessRequestsService.create(
      req.params.boardId,
      getUserId(res),
      getBody<CreateRequestInput>(res).message,
    )

    res.status(201).json(result)
  }) satisfies RequestHandler<RequestParams>,

  getOwn: (async (req, res) => {
    res.json(await accessRequestsService.getOwn(req.params.boardId, getUserId(res)))
  }) satisfies RequestHandler<RequestParams>,

  list: (async (req, res) => {
    const requests = await accessRequestsService.list(req.params.boardId)

    res.json({ requests })
  }) satisfies RequestHandler<RequestParams>,

  count: (async (req, res) => {
    res.json(await accessRequestsService.count(req.params.boardId))
  }) satisfies RequestHandler<RequestParams>,

  approve: (async (req, res) => {
    await accessRequestsService.approve(
      req.params.boardId,
      req.params.userId,
      getBody<ApproveRequestInput>(res).role,
    )

    res.status(204).end()
  }) satisfies RequestHandler<RequestParams>,

  decline: (async (req, res) => {
    await accessRequestsService.decline(req.params.boardId, req.params.userId)

    res.status(204).end()
  }) satisfies RequestHandler<RequestParams>,
}
