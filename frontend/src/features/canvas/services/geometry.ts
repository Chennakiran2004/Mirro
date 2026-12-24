import type { BoardObject } from '@/shared/types/boardObject'

export type Point = {
  x: number
  y: number
}

export type Rect = {
  x: number
  y: number
  w: number
  h: number
}

export type Viewport = {
  zoom: number
  panX: number
  panY: number
}

export const screenToWorld = (point: Point, viewport: Viewport): Point => ({
  x: (point.x - viewport.panX) / viewport.zoom,
  y: (point.y - viewport.panY) / viewport.zoom,
})

export const worldToScreen = (point: Point, viewport: Viewport): Point => ({
  x: point.x * viewport.zoom + viewport.panX,
  y: point.y * viewport.zoom + viewport.panY,
})

export const normalizeRect = (start: Point, end: Point): Rect => ({
  x: Math.min(start.x, end.x),
  y: Math.min(start.y, end.y),
  w: Math.abs(end.x - start.x),
  h: Math.abs(end.y - start.y),
})

export const rectsIntersect = (a: Rect, b: Rect) =>
  a.x <= b.x + b.w && a.x + a.w >= b.x && a.y <= b.y + b.h && a.y + a.h >= b.y

export const rectContains = (outer: Rect, inner: Rect) =>
  inner.x >= outer.x &&
  inner.y >= outer.y &&
  inner.x + inner.w <= outer.x + outer.w &&
  inner.y + inner.h <= outer.y + outer.h

export const centerOf = (rect: Rect): Point => ({
  x: rect.x + rect.w / 2,
  y: rect.y + rect.h / 2,
})

const edgePointToward = (rect: Rect, target: Point): Point => {
  const center = centerOf(rect)
  const dx = target.x - center.x
  const dy = target.y - center.y

  if (dx === 0 && dy === 0) {
    return center
  }

  const halfW = rect.w / 2
  const halfH = rect.h / 2
  const scaleX = dx === 0 ? Number.POSITIVE_INFINITY : halfW / Math.abs(dx)
  const scaleY = dy === 0 ? Number.POSITIVE_INFINITY : halfH / Math.abs(dy)
  const scale = Math.min(scaleX, scaleY)

  return {
    x: center.x + dx * scale,
    y: center.y + dy * scale,
  }
}

export const draftConnectorPoints = (source: Rect, pointer: Point, target?: Rect): number[] => {
  const start = edgePointToward(source, target ? centerOf(target) : pointer)
  const end = target ? edgePointToward(target, centerOf(source)) : pointer

  return [start.x, start.y, end.x, end.y]
}

export const rectHolds = (rect: Rect, point: Point) =>
  point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h

export const connectorPoints = (source: BoardObject, target: BoardObject): number[] => {
  const start = edgePointToward(source, centerOf(target))
  const end = edgePointToward(target, centerOf(source))

  return [start.x, start.y, end.x, end.y]
}
