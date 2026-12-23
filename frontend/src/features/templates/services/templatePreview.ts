import { theme } from '@/shared/theme'
import type { TemplateObject } from '@/shared/types/templateObject'

export type PreviewShape = {
  x: number
  y: number
  w: number
  h: number
  fill: string
  radius: number
  isDashed: boolean
}

export type PreviewLine = {
  x1: number
  y1: number
  x2: number
  y2: number
}

export type TemplatePreviewModel = {
  width: number
  height: number
  shapes: PreviewShape[]
  lines: PreviewLine[]
}

const fallbackSize = 80

const sizeOf = (object: TemplateObject) => ({
  w: object.w ?? fallbackSize,
  h: object.h ?? fallbackSize,
})

const fillOf = (object: TemplateObject) => {
  if (object.type === 'frame' || (object.type === 'wire' && object.wire !== 'button')) {
    return 'none'
  }

  if (object.type === 'text') {
    return '#BDBDBD'
  }

  if (object.type === 'wire') {
    return theme.colors.ink
  }

  return object.style?.fill ?? (object.type === 'sticky' ? theme.colors.sticky.yellow : '#FFFFFF')
}

const radiusOf = (object: TemplateObject) => {
  const { h } = sizeOf(object)

  if (object.shape === 'pill' || object.shape === 'ellipse') {
    return h / 2
  }

  return object.wire === 'phone' ? 24 : 4
}

export const buildPreview = (objects: TemplateObject[]): TemplatePreviewModel => {
  const solid = objects.filter((object) => object.type !== 'connector')

  if (solid.length === 0) {
    return { width: 1, height: 1, shapes: [], lines: [] }
  }

  const left = Math.min(...solid.map((object) => object.x))
  const top = Math.min(...solid.map((object) => object.y))
  const right = Math.max(...solid.map((object) => object.x + sizeOf(object).w))
  const bottom = Math.max(...solid.map((object) => object.y + sizeOf(object).h))

  const centers = new Map(
    solid.flatMap((object) => {
      const { w, h } = sizeOf(object)

      return object.key
        ? [[object.key, { x: object.x - left + w / 2, y: object.y - top + h / 2 }] as const]
        : []
    }),
  )

  const lines = objects.flatMap((object): PreviewLine[] => {
    const from = object.from ? centers.get(object.from.key) : undefined
    const to = object.to ? centers.get(object.to.key) : undefined

    return from && to ? [{ x1: from.x, y1: from.y, x2: to.x, y2: to.y }] : []
  })

  const shapes = solid.map((object) => ({
    x: object.x - left,
    y: object.y - top,
    ...sizeOf(object),
    fill: fillOf(object),
    radius: radiusOf(object),
    isDashed: object.type === 'frame',
  }))

  return { width: right - left, height: bottom - top, shapes, lines }
}
