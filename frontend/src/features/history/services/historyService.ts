import { apiClient } from '@/shared/lib/apiClient'

export type BoardVersion = {
  id: string
  name: string | null
  createdAt: string
  author: { id: string; name: string } | null
  isAutomatic: boolean
}

export const historyService = {
  async list(boardId: string) {
    const response = await apiClient.get<{ versions: BoardVersion[] }>(`/boards/${boardId}/versions`)

    return response.data.versions
  },

  async save(boardId: string, name?: string) {
    const response = await apiClient.post<{ version: BoardVersion }>(`/boards/${boardId}/versions`, {
      name: name || undefined,
    })

    return response.data.version
  },

  async restore(boardId: string, versionId: string) {
    await apiClient.post(`/boards/${boardId}/versions/${versionId}/restore`)
  },
}
