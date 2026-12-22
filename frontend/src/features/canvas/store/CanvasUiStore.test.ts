import { describe, expect, it } from 'vitest'

import { zoomLimits } from '../services/toolCatalog'

import { CanvasUiStore } from './CanvasUiStore'

describe('CanvasUiStore', () => {
  it('starts on the select tool at 100 percent', () => {
    const store = new CanvasUiStore()

    expect(store.activeTool).toBe('select')
    expect(store.zoomPercent).toBe(100)
  })

  it('keeps zoom inside its limits', () => {
    const store = new CanvasUiStore()

    for (let step = 0; step < 100; step += 1) {
      store.zoomOut()
    }

    expect(store.zoom).toBe(zoomLimits.min)
    expect(store.canZoomOut).toBe(false)

    for (let step = 0; step < 100; step += 1) {
      store.zoomIn()
    }

    expect(store.zoom).toBe(zoomLimits.max)
    expect(store.canZoomIn).toBe(false)
  })

  it('keeps the world point under the anchor fixed while zooming', () => {
    const store = new CanvasUiStore()
    const anchor = { x: 400, y: 300 }

    store.panBy(50, -20)

    const before = {
      x: (anchor.x - store.panX) / store.zoom,
      y: (anchor.y - store.panY) / store.zoom,
    }

    store.zoomAt(anchor, 2)

    const after = {
      x: (anchor.x - store.panX) / store.zoom,
      y: (anchor.y - store.panY) / store.zoom,
    }

    expect(after.x).toBeCloseTo(before.x)
    expect(after.y).toBeCloseTo(before.y)
  })

  it('toggles selection and drops ids that no longer exist', () => {
    const store = new CanvasUiStore()

    store.select(['a', 'b'])
    store.toggleSelected('c')
    store.toggleSelected('a')

    expect(store.selectedIds).toEqual(['b', 'c'])

    store.dropMissing(new Set(['c']))

    expect(store.selectedIds).toEqual(['c'])
  })
})
