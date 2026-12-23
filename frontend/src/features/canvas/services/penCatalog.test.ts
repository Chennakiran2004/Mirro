import { describe, expect, it } from 'vitest'

import { appendPoint, buildStroke, toLinePoints } from './penCatalog'

describe('penCatalog', () => {
  it('skips points that are closer than the minimum distance', () => {
    const points = appendPoint([10, 10], { x: 10.5, y: 10 }, 2)

    expect(points).toEqual([10, 10])
    expect(appendPoint(points, { x: 14, y: 10 }, 2)).toEqual([10, 10, 14, 10])
  })

  it('stores a stroke as a box with points between 0 and 1', () => {
    const stroke = buildStroke([100, 200, 150, 250, 200, 200])

    expect(stroke).toMatchObject({ x: 100, y: 200, w: 100, h: 50 })
    expect(stroke?.points).toEqual([0, 0, 0.5, 1, 1, 0])
  })

  it('scales stored points back to the size of the box', () => {
    expect(toLinePoints([0, 0, 0.5, 1, 1, 0], 200, 100)).toEqual([0, 0, 100, 100, 200, 0])
  })

  it('keeps a single click as a dot', () => {
    const stroke = buildStroke([40, 40])

    expect(stroke?.w).toBe(1)
    expect(stroke?.points).toHaveLength(4)
  })
})
