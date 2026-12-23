import { randomUUID } from 'node:crypto'

import * as Y from 'yjs'

import type {
  BoardObject,
  CreateBoardObjectInput,
  ObjectStyle,
  ObjectType,
  UpdateBoardObjectInput,
} from '../shared/schemas/boardObject'
import { createZKey, frameZKey } from '../shared/schemas/zOrder'

type ObjectsMap = Y.Map<Y.Map<unknown>>

const defaultStyles: Record<ObjectType, ObjectStyle> = {
  sticky: { fill: '#FFD60A', stroke: '#111111', fontSize: 16 },
  rect: { fill: '#FFFFFF', stroke: '#111111', fontSize: 16 },
  ellipse: { fill: '#FFFFFF', stroke: '#111111', fontSize: 16 },
  shape: { fill: '#FFFFFF', stroke: '#111111', fontSize: 16 },
  icon: { stroke: '#111111' },
  text: { fill: '#111111', fontSize: 20 },
  frame: { stroke: '#111111', fontSize: 14 },
  connector: { stroke: '#111111' },
  image: {},
  stroke: { stroke: '#111111', strokeWidth: 4 },
  wire: { stroke: '#111111', fontSize: 14 },
}

export const getObjectsMap = (doc: Y.Doc): ObjectsMap => doc.getMap('objects') as ObjectsMap

const readEntry = (entry: Y.Map<unknown>) => entry.toJSON() as BoardObject

const writeFields = (entry: Y.Map<unknown>, fields: Record<string, unknown>) => {
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined) {
      entry.set(key, value)
    }
  })
}

const isAttachedTo = (object: BoardObject, removedId: string) =>
  object.from?.objectId === removedId || object.to?.objectId === removedId

export const listObjects = (doc: Y.Doc): BoardObject[] => {
  const objects: BoardObject[] = []

  getObjectsMap(doc).forEach((entry) => {
    objects.push(readEntry(entry))
  })

  return objects.sort((a, b) => (a.z < b.z ? -1 : 1))
}

export const createObject = (
  doc: Y.Doc,
  input: CreateBoardObjectInput,
  userId: string,
): BoardObject => {
  const now = Date.now()

  const object: BoardObject = {
    ...input,
    style: { ...defaultStyles[input.type], ...input.style },
    id: randomUUID(),
    z: input.type === 'frame' ? frameZKey() : createZKey(),
    createdBy: userId,
    createdAt: now,
    updatedBy: userId,
    updatedAt: now,
  }

  const entry = new Y.Map<unknown>()

  writeFields(entry, object)
  getObjectsMap(doc).set(object.id, entry)

  return object
}

export const updateObject = (
  doc: Y.Doc,
  objectId: string,
  changes: UpdateBoardObjectInput,
  userId: string,
): BoardObject | null => {
  const entry = getObjectsMap(doc).get(objectId)

  if (!entry) {
    return null
  }

  writeFields(entry, { ...changes, updatedBy: userId, updatedAt: Date.now() })

  return readEntry(entry)
}

export const deleteObject = (doc: Y.Doc, objectId: string) => {
  const objects = getObjectsMap(doc)

  if (!objects.has(objectId)) {
    return false
  }

  const connectorIds = listObjects(doc)
    .filter((object) => isAttachedTo(object, objectId))
    .map((object) => object.id)

  const allIds = [objectId, ...connectorIds]

  allIds.forEach((id) => {
    objects.delete(id)
  })

  return true
}

export const replaceObjects = (doc: Y.Doc, target: BoardObject[]) => {
  const objects = getObjectsMap(doc)
  const targetById = new Map(target.map((object) => [object.id, object]))

  const staleIds = [...objects.keys()].filter((id) => !targetById.has(id))

  staleIds.forEach((id) => {
    objects.delete(id)
  })

  targetById.forEach((object, id) => {
    const existing = objects.get(id)

    if (!existing) {
      const entry = new Y.Map<unknown>()

      writeFields(entry, object)
      objects.set(id, entry)

      return
    }

    const current = existing.toJSON() as Record<string, unknown>
    const wanted = object as unknown as Record<string, unknown>

    Object.keys(current)
      .filter((key) => wanted[key] === undefined)
      .forEach((key) => existing.delete(key))

    Object.entries(wanted).forEach(([key, value]) => {
      if (value !== undefined && JSON.stringify(current[key]) !== JSON.stringify(value)) {
        existing.set(key, value)
      }
    })
  })
}
