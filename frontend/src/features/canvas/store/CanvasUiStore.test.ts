import { describe, expect, it } from 'vitest'

import { zoomLimits } from '../services/toolCatalog'

import { CanvasUiStore } from './CanvasUiStore'

describe('CanvasUiStore', () => {
  it('starts on the select tool at 100 percent', () => {
    const store = new CanvasUiStore()

    expect(store.activeTool).toBe('select')
    expect(store.zoomPercent).toBe(100)
  })

  it('changes the active tool', () => {
    const store = new CanvasUiStore()

    store.setActiveTool('sticky')

    expect(store.activeTool).toBe('sticky')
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
})
