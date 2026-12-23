import { describe, expect, it } from 'vitest'

import type { BoardObject } from '@/shared/types/boardObject'
import type { TemplateObject } from '@/shared/types/templateObject'

import { mindRootMarker } from './mindMap'
import {
  captureTemplate,
  findFreeOrigin,
  instantiateTemplate,
  templateSize,
} from './templateInstance'

const template: TemplateObject[] = [
  { key: 'a', isMindRoot: true, type: 'shape', shape: 'pill', x: 0, y: 0, w: 100, h: 40 },
  { key: 'b', parentKey: 'a', type: 'shape', shape: 'pill', x: 200, y: 60, w: 100, h: 40 },
  {
    type: 'connector',
    x: 0,
    y: 0,
    from: { key: 'a', anchor: 'center' },
    to: { key: 'b', anchor: 'center' },
  },
  {
    type: 'connector',
    x: 0,
    y: 0,
    from: { key: 'a', anchor: 'center' },
    to: { key: 'missing', anchor: 'center' },
  },
]

const boardObject = (overrides: Partial<BoardObject>): BoardObject => ({
  id: 'x',
  type: 'sticky',
  x: 0,
  y: 0,
  w: 100,
  h: 100,
  text: '',
  style: {},
  z: 'a',
  createdBy: 'u',
  createdAt: 0,
  updatedBy: 'u',
  updatedAt: 0,
  ...overrides,
})

describe('templateInstance', () => {
  it('measures a template', () => {
    expect(templateSize(template)).toEqual({ w: 300, h: 100 })
  })

  it('moves objects to the origin and links them with fresh ids', () => {
    const [root, child, connector, ...rest] = instantiateTemplate(template, { x: 1000, y: 500 })

    expect(rest).toHaveLength(0)
    expect(root).toMatchObject({ x: 1000, y: 500, parentId: mindRootMarker })
    expect(child).toMatchObject({ x: 1200, y: 560, parentId: root?.id })
    expect(root?.id).not.toBe('a')
    expect(connector?.from?.objectId).toBe(root?.id)
    expect(connector?.to?.objectId).toBe(child?.id)
  })

  it('uses the fallback on an empty board and free space otherwise', () => {
    expect(findFreeOrigin([], { x: 5, y: 6 })).toEqual({ x: 5, y: 6 })

    const origin = findFreeOrigin(
      [boardObject({ x: 100, y: 50, w: 300 }), boardObject({ x: -200, y: 20 })],
      { x: 5, y: 6 },
    )

    expect(origin.x).toBeGreaterThan(400)
    expect(origin.y).toBe(20)
  })

  it('captures board objects and restores the same layout', () => {
    const captured = captureTemplate([
      boardObject({ id: 'n1', x: 300, y: 400, text: 'One' }),
      boardObject({ id: 'n2', x: 500, y: 450, text: 'Two', parentId: 'gone' }),
      boardObject({
        id: 'c1',
        type: 'connector',
        from: { objectId: 'n1', anchor: 'right' },
        to: { objectId: 'n2', anchor: 'left' },
      }),
      boardObject({
        id: 'c2',
        type: 'connector',
        from: { objectId: 'n1', anchor: 'right' },
        to: { objectId: 'elsewhere', anchor: 'left' },
      }),
    ])

    expect(captured).toHaveLength(3)
    expect(captured[0]).toMatchObject({ key: 'n1', x: 0, y: 0 })
    expect(captured[1]).toMatchObject({ key: 'n2', x: 200, y: 50, isMindRoot: true })

    const restored = instantiateTemplate(captured, { x: 0, y: 0 })

    expect(restored[2]?.from).toEqual({ objectId: restored[0]?.id, anchor: 'right' })
  })
})
