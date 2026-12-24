import { describe, expect, it } from 'vitest'

import { connectorHintFor } from './connectorHint'
import { draftConnectorPoints, rectHolds } from './geometry'

const box = { x: 0, y: 0, w: 100, h: 60 }

describe('connector drag', () => {
  it('starts the preview on the edge of the source and ends at the pointer', () => {
    expect(draftConnectorPoints(box, { x: 300, y: 30 })).toEqual([100, 30, 300, 30])
  })

  it('snaps the preview to the edge of the target under the pointer', () => {
    const target = { x: 300, y: 0, w: 100, h: 60 }

    expect(draftConnectorPoints(box, { x: 360, y: 50 }, target)).toEqual([100, 30, 300, 30])
  })

  it('knows when the pointer is still inside the source', () => {
    expect(rectHolds(box, { x: 50, y: 30 })).toBe(true)
    expect(rectHolds(box, { x: 150, y: 30 })).toBe(false)
  })

  it('describes each step of connecting', () => {
    expect(connectorHintFor({ hasSource: false, isDragging: false, hasTarget: false })).toContain(
      'Click an element',
    )
    expect(connectorHintFor({ hasSource: true, isDragging: false, hasTarget: false })).toContain(
      'Click another element',
    )
    expect(connectorHintFor({ hasSource: true, isDragging: true, hasTarget: false })).toContain(
      'Drag to another element',
    )
    expect(connectorHintFor({ hasSource: true, isDragging: true, hasTarget: true })).toBe(
      'Let go to connect',
    )
  })
})
