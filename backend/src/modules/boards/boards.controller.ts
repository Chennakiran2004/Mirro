import type { RequestHandler } from 'express'

import { getBoardRole, getBody, getIsGuest, getUserId } from '../../shared/http/requestContext'

import type {
  AddMemberInput,
  BoardNameInput,
  CreateBoardInput,
  CreateShareLinkInput,
  UpdateMemberInput,
} from './boards.schema'
import { invitesService } from '../invites/invites.service'

import { boardsService } from './boards.service'

type BoardParams = {
  boardId: string
  userId: string
  linkId: string
}

export const boardsController = {
  list: (async (_req, res) => {
    const boards = await boardsService.listForUser(getUserId(res))

    res.json({ boards })
  }) satisfies RequestHandler,

  create: (async (_req, res) => {
    const board = await boardsService.create(
      getUserId(res),
      getBody<BoardNameInput>(res).name,
      getIsGuest(res),
    )

    res.status(201).json({ board })
  }) satisfies RequestHandler,

  getAccess: (async (req, res) => {
    const access = await boardsService.getAccess(req.params.boardId, getBoardRole(res))

    res.json(access)
  }) satisfies RequestHandler<BoardParams>,

  rename: (async (req, res) => {
    const board = await boardsService.rename(req.params.boardId, getBody<BoardNameInput>(res).name)

    res.json({ board })
  }) satisfies RequestHandler<BoardParams>,

  remove: (async (req, res) => {
    await boardsService.remove(req.params.boardId)

    res.status(204).end()
  }) satisfies RequestHandler<BoardParams>,

  listMembers: (async (req, res) => {
    const members = await boardsService.listMembers(req.params.boardId)

    res.json({ members })
  }) satisfies RequestHandler<BoardParams>,

  addMember: (async (req, res) => {
    const input = getBody<AddMemberInput>(res)
    const member = await boardsService.addMember(req.params.boardId, input)
    const emailSent = await invitesService.notifyAdded(
      req.params.boardId,
      getUserId(res),
      member.email,
      member.role,
    )

    res.status(201).json({ member, emailSent })
  }) satisfies RequestHandler<BoardParams>,

  updateMember: (async (req, res) => {
    const { boardId, userId } = req.params
    const member = await boardsService.updateMember(
      boardId,
      userId,
      getBody<UpdateMemberInput>(res).role,
    )

    res.json({ member })
  }) satisfies RequestHandler<BoardParams>,

  removeMember: (async (req, res) => {
    await boardsService.removeMember(req.params.boardId, req.params.userId)

    res.status(204).end()
  }) satisfies RequestHandler<BoardParams>,

  listShareLinks: (async (req, res) => {
    const links = await boardsService.listShareLinks(req.params.boardId)

    res.json({ links })
  }) satisfies RequestHandler<BoardParams>,

  createShareLink: (async (req, res) => {
    const link = await boardsService.createShareLink(
      req.params.boardId,
      getBody<CreateShareLinkInput>(res),
    )

    res.status(201).json({ link })
  }) satisfies RequestHandler<BoardParams>,

  removeShareLink: (async (req, res) => {
    await boardsService.removeShareLink(req.params.boardId, req.params.linkId)

    res.status(204).end()
  }) satisfies RequestHandler<BoardParams>,
}
