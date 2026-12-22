import { makeAutoObservable, runInAction } from 'mobx'

import { getErrorMessage } from '@/shared/lib/apiClient'

import { commentsService } from '../services/commentsService'
import type { BoardPerson, CommentThread } from '../services/commentsService'

export class CommentsStore {
  threads: CommentThread[] = []

  people: BoardPerson[] = []

  showResolved = false

  isLoading = false

  error: string | null = null

  private readonly boardId: string

  constructor(boardId: string) {
    this.boardId = boardId

    makeAutoObservable(this, {}, { autoBind: true })
  }

  get visibleThreads() {
    return this.threads.filter((thread) => this.showResolved || !thread.resolved)
  }

  get openCount() {
    return this.threads.filter((thread) => !thread.resolved).length
  }

  toggleResolved() {
    this.showResolved = !this.showResolved
  }

  async load() {
    this.isLoading = true

    try {
      const [threads, people] = await Promise.all([
        commentsService.listThreads(this.boardId),
        commentsService.listPeople(this.boardId),
      ])

      runInAction(() => {
        this.threads = threads
        this.people = people
        this.error = null
      })
    } catch (error) {
      runInAction(() => {
        this.error = getErrorMessage(error)
      })
    } finally {
      runInAction(() => {
        this.isLoading = false
      })
    }
  }

  createThread(text: string, objectId?: string) {
    return this.send(() => commentsService.createThread(this.boardId, text, objectId))
  }

  reply(threadId: string, text: string) {
    return this.send(() => commentsService.reply(threadId, text))
  }

  setResolved(threadId: string, resolved: boolean) {
    return this.send(() => commentsService.setResolved(threadId, resolved))
  }

  private async send(action: () => Promise<void>) {
    try {
      await action()
      await this.load()

      return true
    } catch (error) {
      runInAction(() => {
        this.error = getErrorMessage(error)
      })

      return false
    }
  }
}
