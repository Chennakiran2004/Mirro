import { apiClient } from '@/shared/lib/apiClient'
import type { BoardRole } from '@/shared/types/boardRole'

export type BoardSummary = {
  id: string
  name: string
  role: BoardRole
  memberCount: number
  updatedAt: string
}

export type BoardAccess = {
  role: BoardRole
  board: {
    id: string
    name: string
  }
}

export type BoardMember = {
  id: string
  name: string
  email: string
  cursorColor: string
  role: BoardRole
}

export type PendingInvite = {
  email: string
  role: BoardRole
  createdAt: number
  link: string
}

export type InviteResult = PendingInvite & {
  emailSent: boolean
  emailProblem: 'not_configured' | 'rejected' | null
}

export type ShareLink = {
  id: string
  token: string
  role: BoardRole
  expiresAt: string | null
}

export type AccessRequest = {
  user: Omit<BoardMember, 'role'>
  message: string
  createdAt: number
}

export type RequestStatus = 'pending' | 'none'

export const boardsService = {
  async list() {
    const response = await apiClient.get<{ boards: BoardSummary[] }>('/boards')

    return response.data.boards
  },

  async create(name: string) {
    const response = await apiClient.post<{ board: BoardSummary }>('/boards', {
      name: name || undefined,
    })

    return response.data.board
  },

  async remove(boardId: string) {
    await apiClient.delete(`/boards/${boardId}`)
  },

  async rename(boardId: string, name: string) {
    const response = await apiClient.patch<{ board: { id: string; name: string } }>(
      `/boards/${boardId}`,
      { name },
    )

    return response.data.board
  },

  async fetchAccess(boardId: string) {
    const response = await apiClient.get<BoardAccess>(`/boards/${boardId}/access`)

    return response.data
  },

  async listMembers(boardId: string) {
    const response = await apiClient.get<{ members: BoardMember[] }>(`/boards/${boardId}/members`)

    return response.data.members
  },

  async addMember(boardId: string, email: string, role: BoardRole) {
    const response = await apiClient.post<{ member: BoardMember; emailSent?: boolean }>(
      `/boards/${boardId}/members`,
      { email, role },
    )

    return { member: response.data.member, emailSent: response.data.emailSent === true }
  },

  async createInvite(boardId: string, email: string, role: BoardRole) {
    const response = await apiClient.post<{ invite: InviteResult }>(`/boards/${boardId}/invites`, {
      email,
      role,
    })

    return response.data.invite
  },

  async listInvites(boardId: string) {
    const response = await apiClient.get<{ invites: PendingInvite[] }>(`/boards/${boardId}/invites`)

    return response.data.invites
  },

  async cancelInvite(boardId: string, email: string) {
    await apiClient.delete(`/boards/${boardId}/invites/${encodeURIComponent(email)}`)
  },

  async acceptInvite(boardId: string, token: string) {
    await apiClient.post(`/boards/${boardId}/invites/accept`, { token })
  },

  async updateMember(boardId: string, userId: string, role: BoardRole) {
    await apiClient.patch(`/boards/${boardId}/members/${userId}`, { role })
  },

  async removeMember(boardId: string, userId: string) {
    await apiClient.delete(`/boards/${boardId}/members/${userId}`)
  },

  async listShareLinks(boardId: string) {
    const response = await apiClient.get<{ links: ShareLink[] }>(`/boards/${boardId}/share-links`)

    return response.data.links
  },

  async createShareLink(boardId: string, role: BoardRole) {
    const response = await apiClient.post<{ link: ShareLink }>(`/boards/${boardId}/share-links`, {
      role,
    })

    return response.data.link
  },

  async removeShareLink(boardId: string, linkId: string) {
    await apiClient.delete(`/boards/${boardId}/share-links/${linkId}`)
  },

  async requestAccess(boardId: string, message: string) {
    await apiClient.post(`/boards/${boardId}/access-requests`, { message })
  },

  async fetchOwnRequest(boardId: string) {
    const response = await apiClient.get<{ status: RequestStatus }>(
      `/boards/${boardId}/access-requests/mine`,
    )

    return response.data.status
  },

  async listRequests(boardId: string) {
    const response = await apiClient.get<{ requests: AccessRequest[] }>(
      `/boards/${boardId}/access-requests`,
    )

    return response.data.requests
  },

  async countRequests(boardId: string) {
    const response = await apiClient.get<{ count: number }>(
      `/boards/${boardId}/access-requests/count`,
    )

    return response.data.count
  },

  async approveRequest(boardId: string, userId: string, role: BoardRole) {
    await apiClient.post(`/boards/${boardId}/access-requests/${userId}/approve`, { role })
  },

  async declineRequest(boardId: string, userId: string) {
    await apiClient.delete(`/boards/${boardId}/access-requests/${userId}`)
  },
}
