import { boardWriter } from '../../realtime/boardWriter'
import { AppError } from '../../shared/errors/AppError'

import { commentsRepository } from './comments.repository'

export const commentsChangedEvent = 'comments:changed'

type Person = {
  id: string
  name: string
}

const findMentions = (text: string, people: Person[], authorId: string) => {
  const lowered = text.toLowerCase()

  return people
    .filter((person) => person.id !== authorId && lowered.includes(`@${person.name.toLowerCase()}`))
    .map((person) => person.id)
}

const resolveMentions = async (boardId: string, text: string, authorId: string) => {
  const people = await commentsRepository.listBoardPeople(boardId)

  return [...new Set(findMentions(text, people, authorId))]
}

const requireThread = async (threadId: string) => {
  const thread = await commentsRepository.findThread(threadId)

  if (!thread) {
    throw AppError.notFound('Thread not found')
  }

  return thread
}

export const commentsService = {
  listThreads(boardId: string) {
    return commentsRepository.listThreads(boardId)
  },

  listPeople(boardId: string) {
    return commentsRepository.listBoardPeople(boardId)
  },

  async getThreadBoardId(threadId: string) {
    const thread = await requireThread(threadId)

    return thread.boardId
  },

  async createThread(boardId: string, authorId: string, text: string, objectId?: string) {
    const mentions = await resolveMentions(boardId, text, authorId)
    const thread = await commentsRepository.createThread(boardId, objectId ?? null, authorId, text, mentions)
    const [firstComment] = thread.comments

    if (firstComment && mentions.length > 0) {
      await commentsRepository.createNotifications(firstComment.id, mentions)
    }

    boardWriter.notify(boardId, commentsChangedEvent)

    return thread
  },

  async addComment(threadId: string, authorId: string, text: string) {
    const thread = await requireThread(threadId)
    const mentions = await resolveMentions(thread.boardId, text, authorId)
    const comment = await commentsRepository.addComment(threadId, authorId, text, mentions)

    await commentsRepository.touchThread(threadId)

    if (mentions.length > 0) {
      await commentsRepository.createNotifications(comment.id, mentions)
    }

    boardWriter.notify(thread.boardId, commentsChangedEvent)

    return comment
  },

  async setResolved(threadId: string, resolved: boolean) {
    const thread = await commentsRepository.setResolved(threadId, resolved)

    boardWriter.notify(thread.boardId, commentsChangedEvent)

    return thread
  },
}
