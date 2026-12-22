import type { RequestHandler } from 'express'

import { getBody, getOptionalUserId } from '../../shared/http/requestContext'
import type { CreateBoardObjectInput, UpdateBoardObjectInput } from '../../shared/schemas/boardObject'

import { objectsService } from './objects.service'

type ObjectParams = {
  boardId: string
  objectId: string
}

export const objectsController = {
  list: (async (req, res) => {
    const objects = await objectsService.list(req.params.boardId)

    res.json({ objects })
  }) satisfies RequestHandler<ObjectParams>,

  create: (async (req, res) => {
    const object = await objectsService.create(
      req.params.boardId,
      getBody<CreateBoardObjectInput>(res),
      getOptionalUserId(res),
    )

    res.status(201).json({ id: object.id, object })
  }) satisfies RequestHandler<ObjectParams>,

  update: (async (req, res) => {
    const object = await objectsService.update(
      req.params.boardId,
      req.params.objectId,
      getBody<UpdateBoardObjectInput>(res),
      getOptionalUserId(res),
    )

    res.json({ object })
  }) satisfies RequestHandler<ObjectParams>,

  remove: (async (req, res) => {
    await objectsService.remove(req.params.boardId, req.params.objectId)

    res.status(204).end()
  }) satisfies RequestHandler<ObjectParams>,
}
