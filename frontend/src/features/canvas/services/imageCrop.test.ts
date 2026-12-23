import { describe, expect, it } from 'vitest'

import { adjustCrop, applyCropToBox, fitInside, fullCrop, isFullCrop, readCrop } from './imageCrop'

describe('imageCrop', () => {
  it('reads a missing crop as the whole image', () => {
    expect(readCrop(undefined)).toEqual(fullCrop)
    expect(isFullCrop(readCrop([0, 0, 1, 1]))).toBe(true)
    expect(isFullCrop(readCrop([0.1, 0, 0.9, 1]))).toBe(false)
  })

  it('moves a corner and keeps the opposite corner fixed', () => {
    const next = adjustCrop(fullCrop, 'nw', 0.25, 0.5)

    expect(next).toEqual([0.25, 0.5, 0.75, 0.5])
    expect(adjustCrop(next, 'se', -0.25, 0)).toEqual([0.25, 0.5, 0.5, 0.5])
  })

  it('never leaves the image or collapses', () => {
    expect(adjustCrop(fullCrop, 'se', 5, 5)).toEqual(fullCrop)
    expect(adjustCrop(fullCrop, 'nw', 5, 5)[2]).toBeCloseTo(0.05)
    expect(adjustCrop([0.5, 0.5, 0.5, 0.5], 'move', 1, -1)).toEqual([0.5, 0, 0.5, 0.5])
  })

  it('keeps the visible part in place on the board and supports re-cropping', () => {
    const box = { x: 100, y: 100, w: 400, h: 200 }
    const cropped = applyCropToBox(box, fullCrop, [0.25, 0.5, 0.5, 0.5])

    expect(cropped).toEqual({ x: 200, y: 200, w: 200, h: 100 })
    expect(applyCropToBox(cropped, [0.25, 0.5, 0.5, 0.5], fullCrop)).toEqual(box)
  })

  it('fits the preview without enlarging', () => {
    expect(fitInside(1200, 600, 600, 360)).toEqual({ width: 600, height: 300 })
    expect(fitInside(200, 100, 600, 360)).toEqual({ width: 200, height: 100 })
  })
})
