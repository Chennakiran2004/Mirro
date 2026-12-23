import { describe, expect, it } from 'vitest'

import type { BoardObject } from '@/shared/types/boardObject'

import { formatClock, getRemainingMs, parseVoteKey, rankByVotes, voteKey } from './facilitation'

const note = (id: string, x: number, y: number) => ({ id, x, y }) as BoardObject

describe('facilitation', () => {
  it('formats the remaining time as minutes and seconds', () => {
    expect(formatClock(272_000)).toBe('04:32')
    expect(formatClock(400)).toBe('00:01')
    expect(formatClock(0)).toBe('00:00')
  })

  it('reads the remaining time for running, paused and stopped timers', () => {
    expect(getRemainingMs({ endsAt: 10_000, pausedMs: null }, 4_000)).toBe(6_000)
    expect(getRemainingMs({ endsAt: 10_000, pausedMs: null }, 12_000)).toBe(0)
    expect(getRemainingMs({ endsAt: null, pausedMs: 3_000 }, 99)).toBe(3_000)
    expect(getRemainingMs({ endsAt: null, pausedMs: null }, 0)).toBeNull()
  })

  it('builds and reads vote keys', () => {
    expect(parseVoteKey(voteKey('note-1', 'user-9'))).toEqual({
      objectId: 'note-1',
      userId: 'user-9',
    })
  })

  it('moves the most voted notes into the first positions', () => {
    const notes = [note('a', 0, 0), note('b', 200, 0), note('c', 0, 200)]
    const votes: Record<string, number> = { a: 1, b: 0, c: 5 }
    const moves = rankByVotes(notes, (id) => votes[id] ?? 0)

    expect(moves).toEqual([
      { id: 'c', changes: { x: 0, y: 0 } },
      { id: 'a', changes: { x: 200, y: 0 } },
      { id: 'b', changes: { x: 0, y: 200 } },
    ])
  })
})
