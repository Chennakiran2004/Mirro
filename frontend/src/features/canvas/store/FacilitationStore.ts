import { makeAutoObservable } from 'mobx'
import type * as Y from 'yjs'

import { getStateMap, getVotesMap, parseVoteKey } from '../services/facilitation'
import type { TimerState } from '../services/facilitation'

const readNumber = (value: unknown) => (typeof value === 'number' ? value : null)

export class FacilitationStore {
  isVoting = false

  timer: TimerState = { endsAt: null, pausedMs: null }

  voteKeys: string[] = []

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true })
  }

  get votesByObject() {
    const counts = new Map<string, number>()

    this.voteKeys.forEach((key) => {
      const { objectId } = parseVoteKey(key)

      counts.set(objectId, (counts.get(objectId) ?? 0) + 1)
    })

    return counts
  }

  get hasVotes() {
    return this.voteKeys.length > 0
  }

  get hasTimer() {
    return this.timer.endsAt !== null || this.timer.pausedMs !== null
  }

  countFor(objectId: string) {
    return this.votesByObject.get(objectId) ?? 0
  }

  votedObjectIds(userId: string) {
    return this.voteKeys
      .map(parseVoteKey)
      .filter((vote) => vote.userId === userId)
      .map((vote) => vote.objectId)
  }

  setState(isVoting: boolean, timer: TimerState) {
    this.isVoting = isVoting
    this.timer = timer
  }

  setVoteKeys(keys: string[]) {
    this.voteKeys = keys
  }

  attach(doc: Y.Doc) {
    const state = getStateMap(doc)
    const votes = getVotesMap(doc)

    const syncState = () => {
      this.setState(state.get('isVoting') === true, {
        endsAt: readNumber(state.get('timerEndsAt')),
        pausedMs: readNumber(state.get('timerPausedMs')),
      })
    }

    const syncVotes = () => {
      this.setVoteKeys([...votes.keys()])
    }

    syncState()
    syncVotes()
    state.observe(syncState)
    votes.observe(syncVotes)

    return () => {
      state.unobserve(syncState)
      votes.unobserve(syncVotes)
    }
  }
}
