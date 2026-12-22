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

export type ShareLink = {
  id: string
  token: string
  role: BoardRole
  expiresAt: string | null
}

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
    const response = await apiClient.post<{ member: BoardMember }>(`/boards/${boardId}/members`, {
      email,
      role,
    })

    return response.data.member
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
}
