import type { BoardObject, ConnectorRouting } from '@/shared/types/boardObject'

import { centerOf, connectorPoints } from './geometry'
import type { Point } from './geometry'
import { mindSpineInset } from './mindMap'
import type { MindFlow } from './mindMap'

export type ConnectorRoute = {
  points: number[]
  isCurved: boolean
  labelPoint: Point
}

type Anchors = {
  start: Point
  end: Point
  first: Point
  second: Point
}

const midpoint = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })

const cubicPoint = (p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point => {
  const u = 1 - t

  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  }
}

const sideAnchors = (source: BoardObject, target: BoardObject) => {
  const from = centerOf(source)
  const to = centerOf(target)
  const isHorizontal = Math.abs(to.x - from.x) >= Math.abs(to.y - from.y)

  if (isHorizontal) {
    const goesRight = to.x >= from.x
    const start = { x: goesRight ? source.x + source.w : source.x, y: from.y }
    const end = { x: goesRight ? target.x : target.x + target.w, y: to.y }
    const middle = (start.x + end.x) / 2

    return { start, end, first: { x: middle, y: start.y }, second: { x: middle, y: end.y } }
  }

  const goesDown = to.y >= from.y
  const start = { x: from.x, y: goesDown ? source.y + source.h : source.y }
  const end = { x: to.x, y: goesDown ? target.y : target.y + target.h }
  const middle = (start.y + end.y) / 2

  return { start, end, first: { x: start.x, y: middle }, second: { x: end.x, y: middle } }
}

const flatten = (points: Point[]) => points.flatMap((point) => [point.x, point.y])

const buildRoute = (anchors: Anchors, routing: ConnectorRouting): ConnectorRoute => {
  const { start, end, first, second } = anchors

  if (routing === 'straight') {
    return { points: flatten([start, end]), isCurved: false, labelPoint: midpoint(start, end) }
  }

  if (routing === 'curved') {
    return {
      points: flatten([start, first, second, end]),
      isCurved: true,
      labelPoint: cubicPoint(start, first, second, end, 0.5),
    }
  }

  return {
    points: flatten([start, first, second, end]),
    isCurved: false,
    labelPoint: midpoint(first, second),
  }
}

export const routeConnector = (
  source: BoardObject,
  target: BoardObject,
  routing: ConnectorRouting = 'straight',
): ConnectorRoute => {
  if (routing === 'straight') {
    const points = connectorPoints(source, target)
    const [x1 = 0, y1 = 0, x2 = 0, y2 = 0] = points

    return { points, isCurved: false, labelPoint: midpoint({ x: x1, y: y1 }, { x: x2, y: y2 }) }
  }

  return buildRoute(sideAnchors(source, target), routing)
}

const mindAnchors = (source: BoardObject, target: BoardObject, flow: MindFlow): Anchors => {
  const from = centerOf(source)
  const to = centerOf(target)

  if (flow === 'right' || flow === 'left') {
    const start = { x: flow === 'right' ? source.x + source.w : source.x, y: from.y }
    const end = { x: flow === 'right' ? target.x : target.x + target.w, y: to.y }
    const middle = (start.x + end.x) / 2

    return { start, end, first: { x: middle, y: start.y }, second: { x: middle, y: end.y } }
  }

  if (flow === 'down' || flow === 'up') {
    const start = { x: from.x, y: flow === 'down' ? source.y + source.h : source.y }
    const end = { x: to.x, y: flow === 'down' ? target.y : target.y + target.h }
    const middle = (start.y + end.y) / 2

    return { start, end, first: { x: start.x, y: middle }, second: { x: end.x, y: middle } }
  }

  const start = {
    x: source.x + mindSpineInset,
    y: flow === 'stackDown' ? source.y + source.h : source.y,
  }
  const end = { x: target.x, y: to.y }
  const corner = { x: start.x, y: end.y }

  return { start, end, first: corner, second: corner }
}

export const routeMindLink = (
  source: BoardObject,
  target: BoardObject,
  routing: ConnectorRouting,
  flow: MindFlow,
): ConnectorRoute => buildRoute(mindAnchors(source, target, flow), routing)
