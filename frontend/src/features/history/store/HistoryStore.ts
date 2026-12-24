import { makeAutoObservable, runInAction } from 'mobx'

import { getErrorMessage } from '@/shared/lib/apiClient'

import { historyService } from '../services/historyService'
import type { BoardVersion } from '../services/historyService'

export const saveAction = 'save'

export class HistoryStore {
  versions: BoardVersion[] = []

  isLoading = false

  isWorking = false

  workingOn: string | null = null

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
    return this.work(saveAction, () => historyService.save(this.boardId, name.trim()))
  }

  restore(versionId: string) {
    return this.work(versionId, () => historyService.restore(this.boardId, versionId))
  }

  private async work(target: string, action: () => Promise<unknown>) {
    this.isWorking = true
    this.workingOn = target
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
        this.workingOn = null
      })
    }
  }
}
