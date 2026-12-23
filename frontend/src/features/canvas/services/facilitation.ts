import type * as Y from 'yjs'

import type { BoardObject } from '@/shared/types/boardObject'

import type { Point } from './geometry'

export const facilitationOrigin = 'mirro-facilitation'

export const votesPerUser = 3

export const timerPresets = [
  { label: '1 min', ms: 60_000 },
  { label: '3 min', ms: 180_000 },
  { label: '5 min', ms: 300_000 },
  { label: '10 min', ms: 600_000 },
]

export type TimerState = {
  endsAt: number | null
  pausedMs: number | null
}

const rowTolerance = 40

const voteSeparator = '|'

export const getStateMap = (doc: Y.Doc) => doc.getMap<unknown>('facilitation')

export const getVotesMap = (doc: Y.Doc) => doc.getMap<boolean>('votes')

export const voteKey = (objectId: string, userId: string) => `${objectId}${voteSeparator}${userId}`

export const parseVoteKey = (key: string) => {
  const [objectId = '', userId = ''] = key.split(voteSeparator)

  return { objectId, userId }
}

export const getRemainingMs = (timer: TimerState, now: number) => {
  if (timer.pausedMs !== null) {
    return timer.pausedMs
  }

  return timer.endsAt === null ? null : Math.max(0, timer.endsAt - now)
}

export const formatClock = (ms: number) => {
  const totalSeconds = Math.ceil(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

const byReadingOrder = (a: Point, b: Point) => {
  const rowA = Math.round(a.y / rowTolerance)
  const rowB = Math.round(b.y / rowTolerance)

  return rowA === rowB ? a.x - b.x : rowA - rowB
}

export const rankByVotes = (notes: BoardObject[], countFor: (id: string) => number) => {
  const slots = notes.map((note) => ({ x: note.x, y: note.y })).sort(byReadingOrder)
  const ranked = [...notes].sort((a, b) => countFor(b.id) - countFor(a.id))

  return ranked.flatMap((note, index) => {
    const slot = slots[index]

    if (!slot || (slot.x === note.x && slot.y === note.y)) {
      return []
    }

    return [{ id: note.id, changes: { x: slot.x, y: slot.y } }]
  })
}
