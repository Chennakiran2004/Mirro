import type { RequestHandler } from 'express'

import { getBody, getUserId } from '../../shared/http/requestContext'

import { commentsService } from './comments.service'

type CommentParams = {
  boardId: string
  threadId: string
}

type CreateThreadBody = {
  text: string
  objectId?: string
}

type CommentBody = {
  text: string
}

type ResolveBody = {
  resolved: boolean
}

export const commentsController = {
  listThreads: (async (req, res) => {
    const threads = await commentsService.listThreads(req.params.boardId)

    res.json({ threads })
  }) satisfies RequestHandler<CommentParams>,

  listPeople: (async (req, res) => {
    const people = await commentsService.listPeople(req.params.boardId)

    res.json({ people })
  }) satisfies RequestHandler<CommentParams>,

  createThread: (async (req, res) => {
    const body = getBody<CreateThreadBody>(res)
    const thread = await commentsService.createThread(
      req.params.boardId,
      getUserId(res),
      body.text,
      body.objectId,
    )

    res.status(201).json({ thread })
  }) satisfies RequestHandler<CommentParams>,

  addComment: (async (req, res) => {
    const comment = await commentsService.addComment(
      req.params.threadId,
      getUserId(res),
      getBody<CommentBody>(res).text,
    )

    res.status(201).json({ comment })
  }) satisfies RequestHandler<CommentParams>,

  setResolved: (async (req, res) => {
    const thread = await commentsService.setResolved(req.params.threadId, getBody<ResolveBody>(res).resolved)

    res.json({ thread })
  }) satisfies RequestHandler<CommentParams>,
}
