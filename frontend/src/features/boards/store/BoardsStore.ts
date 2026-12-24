import { makeAutoObservable, runInAction } from 'mobx'

import { getErrorMessage } from '@/shared/lib/apiClient'

import { boardsService } from '../services/boardsService'
import type { BoardSummary } from '../services/boardsService'

export class BoardsStore {
  boards: BoardSummary[] = []

  isLoading = false

  isCreating = false

  busyBoardId: string | null = null

  error: string | null = null

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true })
  }

  get isEmpty() {
    return !this.isLoading && this.boards.length === 0
  }

  async load() {
    this.isLoading = true
    this.error = null

    try {
      const boards = await boardsService.list()

      runInAction(() => {
        this.boards = boards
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

  async create(name: string) {
    this.isCreating = true
    this.error = null

    try {
      const board = await boardsService.create(name)

      runInAction(() => {
        this.boards = [board, ...this.boards]
      })

      return board
    } catch (error) {
      runInAction(() => {
        this.error = getErrorMessage(error)
      })

      return null
    } finally {
      runInAction(() => {
        this.isCreating = false
      })
    }
  }

  async rename(boardId: string, name: string) {
    this.busyBoardId = boardId

    try {
      const renamed = await boardsService.rename(boardId, name)

      runInAction(() => {
        this.boards = this.boards.map((board) =>
          board.id === boardId ? { ...board, name: renamed.name } : board,
        )
      })
    } catch (error) {
      runInAction(() => {
        this.error = getErrorMessage(error)
      })
    } finally {
      runInAction(() => {
        this.busyBoardId = null
      })
    }
  }

  async remove(boardId: string) {
    this.busyBoardId = boardId

    try {
      await boardsService.remove(boardId)

      runInAction(() => {
        this.boards = this.boards.filter((board) => board.id !== boardId)
      })
    } catch (error) {
      runInAction(() => {
        this.error = getErrorMessage(error)
      })
    } finally {
      runInAction(() => {
        this.busyBoardId = null
      })
    }
  }
}
