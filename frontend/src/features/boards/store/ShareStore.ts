import { makeAutoObservable, runInAction } from 'mobx'

import { getErrorMessage, getErrorStatus } from '@/shared/lib/apiClient'
import type { BoardRole } from '@/shared/types/boardRole'

import { boardsService } from '../services/boardsService'
import type {
  AccessRequest,
  BoardMember,
  InviteResult,
  PendingInvite,
  ShareLink,
} from '../services/boardsService'

export type InviteNotice =
  { kind: 'added'; name: string; emailSent: boolean } | { kind: 'invited'; invite: InviteResult }

export const shareActions = {
  invite: 'invite',
  link: 'link',
  approve: (userId: string, role: BoardRole) => `approve:${userId}:${role}`,
  decline: (userId: string) => `decline:${userId}`,
  remove: (userId: string) => `remove:${userId}`,
  cancel: (email: string) => `cancel:${email}`,
}

export class ShareStore {
  members: BoardMember[] = []

  links: ShareLink[] = []

  requests: AccessRequest[] = []

  invites: PendingInvite[] = []

  inviteNotice: InviteNotice | null = null

  isLoading = false

  pending = new Set<string>()

  error: string | null = null

  private readonly boardId: string

  constructor(boardId: string) {
    this.boardId = boardId

    makeAutoObservable(this, {}, { autoBind: true })
  }

  async load() {
    this.isLoading = true

    await this.run('load', async () => {
      const [members, links, requests, invites] = await Promise.all([
        boardsService.listMembers(this.boardId),
        boardsService.listShareLinks(this.boardId),
        boardsService.listRequests(this.boardId),
        boardsService.listInvites(this.boardId),
      ])

      runInAction(() => {
        this.members = members
        this.links = links
        this.requests = requests
        this.invites = invites
      })
    })

    runInAction(() => {
      this.isLoading = false
    })
  }

  isPending(action: string) {
    return this.pending.has(action)
  }

  addMember(email: string, role: BoardRole) {
    this.inviteNotice = null

    return this.run(shareActions.invite, async () => {
      try {
        const { member, emailSent } = await boardsService.addMember(this.boardId, email, role)

        runInAction(() => {
          this.members = [...this.members.filter((current) => current.id !== member.id), member]
          this.inviteNotice = { kind: 'added', name: member.name, emailSent }
        })
      } catch (error) {
        if (getErrorStatus(error) !== 404) {
          throw error
        }

        await this.inviteByEmail(email, role)
      }
    })
  }

  cancelInvite(email: string) {
    return this.run(shareActions.cancel(email), async () => {
      await boardsService.cancelInvite(this.boardId, email).catch((error: unknown) => {
        if (getErrorStatus(error) !== 404) {
          throw error
        }
      })

      runInAction(() => {
        this.invites = this.invites.filter((invite) => invite.email !== email)

        if (this.inviteNotice?.kind === 'invited' && this.inviteNotice.invite.email === email) {
          this.inviteNotice = null
        }
      })
    })
  }

  private async inviteByEmail(email: string, role: BoardRole) {
    const invite = await boardsService.createInvite(this.boardId, email, role)

    runInAction(() => {
      this.invites = [...this.invites.filter((current) => current.email !== invite.email), invite]
      this.inviteNotice = { kind: 'invited', invite }
    })
  }

  updateMember(userId: string, role: BoardRole) {
    return this.run(shareActions.remove(userId), async () => {
      await boardsService.updateMember(this.boardId, userId, role)

      runInAction(() => {
        this.members = this.members.map((member) =>
          member.id === userId ? { ...member, role } : member,
        )
      })
    })
  }

  removeMember(userId: string) {
    return this.run(shareActions.remove(userId), async () => {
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

    return this.run(shareActions.link, async () => {
      const link = await boardsService.createShareLink(this.boardId, 'VIEWER')

      runInAction(() => {
        this.links = [link]
      })
    })
  }

  closeLink() {
    return this.run(shareActions.link, async () => {
      await Promise.all(
        this.links.map((link) => boardsService.removeShareLink(this.boardId, link.id)),
      )

      runInAction(() => {
        this.links = []
      })
    })
  }

  approveRequest(userId: string, role: BoardRole) {
    return this.run(shareActions.approve(userId, role), async () => {
      await boardsService.approveRequest(this.boardId, userId, role)

      const members = await boardsService.listMembers(this.boardId)

      runInAction(() => {
        this.members = members
        this.requests = this.requests.filter((request) => request.user.id !== userId)
      })
    })
  }

  declineRequest(userId: string) {
    return this.run(shareActions.decline(userId), async () => {
      await boardsService.declineRequest(this.boardId, userId)

      runInAction(() => {
        this.requests = this.requests.filter((request) => request.user.id !== userId)
      })
    })
  }

  private async run(action: string, work: () => Promise<void>) {
    this.error = null
    this.pending.add(action)

    try {
      await work()

      return true
    } catch (error) {
      runInAction(() => {
        this.error = getErrorMessage(error)
      })

      return false
    } finally {
      runInAction(() => {
        this.pending.delete(action)
      })
    }
  }
}
