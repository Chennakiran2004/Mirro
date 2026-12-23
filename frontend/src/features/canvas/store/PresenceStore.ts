import { makeAutoObservable } from 'mobx'

import type { Point } from '../services/geometry'
import type { DraftStroke } from '../services/penCatalog'

export type PresenceUser = {
  id: string
  name: string
  color: string
}

export type Peer = {
  clientId: number
  user: PresenceUser
  cursor: Point | null
  draft: DraftStroke | null
}

type AwarenessState = {
  user?: PresenceUser
  cursor?: Point | null
  draft?: DraftStroke | null
}

type AwarenessLike = {
  clientID: number
  getStates: () => Map<number, AwarenessState>
  on: (event: 'change', handler: () => void) => void
  off: (event: 'change', handler: () => void) => void
}

export class PresenceStore {
  peers: Peer[] = []

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true })
  }

  get peersWithCursor() {
    return this.peers.filter((peer) => peer.cursor !== null)
  }

  get drafts() {
    return this.peers.flatMap((peer) => (peer.draft ? [{ id: peer.clientId, ...peer.draft }] : []))
  }

  get uniqueUsers() {
    const seen = new Map<string, PresenceUser>()

    this.peers.forEach((peer) => {
      seen.set(peer.user.id, peer.user)
    })

    return [...seen.values()]
  }

  setPeers(peers: Peer[]) {
    this.peers = peers
  }

  attach(awareness: AwarenessLike) {
    const sync = () => {
      const peers: Peer[] = []

      awareness.getStates().forEach((state, clientId) => {
        if (clientId !== awareness.clientID && state.user) {
          peers.push({
            clientId,
            user: state.user,
            cursor: state.cursor ?? null,
            draft: state.draft ?? null,
          })
        }
      })

      this.setPeers(peers)
    }

    sync()
    awareness.on('change', sync)

    return () => {
      awareness.off('change', sync)
    }
  }
}
