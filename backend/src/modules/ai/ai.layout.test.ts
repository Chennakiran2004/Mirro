import { describe, expect, it } from 'vitest'

import type { BoardObject } from '../../shared/schemas/boardObject'

import { planClusters, planDiagram } from './ai.layout'

const buildNote = (id: string, x: number, y: number): BoardObject => ({
  id,
  type: 'sticky',
  x,
  y,
  w: 160,
  h: 120,
  text: id,
  style: {},
  z: id,
  createdBy: 'u',
  createdAt: 0,
  updatedBy: 'u',
  updatedAt: 0,
})

describe('planClusters', () => {
  it('places every note inside the frame of its cluster', () => {
    const notes = [buildNote('a', 0, 0), buildNote('b', 300, 40), buildNote('c', 600, 10), buildNote('d', 50, 200)]
    const plan = planClusters(
      {
        clusters: [
          { label: 'First', noteIds: ['a', 'b', 'd'] },
          { label: 'Second', noteIds: ['c'] },
        ],
      },
      notes,
    )

    expect(plan.frames).toHaveLength(2)
    expect(plan.moves).toHaveLength(4)

    const [first, second] = plan.frames

    if (!first || !second) {
      throw new Error('expected two frames')
    }

    plan.moves.forEach((move) => {
      const frame = move.id === 'c' ? second : first

      expect(move.x).toBeGreaterThanOrEqual(frame.x)
      expect(move.y).toBeGreaterThanOrEqual(frame.y)
      expect(move.x + 160).toBeLessThanOrEqual(frame.x + frame.w)
      expect(move.y + 120).toBeLessThanOrEqual(frame.y + frame.h)
    })

    expect(second.x).toBeGreaterThan(first.x + first.w)
  })
})

describe('planDiagram', () => {
  it('lays nodes out left to right by dependency depth', () => {
    const plans = planDiagram(
      {
        nodes: [
          { key: 'client', label: 'Client', shape: 'ellipse' },
          { key: 'api', label: 'API', shape: 'rect' },
          { key: 'db', label: 'Database', shape: 'rect' },
          { key: 'cache', label: 'Cache', shape: 'rect' },
        ],
        edges: [
          { source: 'client', target: 'api' },
          { source: 'api', target: 'db' },
          { source: 'api', target: 'cache' },
        ],
      },
      { x: 0, y: 0 },
    )

    const xOf = (key: string) => plans.find((plan) => plan.key === key)?.x ?? Number.NaN

    expect(xOf('client')).toBeLessThan(xOf('api'))
    expect(xOf('api')).toBeLessThan(xOf('db'))
    expect(xOf('db')).toBe(xOf('cache'))
  })

  it('terminates on a cycle', () => {
    const plans = planDiagram(
      {
        nodes: [
          { key: 'a', label: 'A', shape: 'rect' },
          { key: 'b', label: 'B', shape: 'rect' },
        ],
        edges: [
          { source: 'a', target: 'b' },
          { source: 'b', target: 'a' },
        ],
      },
      { x: 0, y: 0 },
    )

    expect(plans).toHaveLength(2)
  })
})
