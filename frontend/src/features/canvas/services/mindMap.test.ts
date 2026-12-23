import { describe, expect, it } from 'vitest'

import { descendantsOf, findRoot, layoutTree } from './mindMap'

const node = (id: string, parentId: string, y = 0) => ({ id, parentId, x: 0, y, w: 160, h: 48 })

const nodes = [
  { ...node('top', 'root'), x: 100, y: 300, w: 190, h: 60 },
  node('a', 'top', 10),
  node('b', 'top', 20),
  node('a1', 'a', 1),
  node('a2', 'a', 2),
]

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
})
