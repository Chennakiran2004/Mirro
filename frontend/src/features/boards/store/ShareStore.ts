import { makeAutoObservable, runInAction } from 'mobx'

import { getErrorMessage } from '@/shared/lib/apiClient'
import type { BoardRole } from '@/shared/types/boardRole'

import { boardsService } from '../services/boardsService'
import type { AccessRequest, BoardMember, ShareLink } from '../services/boardsService'

export class ShareStore {
  members: BoardMember[] = []

  links: ShareLink[] = []

  requests: AccessRequest[] = []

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
      const [members, links, requests] = await Promise.all([
        boardsService.listMembers(this.boardId),
        boardsService.listShareLinks(this.boardId),
        boardsService.listRequests(this.boardId),
      ])

      runInAction(() => {
        this.members = members
        this.links = links
        this.requests = requests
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
        this.members = this.members.map((member) =>
          member.id === userId ? { ...member, role } : member,
        )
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

  get viewLink() {
    return this.links[0] ?? null
  }

  openLink() {
    if (this.viewLink) {
      return Promise.resolve(true)
    }

    return this.run(async () => {
      const link = await boardsService.createShareLink(this.boardId, 'VIEWER')

      runInAction(() => {
        this.links = [link]
      })
    })
  }

  closeLink() {
    return this.run(async () => {
      await Promise.all(
        this.links.map((link) => boardsService.removeShareLink(this.boardId, link.id)),
      )

      runInAction(() => {
        this.links = []
      })
    })
  }

  approveRequest(userId: string, role: BoardRole) {
    return this.run(async () => {
      await boardsService.approveRequest(this.boardId, userId, role)

      const members = await boardsService.listMembers(this.boardId)

      runInAction(() => {
        this.members = members
        this.requests = this.requests.filter((request) => request.user.id !== userId)
      })
    })
  }

  declineRequest(userId: string) {
    return this.run(async () => {
      await boardsService.declineRequest(this.boardId, userId)

      runInAction(() => {
        this.requests = this.requests.filter((request) => request.user.id !== userId)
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
