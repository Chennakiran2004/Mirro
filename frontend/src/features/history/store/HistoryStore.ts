import { makeAutoObservable, runInAction } from 'mobx'

import { getErrorMessage } from '@/shared/lib/apiClient'

import { historyService } from '../services/historyService'
import type { BoardVersion } from '../services/historyService'

export class HistoryStore {
  versions: BoardVersion[] = []

  isLoading = false

  isWorking = false

  error: string | null = null

  private readonly boardId: string

  constructor(boardId: string) {
    this.boardId = boardId

    makeAutoObservable(this, {}, { autoBind: true })
  }

  async load() {
    this.isLoading = true
    this.error = null

    try {
      const versions = await historyService.list(this.boardId)

      runInAction(() => {
        this.versions = versions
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

  save(name: string) {
    return this.work(() => historyService.save(this.boardId, name.trim()))
  }

  restore(versionId: string) {
    return this.work(() => historyService.restore(this.boardId, versionId))
  }

  private async work(action: () => Promise<unknown>) {
    this.isWorking = true
    this.error = null

    try {
      await action()
      await this.load()

      return true
    } catch (error) {
      runInAction(() => {
        this.error = getErrorMessage(error)
      })

      return false
    } finally {
      runInAction(() => {
        this.isWorking = false
      })
    }
  }
}
