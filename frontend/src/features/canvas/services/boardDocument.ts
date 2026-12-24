import * as Y from 'yjs'

import type {
  BoardObject,
  ConnectorArrows,
  ConnectorEnd,
  ConnectorRouting,
  MindSide,
  ObjectStyle,
  ObjectType,
  ShapeKind,
  WireKind,
} from '@/shared/types/boardObject'

import { defaultIconName } from './iconLibrary'

import { objectDefaults } from './objectDefaults'
import { defaultWireKind, getWire, isContainerObject } from './wireCatalog'
import { createZKey, frameZKey } from './zOrder'

export const localOrigin = 'mirro-local'

export type ObjectsMap = Y.Map<Y.Map<unknown>>

export type NewObjectInput = {
  id?: string
  type: ObjectType
  shape?: ShapeKind
  icon?: string
  routing?: ConnectorRouting
  arrows?: ConnectorArrows
  src?: string
  points?: number[]
  wire?: WireKind
  parentId?: string
  mindSide?: MindSide
  crop?: number[]
  x: number
  y: number
  w?: number
  h?: number
  text?: string
  style?: ObjectStyle
  from?: ConnectorEnd
  to?: ConnectorEnd
}

export type ObjectChanges = Partial<
  Pick<
    BoardObject,
    | 'x'
    | 'y'
    | 'w'
    | 'h'
    | 'text'
    | 'style'
    | 'z'
    | 'routing'
    | 'arrows'
    | 'src'
    | 'crop'
    | 'mindSide'
    | 'collapsed'
  >
>

export type ObjectPatch = {
  id: string
  changes: ObjectChanges
}

export const getObjectsMap = (doc: Y.Doc): ObjectsMap => doc.getMap('objects') as ObjectsMap

export const readObject = (entry: Y.Map<unknown>): BoardObject => entry.toJSON() as BoardObject

const buildObject = (input: NewObjectInput, userId: string): BoardObject => {
  const wire = input.type === 'wire' ? getWire(input.wire ?? defaultWireKind) : undefined
  const defaults = { ...objectDefaults[input.type], ...wire }
  const now = Date.now()

  return {
    id: input.id ?? crypto.randomUUID(),
    type: input.type,
    shape: input.type === 'shape' ? (input.shape ?? 'rectangle') : undefined,
    icon: input.type === 'icon' ? (input.icon ?? defaultIconName) : undefined,
    routing: input.type === 'connector' ? input.routing : undefined,
    arrows: input.type === 'connector' ? input.arrows : undefined,
    src: input.type === 'image' ? input.src : undefined,
    points: input.type === 'stroke' ? input.points : undefined,
    wire: wire?.kind,
    parentId: input.parentId,
    mindSide: input.mindSide,
    crop: input.type === 'image' ? input.crop : undefined,
    x: input.x,
    y: input.y,
    w: input.w ?? defaults.w,
    h: input.h ?? defaults.h,
    text: input.text ?? defaults.text,
    style: { ...objectDefaults[input.type].style, ...input.style },
    z: isContainerObject({ type: input.type, wire: wire?.kind }) ? frameZKey() : createZKey(),
    from: input.from,
    to: input.to,
    createdBy: userId,
    createdAt: now,
    updatedBy: userId,
    updatedAt: now,
  }
}

const toEntry = (object: BoardObject) => {
  const entry = new Y.Map<unknown>()

  Object.entries(object).forEach(([key, value]) => {
    if (value !== undefined) {
      entry.set(key, value)
    }
  })

  return entry
}

export const createBoardObjects = (doc: Y.Doc, inputs: NewObjectInput[], userId: string) => {
  const objects = getObjectsMap(doc)
  const created = inputs.map((input) => buildObject(input, userId))

  doc.transact(() => {
    created.forEach((object) => {
      objects.set(object.id, toEntry(object))
    })
  }, localOrigin)

  return created.map((object) => object.id)
}

export const patchBoardObjects = (doc: Y.Doc, patches: ObjectPatch[], userId: string) => {
  const objects = getObjectsMap(doc)
  const now = Date.now()

  doc.transact(() => {
    patches.forEach((patch) => {
      const entry = objects.get(patch.id)

      if (!entry) {
        return
      }

      Object.entries(patch.changes).forEach(([key, value]) => {
        if (value !== undefined) {
          entry.set(key, value)
        }
      })

      entry.set('updatedBy', userId)
      entry.set('updatedAt', now)
    })
  }, localOrigin)
}

const findAttachedConnectorIds = (objects: ObjectsMap, removedIds: Set<string>) => {
  const attached: string[] = []

  objects.forEach((entry, id) => {
    const from = entry.get('from') as ConnectorEnd | undefined
    const to = entry.get('to') as ConnectorEnd | undefined

    const isAttached =
      (from !== undefined && removedIds.has(from.objectId)) ||
      (to !== undefined && removedIds.has(to.objectId))

    if (isAttached) {
      attached.push(id)
    }
  })

  return attached
}

export const removeBoardObjects = (doc: Y.Doc, ids: string[]) => {
  const objects = getObjectsMap(doc)
  const removedIds = new Set(ids)
  const connectorIds = findAttachedConnectorIds(objects, removedIds)

  const allIds = [...removedIds, ...connectorIds]

  doc.transact(() => {
    allIds.forEach((id) => {
      objects.delete(id)
    })
  }, localOrigin)
}
