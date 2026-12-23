import type { RequestHandler } from 'express'

import { getBody, getUserId } from '../../shared/http/requestContext'

import type { AcceptInviteInput, CreateInviteInput } from './invites.schema'
import { invitesService } from './invites.service'

type InviteParams = {
  boardId: string
  email: string
}

export const invitesController = {
  create: (async (req, res) => {
    const invite = await invitesService.create(
      req.params.boardId,
      getUserId(res),
      getBody<CreateInviteInput>(res),
    )

    res.status(201).json({ invite })
  }) satisfies RequestHandler<InviteParams>,

  list: (async (req, res) => {
    res.json({ invites: await invitesService.list(req.params.boardId) })
  }) satisfies RequestHandler<InviteParams>,

  cancel: (async (req, res) => {
    await invitesService.cancel(req.params.boardId, req.params.email)

    res.status(204).end()
  }) satisfies RequestHandler<InviteParams>,

  accept: (async (req, res) => {
    const result = await invitesService.accept(
      req.params.boardId,
      getUserId(res),
      getBody<AcceptInviteInput>(res).token,
    )

    res.json(result)
  }) satisfies RequestHandler<InviteParams>,
}
