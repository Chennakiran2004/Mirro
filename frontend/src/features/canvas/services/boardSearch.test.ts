import { describe, expect, it } from 'vitest'

import type { BoardObject } from '@/shared/types/boardObject'

import { findMatches, plainText, stepIndex } from './boardSearch'

const make = (
  id: string,
  text: string,
  x: number,
  y: number,
  type: BoardObject['type'] = 'sticky',
) => ({ id, text, x, y, w: 100, h: 100, type, style: {}, z: 'a' }) as BoardObject

describe('boardSearch', () => {
  it('ignores formatting markers', () => {
    expect(plainText('**Launch** list\n[x] Book *venue*\n- ~~old~~')).toBe(
      'Launch list\nBook venue\nold',
    )
  })

  it('finds text in any case, in reading order, and skips connectors', () => {
    const objects = [
      make('low', 'launch party', 0, 400),
      make('right', 'Pre-LAUNCH', 500, 0),
      make('left', '**Lau**nch', 10, 10),
      make('line', 'launch', 0, 0, 'connector'),
      make('other', 'budget', 0, 0),
    ]

    expect(findMatches(objects, ' Launch ')).toEqual(['left', 'right', 'low'])
    expect(findMatches(objects, '  ')).toEqual([])
  })

  it('wraps when stepping', () => {
    expect(stepIndex(2, 3, 1)).toBe(0)
    expect(stepIndex(0, 3, -1)).toBe(2)
    expect(stepIndex(0, 0, 1)).toBe(0)
  })
})
