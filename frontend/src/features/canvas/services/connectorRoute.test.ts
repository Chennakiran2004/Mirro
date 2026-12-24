import { describe, expect, it } from 'vitest'

import type { BoardObject } from '@/shared/types/boardObject'

import { routeConnector, routeMindLink } from './connectorRoute'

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

describe('routeMindLink', () => {
  it('leaves the side of the parent even when the child sits far above', () => {
    const route = routeMindLink(box('a', 0, 400), box('b', 200, 0), 'elbow', 'right')

    expect(route.points).toEqual([100, 430, 150, 430, 150, 30, 200, 30])
  })

  it('mirrors for a branch on the left', () => {
    const route = routeMindLink(box('a', 400, 0), box('b', 100, 100), 'straight', 'left')

    expect(route.points).toEqual([400, 30, 200, 130])
  })

  it('drops from the bottom of the parent into the top of a row child', () => {
    const route = routeMindLink(box('a', 0, 0), box('b', 200, 200), 'elbow', 'down')

    expect(route.points).toEqual([50, 60, 50, 130, 250, 130, 250, 200])
  })

  it('runs a spine down the parent and into the side of a stacked child', () => {
    const route = routeMindLink(box('a', 0, 0), box('b', 44, 100), 'elbow', 'stackDown')

    expect(route.points).toEqual([20, 60, 20, 130, 20, 130, 44, 130])
    expect(route.isCurved).toBe(false)
  })
})
