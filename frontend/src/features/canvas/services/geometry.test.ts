import { describe, expect, it } from 'vitest'

import {
  normalizeRect,
  rectContains,
  rectsIntersect,
  screenToWorld,
  worldToScreen,
} from './geometry'

describe('geometry', () => {
  it('converts between screen and world coordinates', () => {
    const viewport = { zoom: 2, panX: 100, panY: -40 }
    const world = screenToWorld({ x: 300, y: 160 }, viewport)

    expect(world).toEqual({ x: 100, y: 100 })
    expect(worldToScreen(world, viewport)).toEqual({ x: 300, y: 160 })
  })

  it('normalizes a rectangle dragged in any direction', () => {
    expect(normalizeRect({ x: 50, y: 80 }, { x: 10, y: 20 })).toEqual({
      x: 10,
      y: 20,
      w: 40,
      h: 60,
    })
  })

  it('detects intersection and containment', () => {
    const frame = { x: 0, y: 0, w: 100, h: 100 }

    expect(rectsIntersect(frame, { x: 90, y: 90, w: 50, h: 50 })).toBe(true)
    expect(rectsIntersect(frame, { x: 120, y: 0, w: 10, h: 10 })).toBe(false)
    expect(rectContains(frame, { x: 10, y: 10, w: 20, h: 20 })).toBe(true)
    expect(rectContains(frame, { x: 90, y: 90, w: 50, h: 50 })).toBe(false)
  })
})
