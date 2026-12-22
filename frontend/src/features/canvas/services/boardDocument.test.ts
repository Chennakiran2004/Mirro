import { describe, expect, it } from 'vitest'
import * as Y from 'yjs'

import {
  createBoardObjects,
  getObjectsMap,
  patchBoardObjects,
  readObject,
  removeBoardObjects,
} from './boardDocument'

const sync = (from: Y.Doc, to: Y.Doc) => {
  Y.applyUpdate(to, Y.encodeStateAsUpdate(from, Y.encodeStateVector(to)))
}

describe('boardDocument', () => {
  it('creates objects with defaults for their type', () => {
    const doc = new Y.Doc()
    const [id = ''] = createBoardObjects(doc, [{ type: 'sticky', x: 10, y: 20 }], 'user-1')
    const entry = getObjectsMap(doc).get(id)

    expect(entry).toBeDefined()

    const object = readObject(entry as Y.Map<unknown>)

    expect(object).toMatchObject({
      type: 'sticky',
      x: 10,
      y: 20,
      w: 160,
      h: 120,
      createdBy: 'user-1',
    })
  })

  it('removes connectors attached to a removed object', () => {
    const doc = new Y.Doc()
    const [a = '', b = ''] = createBoardObjects(
      doc,
      [
        { type: 'rect', x: 0, y: 0 },
        { type: 'rect', x: 300, y: 0 },
      ],
      'user-1',
    )

    createBoardObjects(
      doc,
      [
        {
          type: 'connector',
          x: 0,
          y: 0,
          from: { objectId: a, anchor: 'center' },
          to: { objectId: b, anchor: 'center' },
        },
      ],
      'user-1',
    )

    removeBoardObjects(doc, [a])

    expect([...getObjectsMap(doc).keys()]).toEqual([b])
  })

  it('merges edits to different fields of one object from two clients', () => {
    const first = new Y.Doc()
    const second = new Y.Doc()
    const [id = ''] = createBoardObjects(first, [{ type: 'sticky', x: 0, y: 0 }], 'user-1')

    sync(first, second)

    patchBoardObjects(first, [{ id, changes: { x: 250 } }], 'user-1')
    patchBoardObjects(second, [{ id, changes: { text: 'Reduce signup steps' } }], 'user-2')

    sync(first, second)
    sync(second, first)

    const merged = readObject(getObjectsMap(first).get(id) as Y.Map<unknown>)
    const mirrored = readObject(getObjectsMap(second).get(id) as Y.Map<unknown>)

    expect(merged.x).toBe(250)
    expect(merged.text).toBe('Reduce signup steps')
    expect(mirrored).toEqual(merged)
  })
})
