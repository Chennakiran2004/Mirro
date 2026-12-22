import { HocuspocusProvider } from '@hocuspocus/provider'
import WebSocket from 'ws'
import * as Y from 'yjs'

export type Credentials = {
  accessToken?: string
  shareToken?: string
}

export type RealtimeClient = {
  doc: Y.Doc
  objects: Y.Map<Y.Map<unknown>>
  isAuthorized: boolean
  close: () => void
}

const realtimeUrl = process.env.REALTIME_URL ?? 'ws://localhost:1234'

export const connectClient = (boardId: string, credentials: Credentials = {}) =>
  new Promise<RealtimeClient>((resolve) => {
    const doc = new Y.Doc()
    const objects = doc.getMap('objects') as Y.Map<Y.Map<unknown>>

    const finish = (isAuthorized: boolean) => {
      resolve({ doc, objects, isAuthorized, close: () => provider.destroy() })
    }

    const provider = new HocuspocusProvider({
      url: realtimeUrl,
      name: boardId,
      document: doc,
      token: JSON.stringify(credentials),
      WebSocketPolyfill: WebSocket,
      onSynced: () => finish(true),
      onAuthenticationFailed: () => finish(false),
    })
  })

export const wait = (milliseconds: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, milliseconds)
  })
