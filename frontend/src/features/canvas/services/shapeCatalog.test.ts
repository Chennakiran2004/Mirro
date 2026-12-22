import { describe, expect, it } from 'vitest'

import { shapeKinds } from '@/shared/types/boardObject'

import { getShape, shapeCatalog } from './shapeCatalog'

describe('shapeCatalog', () => {
  it('defines an outline for every shape kind', () => {
    expect(shapeCatalog.map((shape) => shape.kind)).toEqual([...shapeKinds])

    shapeCatalog.forEach((shape) => {
      const path = shape.outline(180, 96)

      expect(path.startsWith('M')).toBe(true)
      expect(path).not.toContain('NaN')
    })
  })

  it('keeps every outline inside the object box', () => {
    shapeCatalog.forEach((shape) => {
      const numbers =
        shape
          .outline(200, 100)
          .match(/-?\d+(\.\d+)?/g)
          ?.map(Number) ?? []

      expect(Math.max(...numbers)).toBeLessThanOrEqual(230)
      expect(Math.min(...numbers)).toBeGreaterThanOrEqual(-10)
    })
  })

  it('falls back to a rectangle when the kind is missing', () => {
    expect(getShape(undefined).kind).toBe('rectangle')
  })
})
