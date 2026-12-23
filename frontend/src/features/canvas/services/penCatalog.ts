import { theme } from '@/shared/theme'

import type { Point } from './geometry'
import type { Swatch } from './stylePalette'

export type PenMode = 'pen' | 'highlighter' | 'eraser'

export type StrokeShape = {
  x: number
  y: number
  w: number
  h: number
  points: number[]
}

export type DraftStroke = {
  points: number[]
  color: string
  width: number
  opacity: number
}

export const penColors: Swatch[] = [
  { label: 'Black', value: theme.colors.ink },
  { label: 'Orange', value: theme.colors.accent },
  { label: 'Blue', value: '#2456C9' },
  { label: 'Green', value: '#1E7B46' },
  { label: 'Red', value: '#C2261D' },
]

export const penWidths = [
  { label: 'Thin', value: 2 },
  { label: 'Medium', value: 4 },
  { label: 'Thick', value: 8 },
]

export const penModes: Array<{ value: PenMode; label: string }> = [
  { value: 'pen', label: 'Pen' },
  { value: 'highlighter', label: 'Highlighter' },
  { value: 'eraser', label: 'Eraser' },
]

export const defaultPenColor = theme.colors.ink

export const defaultPenWidth = 4

export const highlighterWidthFactor = 4

export const highlighterOpacity = 0.4

export const strokeTension = 0.4

const maxStrokeValues = 4000

const minStrokeSide = 1

const precision = 10000

const round = (value: number) => Math.round(value * precision) / precision

const thin = (points: number[]): number[] => {
  if (points.length <= maxStrokeValues) {
    return points
  }

  const kept: number[] = []

  for (let index = 0; index < points.length; index += 4) {
    kept.push(points[index] ?? 0, points[index + 1] ?? 0)
  }

  return thin(kept)
}

export const appendPoint = (points: number[], point: Point, minDistance: number) => {
  const lastX = points[points.length - 2]
  const lastY = points[points.length - 1]

  if (lastX !== undefined && lastY !== undefined) {
    const distance = Math.hypot(point.x - lastX, point.y - lastY)

    if (distance < minDistance) {
      return points
    }
  }

  return [...points, point.x, point.y]
}

export const buildStroke = (worldPoints: number[]): StrokeShape | null => {
  if (worldPoints.length < 2) {
    return null
  }

  const points = thin(worldPoints.length === 2 ? [...worldPoints, ...worldPoints] : worldPoints)
  const xs = points.filter((_, index) => index % 2 === 0)
  const ys = points.filter((_, index) => index % 2 === 1)
  const x = Math.min(...xs)
  const y = Math.min(...ys)
  const w = Math.max(minStrokeSide, Math.max(...xs) - x)
  const h = Math.max(minStrokeSide, Math.max(...ys) - y)

  return {
    x,
    y,
    w,
    h,
    points: points.map((value, index) =>
      index % 2 === 0 ? round((value - x) / w) : round((value - y) / h),
    ),
  }
}

export const toLinePoints = (points: number[], w: number, h: number) =>
  points.map((value, index) => (index % 2 === 0 ? value * w : value * h))
