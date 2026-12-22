import { boardsService } from '@/features/boards'

const toBoardPath = (boardId: string) => `/board/${boardId}`

export const quickStart = {
  async openBoard(name: string) {
    try {
      const board = await boardsService.create(name)

      return toBoardPath(board.id)
    } catch (error) {
      const [latest] = await boardsService.list()

      if (!latest) {
        throw error
      }

      return toBoardPath(latest.id)
    }
  },
}
