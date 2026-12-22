import { makeAutoObservable, runInAction } from 'mobx'

import { getErrorMessage } from '@/shared/lib/apiClient'
import type { BoardRole } from '@/shared/types/boardRole'

import { boardsService } from '../services/boardsService'
import type { BoardMember, ShareLink } from '../services/boardsService'

export class ShareStore {
  members: BoardMember[] = []

  links: ShareLink[] = []

  isLoading = false

  error: string | null = null

  private readonly boardId: string

  constructor(boardId: string) {
    this.boardId = boardId

    makeAutoObservable(this, {}, { autoBind: true })
  }

  async load() {
    this.isLoading = true

    await this.run(async () => {
      const [members, links] = await Promise.all([
        boardsService.listMembers(this.boardId),
        boardsService.listShareLinks(this.boardId),
      ])

      runInAction(() => {
        this.members = members
        this.links = links
      })
    })

    runInAction(() => {
      this.isLoading = false
    })
  }

  addMember(email: string, role: BoardRole) {
    return this.run(async () => {
      const member = await boardsService.addMember(this.boardId, email, role)

      runInAction(() => {
        this.members = [...this.members.filter((current) => current.id !== member.id), member]
      })
    })
  }

  updateMember(userId: string, role: BoardRole) {
    return this.run(async () => {
      await boardsService.updateMember(this.boardId, userId, role)

      runInAction(() => {
        this.members = this.members.map((member) => (member.id === userId ? { ...member, role } : member))
      })
    })
  }

  removeMember(userId: string) {
    return this.run(async () => {
      await boardsService.removeMember(this.boardId, userId)

      runInAction(() => {
        this.members = this.members.filter((member) => member.id !== userId)
      })
    })
  }

  createLink(role: BoardRole) {
    return this.run(async () => {
      const link = await boardsService.createShareLink(this.boardId, role)

      runInAction(() => {
        this.links = [link, ...this.links]
      })
    })
  }

  removeLink(linkId: string) {
    return this.run(async () => {
      await boardsService.removeShareLink(this.boardId, linkId)

      runInAction(() => {
        this.links = this.links.filter((link) => link.id !== linkId)
      })
    })
  }

  private async run(work: () => Promise<void>) {
    this.error = null

    try {
      await work()

      return true
    } catch (error) {
      runInAction(() => {
        this.error = getErrorMessage(error)
      })

      return false
    }
  }
}
