import type { Rect } from './geometry'

export type CropRect = [number, number, number, number]

export type CropHandle = 'move' | 'nw' | 'ne' | 'sw' | 'se'

export const fullCrop: CropRect = [0, 0, 1, 1]

const minimumSide = 0.05

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))

export const readCrop = (crop: number[] | undefined): CropRect => {
  const [x = 0, y = 0, w = 1, h = 1] = crop ?? []

  return [x, y, w, h]
}

export const isFullCrop = (crop: CropRect) =>
  crop[0] === 0 && crop[1] === 0 && crop[2] === 1 && crop[3] === 1

export const adjustCrop = (
  start: CropRect,
  handle: CropHandle,
  dx: number,
  dy: number,
): CropRect => {
  const [x, y, w, h] = start

  if (handle === 'move') {
    return [clamp(x + dx, 0, 1 - w), clamp(y + dy, 0, 1 - h), w, h]
  }

  const right = x + w
  const bottom = y + h
  const left = handle.endsWith('w') ? clamp(x + dx, 0, right - minimumSide) : x
  const top = handle.startsWith('n') ? clamp(y + dy, 0, bottom - minimumSide) : y
  const nextRight = handle.endsWith('e') ? clamp(right + dx, left + minimumSide, 1) : right
  const nextBottom = handle.startsWith('s') ? clamp(bottom + dy, top + minimumSide, 1) : bottom

  return [left, top, nextRight - left, nextBottom - top]
}

export const applyCropToBox = (box: Rect, previous: CropRect, next: CropRect): Rect => {
  const scaleX = box.w / previous[2]
  const scaleY = box.h / previous[3]

  return {
    x: box.x + (next[0] - previous[0]) * scaleX,
    y: box.y + (next[1] - previous[1]) * scaleY,
    w: next[2] * scaleX,
    h: next[3] * scaleY,
  }
}

export const fitInside = (width: number, height: number, maxWidth: number, maxHeight: number) => {
  const scale = Math.min(maxWidth / width, maxHeight / height, 1)

  return { width: Math.round(width * scale), height: Math.round(height * scale) }
}
