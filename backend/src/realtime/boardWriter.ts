import type * as Y from 'yjs'

import { getRealtimeServer } from './server'

export const writerOrigin = 'mirro-board-writer'

const systemContext = { userId: null, role: 'OWNER' } as const

export const boardWriter = {
  async transact<T>(boardId: string, work: (doc: Y.Doc) => T): Promise<T> {
    const connection = await getRealtimeServer().hocuspocus.openDirectConnection(
      boardId,
      systemContext,
    )

    try {
      let result: T | undefined

      await connection.transact((doc) => {
        result = work(doc)
      })

      return result as T
    } finally {
      await connection.disconnect()
    }
  },

  disconnectUser(boardId: string, userId: string) {
    getRealtimeServer()
      .hocuspocus.documents.get(boardId)
      ?.getConnections()
      .filter((connection) => connection.context.userId === userId)
      .forEach((connection) => connection.close())
  },

  disconnectVisitors(boardId: string) {
    getRealtimeServer()
      .hocuspocus.documents.get(boardId)
      ?.getConnections()
      .filter((connection) => connection.context.role === 'VIEWER')
      .forEach((connection) => connection.close())
  },

  notify(boardId: string, event: string) {
    getRealtimeServer().hocuspocus.documents.get(boardId)?.broadcastStateless(event)
  },
}
