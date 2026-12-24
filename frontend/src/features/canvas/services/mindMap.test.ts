import { describe, expect, it } from 'vitest'

import type { MindSide } from '@/shared/types/boardObject'

import {
  controlsFor,
  descendantsOf,
  findRoot,
  flowOf,
  hiddenBranchIds,
  layoutOf,
  layoutSides,
  layoutTree,
  lookupOf,
  nextSideFor,
  sideOf,
} from './mindMap'

const node = (id: string, parentId: string, y = 0, mindSide?: MindSide) => ({
  id,
  parentId,
  mindSide,
  x: 0,
  y,
  w: 160,
  h: 48,
})

const root = { ...node('top', 'root'), x: 100, y: 300, w: 190, h: 60 }

const nodes = [
  root,
  node('a', 'top', 10),
  node('b', 'top', 20),
  node('a1', 'a', 1),
  node('a2', 'a', 2),
]

const overlaps = (
  first: { x: number; y: number; w: number; h: number },
  second: { x: number; y: number; w: number; h: number },
) =>
  first.x < second.x + second.w &&
  second.x < first.x + first.w &&
  first.y < second.y + second.h &&
  second.y < first.y + first.h

describe('mindMap', () => {
  it('finds every node under a branch', () => {
    expect(descendantsOf(nodes, 'a').map((item) => item.id)).toEqual(['a1', 'a2'])
    expect(descendantsOf(nodes, 'top')).toHaveLength(4)
  })

  it('walks up to the root', () => {
    expect(findRoot(nodes, 'a2')?.id).toBe('top')
  })

  it('keeps the root in place and puts children to its right', () => {
    const positions = layoutTree(nodes, 'top')

    expect(positions.get('top')).toEqual({ x: 100, y: 300 })
    expect(positions.get('a')?.x).toBe(100 + 190 + 72)
    expect(positions.get('a1')?.x).toBe(100 + 190 + 72 + 160 + 72)
  })

  it('stacks siblings without overlap and centres parents on their children', () => {
    const positions = layoutTree(nodes, 'top')
    const a1 = positions.get('a1')
    const a2 = positions.get('a2')
    const a = positions.get('a')
    const b = positions.get('b')

    expect((a2?.y ?? 0) - (a1?.y ?? 0)).toBe(48 + 16)
    expect(a?.y).toBe(((a1?.y ?? 0) + (a2?.y ?? 0)) / 2)
    expect((b?.y ?? 0) >= (a2?.y ?? 0) + 48).toBe(true)
  })

  it('mirrors a left branch on the other side of the root', () => {
    const tree = [root, node('l', 'top', 0, 'left'), node('l1', 'l', 0)]
    const positions = layoutTree(tree, 'top')

    expect(positions.get('l')?.x).toBe(100 - 72 - 160)
    expect(positions.get('l1')?.x).toBe(100 - 72 - 160 - 72 - 160)
    expect(sideOf(lookupOf(tree), 'l1')).toBe('left')
  })

  it('lays a bottom branch out as a row with children stacked underneath', () => {
    const tree = [
      root,
      { ...node('p', 'top', 0, 'bottom'), x: 1 },
      { ...node('q', 'top', 0, 'bottom'), x: 2 },
      node('p1', 'p', 1),
      node('p2', 'p', 2),
    ]
    const positions = layoutTree(tree, 'top')
    const p = positions.get('p')
    const q = positions.get('q')
    const p1 = positions.get('p1')
    const p2 = positions.get('p2')

    expect(p?.y).toBe(q?.y)
    expect((p?.y ?? 0) > 300 + 60).toBe(true)
    expect((q?.x ?? 0) > (p?.x ?? 0) + 160).toBe(true)
    expect((p1?.x ?? 0) > (p?.x ?? 0)).toBe(true)
    expect((p1?.y ?? 0) >= (p?.y ?? 0) + 48).toBe(true)
    expect((p2?.y ?? 0) >= (p1?.y ?? 0) + 48).toBe(true)
    expect(flowOf(lookupOf(tree), 'p')).toBe('down')
    expect(flowOf(lookupOf(tree), 'p1')).toBe('stackDown')
  })

  it('never overlaps nodes when every side is used', () => {
    const tree = [
      root,
      node('r1', 'top', 1),
      node('r2', 'top', 2),
      node('r3', 'top', 3),
      node('l1', 'top', 1, 'left'),
      { ...node('b1', 'top', 0, 'bottom'), x: 1 },
      { ...node('b2', 'top', 0, 'bottom'), x: 2 },
      { ...node('t1', 'top', 0, 'top'), x: 1 },
      node('b1a', 'b1', 1),
      node('t1a', 't1', 1),
      node('r1a', 'r1', 1),
      node('r1b', 'r1', 2),
    ]
    const positions = layoutTree(tree, 'top')
    const boxes = tree.map((item) => ({ ...item, ...positions.get(item.id) }))

    boxes.forEach((first, index) => {
      boxes.slice(index + 1).forEach((second) => {
        expect(overlaps(first, second), `${first.id} and ${second.id}`).toBe(false)
      })
    })

    expect((positions.get('t1a')?.y ?? 0) < (positions.get('t1')?.y ?? 0)).toBe(true)
  })

  it('skips the children of a collapsed branch', () => {
    const tree = [
      root,
      { ...node('a', 'top', 10), collapsed: true },
      node('a1', 'a', 1),
      node('b', 'top', 20),
    ]
    const positions = layoutTree(tree, 'top')

    expect(positions.has('a1')).toBe(false)
    expect((positions.get('b')?.y ?? 0) - (positions.get('a')?.y ?? 0)).toBe(48 + 16)
    expect([...hiddenBranchIds(tree)]).toEqual(['a1'])
  })

  it('turns a layout into branch sides and back', () => {
    expect(layoutSides(3, 'both')).toEqual(['right', 'right', 'left'])
    expect(layoutSides(2, 'down')).toEqual(['bottom', 'bottom'])
    expect(layoutOf(['right', 'left', 'right'])).toBe('both')
    expect(layoutOf(['bottom', 'bottom'])).toBe('down')
    expect(layoutOf(['right', 'top'])).toBeUndefined()
    expect(layoutOf([])).toBe('right')
  })

  it('picks the side for the next branch', () => {
    expect(nextSideFor([])).toBe('right')
    expect(nextSideFor(['left', 'left'])).toBe('left')
    expect(nextSideFor(['right', 'right', 'left'])).toBe('left')
    expect(nextSideFor(['right', 'left'])).toBe('right')
  })

  it('offers a button on every side of the root and two on a branch', () => {
    expect(controlsFor(true, undefined).map((control) => control.side)).toEqual([
      'right',
      'left',
      'top',
      'bottom',
    ])
    expect(controlsFor(false, 'left')).toEqual([
      { spot: 'left', kind: 'child' },
      { spot: 'bottom', kind: 'sibling' },
    ])
    expect(controlsFor(false, 'down')).toEqual([
      { spot: 'bottom', kind: 'child' },
      { spot: 'right', kind: 'sibling' },
    ])
  })
})
