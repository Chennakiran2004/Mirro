import type { BoardObject } from '@/shared/types/boardObject'
import type { TemplateObject } from '@/shared/types/templateObject'

import type { NewObjectInput } from './boardDocument'
import type { Point, Rect } from './geometry'
import { isMindNode, isMindRoot, mindRootMarker } from './mindMap'

const freeSpaceGap = 160

const fallbackSize = 160

type Sized = Pick<BoardObject, 'type' | 'x' | 'y' | 'w' | 'h'>

const boundsOf = (
  objects: Array<Pick<TemplateObject, 'type' | 'x' | 'y' | 'w' | 'h'>>,
): Rect | null => {
  const solid = objects.filter((object) => object.type !== 'connector')

  if (solid.length === 0) {
    return null
  }

  const left = Math.min(...solid.map((object) => object.x))
  const top = Math.min(...solid.map((object) => object.y))
  const right = Math.max(...solid.map((object) => object.x + (object.w ?? fallbackSize)))
  const bottom = Math.max(...solid.map((object) => object.y + (object.h ?? fallbackSize)))

  return { x: left, y: top, w: right - left, h: bottom - top }
}

export const templateSize = (objects: TemplateObject[]) => {
  const bounds = boundsOf(objects)

  return { w: bounds?.w ?? 0, h: bounds?.h ?? 0 }
}

export const findFreeOrigin = (existing: Sized[], fallback: Point): Point => {
  const bounds = boundsOf(existing)

  if (!bounds) {
    return fallback
  }

  return { x: bounds.x + bounds.w + freeSpaceGap, y: bounds.y }
}

export const instantiateTemplate = (objects: TemplateObject[], origin: Point): NewObjectInput[] => {
  const bounds = boundsOf(objects)
  const offset = { x: origin.x - (bounds?.x ?? 0), y: origin.y - (bounds?.y ?? 0) }
  const ids = new Map(
    objects.flatMap((object) => (object.key ? [[object.key, crypto.randomUUID()] as const] : [])),
  )

  const resolveParent = (object: TemplateObject) => {
    if (object.isMindRoot) {
      return mindRootMarker
    }

    return object.parentKey ? ids.get(object.parentKey) : undefined
  }

  const solids = objects
    .filter((object) => object.type !== 'connector')
    .map<NewObjectInput>((object) => ({
      id: object.key ? ids.get(object.key) : undefined,
      type: object.type,
      shape: object.shape,
      icon: object.icon,
      wire: object.wire,
      src: object.src,
      points: object.points,
      crop: object.crop,
      parentId: resolveParent(object),
      mindSide: object.mindSide,
      x: object.x + offset.x,
      y: object.y + offset.y,
      w: object.w,
      h: object.h,
      text: object.text,
      style: object.style,
    }))

  const connectors = objects.flatMap((object): NewObjectInput[] => {
    const fromId = object.from ? ids.get(object.from.key) : undefined
    const toId = object.to ? ids.get(object.to.key) : undefined

    if (object.type !== 'connector' || !object.from || !object.to || !fromId || !toId) {
      return []
    }

    return [
      {
        type: 'connector',
        x: 0,
        y: 0,
        text: object.text,
        style: object.style,
        routing: object.routing,
        arrows: object.arrows,
        from: { objectId: fromId, anchor: object.from.anchor },
        to: { objectId: toId, anchor: object.to.anchor },
      },
    ]
  })

  return [...solids, ...connectors]
}

export const captureTemplate = (objects: BoardObject[]): TemplateObject[] => {
  const bounds = boundsOf(objects)
  const keys = new Set(objects.map((object) => object.id))

  if (!bounds) {
    return []
  }

  return objects.flatMap((object): TemplateObject[] => {
    if (object.type === 'connector') {
      const { from, to } = object

      if (!from || !to || !keys.has(from.objectId) || !keys.has(to.objectId)) {
        return []
      }

      return [
        {
          type: 'connector',
          x: 0,
          y: 0,
          text: object.text,
          style: object.style,
          routing: object.routing,
          arrows: object.arrows,
          from: { key: from.objectId, anchor: from.anchor },
          to: { key: to.objectId, anchor: to.anchor },
        },
      ]
    }

    const hasParent = isMindNode(object) && !isMindRoot(object) && keys.has(object.parentId ?? '')
    const isRoot = isMindRoot(object) || (isMindNode(object) && !hasParent)

    return [
      {
        key: object.id,
        parentKey: hasParent ? object.parentId : undefined,
        isMindRoot: isRoot || undefined,
        type: object.type,
        shape: object.shape,
        icon: object.icon,
        wire: object.wire,
        src: object.src,
        points: object.points,
        crop: object.crop,
        mindSide: object.mindSide,
        x: Math.round(object.x - bounds.x),
        y: Math.round(object.y - bounds.y),
        w: object.w,
        h: object.h,
        text: object.text,
        style: object.style,
      },
    ]
  })
}
