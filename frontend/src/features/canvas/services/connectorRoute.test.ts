import { describe, expect, it } from 'vitest'

import type { BoardObject } from '@/shared/types/boardObject'

import { routeConnector } from './connectorRoute'

const box = (id: string, x: number, y: number): BoardObject => ({
  id,
  type: 'shape',
  x,
  y,
  w: 100,
  h: 60,
  text: '',
  style: {},
  z: id,
  createdBy: 'u',
  createdAt: 0,
  updatedBy: 'u',
  updatedAt: 0,
})

describe('routeConnector', () => {
  it('draws an elbow with right angles between side-by-side boxes', () => {
    const route = routeConnector(box('a', 0, 0), box('b', 300, 200), 'elbow')

    expect(route.points).toEqual([100, 30, 200, 30, 200, 230, 300, 230])
    expect(route.isCurved).toBe(false)
    expect(route.labelPoint).toEqual({ x: 200, y: 130 })
  })

  it('leaves from the bottom when the target is below', () => {
    const route = routeConnector(box('a', 0, 0), box('b', 20, 400), 'elbow')

    expect(route.points.slice(0, 2)).toEqual([50, 60])
    expect(route.points.slice(-2)).toEqual([70, 400])
  })

  it('marks curved routes and keeps the same end points as the elbow', () => {
    const elbow = routeConnector(box('a', 0, 0), box('b', 300, 200), 'elbow')
    const curved = routeConnector(box('a', 0, 0), box('b', 300, 200), 'curved')

    expect(curved.isCurved).toBe(true)
    expect(curved.points.slice(0, 2)).toEqual(elbow.points.slice(0, 2))
    expect(curved.points.slice(-2)).toEqual(elbow.points.slice(-2))
  })

  it('defaults to a straight line with the label in the middle', () => {
    const route = routeConnector(box('a', 0, 0), box('b', 300, 0))

    expect(route.points).toEqual([100, 30, 300, 30])
    expect(route.labelPoint).toEqual({ x: 200, y: 30 })
  })
})
