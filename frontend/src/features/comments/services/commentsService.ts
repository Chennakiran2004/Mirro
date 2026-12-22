import { apiClient } from '@/shared/lib/apiClient'

export type CommentAuthor = {
  id: string
  name: string
  cursorColor: string
}

export type BoardComment = {
  id: string
  text: string
  createdAt: string
  author: CommentAuthor
}

export type CommentThread = {
  id: string
  boardId: string
  objectId: string | null
  resolved: boolean
  createdAt: string
  comments: BoardComment[]
}

export type BoardPerson = {
  id: string
  name: string
}

export const commentsService = {
  async listThreads(boardId: string) {
    const response = await apiClient.get<{ threads: CommentThread[] }>(`/boards/${boardId}/threads`)

    return response.data.threads
  },

  async listPeople(boardId: string) {
    const response = await apiClient.get<{ people: BoardPerson[] }>(`/boards/${boardId}/people`)

    return response.data.people
  },

  async createThread(boardId: string, text: string, objectId?: string) {
    await apiClient.post(`/boards/${boardId}/threads`, { text, objectId })
  },

  async reply(threadId: string, text: string) {
    await apiClient.post(`/threads/${threadId}/comments`, { text })
  },

  async setResolved(threadId: string, resolved: boolean) {
    await apiClient.patch(`/threads/${threadId}`, { resolved })
  },
}
