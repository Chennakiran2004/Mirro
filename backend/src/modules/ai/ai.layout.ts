import type { BoardObject } from '../../shared/schemas/boardObject'

import type { ClusterResult, DiagramResult, DiagramShape, MovedObject } from './ai.schema'

type Point = {
  x: number
  y: number
}

export type FramePlan = {
  label: string
  x: number
  y: number
  w: number
  h: number
}

export type ClusterPlan = {
  frames: FramePlan[]
  moves: MovedObject[]
}

export type NodePlan = {
  key: string
  label: string
  shape: DiagramShape
  x: number
  y: number
  w: number
  h: number
}

const framePadding = 24

const noteGap = 16

const frameGap = 56

const frameOffsetBelowNotes = 120

const maxColumns = 3

const nodeWidth = 180

const nodeHeight = 80

const columnSpacing = 260

const rowSpacing = 130

const clearance = 48

const frameLabelSpace = 28

const maxPlacementPasses = 100

type Box = {
  x: number
  y: number
  w: number
  h: number
}

const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.w + clearance &&
  b.x < a.x + a.w + clearance &&
  a.y < b.y + b.h + clearance &&
  b.y < a.y + a.h + clearance

const boundsOf = (boxes: Box[]): Box => {
  const left = Math.min(...boxes.map((box) => box.x))
  const top = Math.min(...boxes.map((box) => box.y))
  const right = Math.max(...boxes.map((box) => box.x + box.w))
  const bottom = Math.max(...boxes.map((box) => box.y + box.h))

  return { x: left, y: top, w: right - left, h: bottom - top }
}

export const findFreeOffset = (area: Box, obstacles: BoardObject[]) => {
  const solid = obstacles.filter((object) => object.type !== 'connector')

  let offset = 0

  for (let pass = 0; pass < maxPlacementPasses; pass += 1) {
    const candidate = { ...area, y: area.y + offset }
    const blocking = solid.filter((object) => overlaps(candidate, object))

    if (blocking.length === 0) {
      break
    }

    const lowestEdge = Math.max(...blocking.map((object) => object.y + object.h))

    offset = lowestEdge + clearance - area.y
  }

  return offset
}

export const planClusters = (
  result: ClusterResult,
  notes: BoardObject[],
  obstacles: BoardObject[] = [],
): ClusterPlan => {
  const notesById = new Map(notes.map((note) => [note.id, note]))
  const cellW = Math.max(...notes.map((note) => note.w)) + noteGap
  const cellH = Math.max(...notes.map((note) => note.h)) + noteGap
  const originX = Math.min(...notes.map((note) => note.x))
  const originY = Math.max(...notes.map((note) => note.y + note.h)) + frameOffsetBelowNotes

  const frames: FramePlan[] = []
  const moves: MovedObject[] = []

  let frameX = originX

  result.clusters.forEach((cluster) => {
    const members = cluster.noteIds.flatMap((id) => notesById.get(id) ?? [])

    if (members.length === 0) {
      return
    }

    const columns = Math.min(maxColumns, members.length)
    const rows = Math.ceil(members.length / columns)
    const w = columns * cellW - noteGap + framePadding * 2
    const h = rows * cellH - noteGap + framePadding * 2

    frames.push({ label: cluster.label, x: frameX, y: originY, w, h })

    members.forEach((note, index) => {
      moves.push({
        id: note.id,
        x: frameX + framePadding + (index % columns) * cellW,
        y: originY + framePadding + Math.floor(index / columns) * cellH,
      })
    })

    frameX += w + frameGap
  })

  if (frames.length === 0) {
    return { frames, moves }
  }

  const area = boundsOf(frames)
  const offset = findFreeOffset(
    { ...area, y: area.y - frameLabelSpace, h: area.h + frameLabelSpace },
    obstacles,
  )

  return {
    frames: frames.map((frame) => ({ ...frame, y: frame.y + offset })),
    moves: moves.map((move) => ({ ...move, y: move.y + offset })),
  }
}

const computeDepths = (result: DiagramResult) => {
  const depths = new Map(result.nodes.map((node) => [node.key, 0]))

  for (let pass = 0; pass < result.nodes.length; pass += 1) {
    let changed = false

    result.edges.forEach((edge) => {
      const sourceDepth = depths.get(edge.source)
      const targetDepth = depths.get(edge.target)

      if (sourceDepth === undefined || targetDepth === undefined) {
        return
      }

      const isWithinBounds = sourceDepth + 1 < result.nodes.length

      if (targetDepth < sourceDepth + 1 && isWithinBounds) {
        depths.set(edge.target, sourceDepth + 1)
        changed = true
      }
    })

    if (!changed) {
      break
    }
  }

  return depths
}

export const planDiagram = (
  result: DiagramResult,
  origin: Point,
  obstacles: BoardObject[] = [],
): NodePlan[] => {
  const depths = computeDepths(result)
  const columns = new Map<number, string[]>()

  result.nodes.forEach((node) => {
    const depth = depths.get(node.key) ?? 0
    const column = columns.get(depth) ?? []

    column.push(node.key)
    columns.set(depth, column)
  })

  const nodesByKey = new Map(result.nodes.map((node) => [node.key, node]))
  const plans: NodePlan[] = []

  columns.forEach((keys, depth) => {
    keys.forEach((key, index) => {
      const node = nodesByKey.get(key)

      if (!node) {
        return
      }

      plans.push({
        key,
        label: node.label,
        shape: node.shape,
        x: origin.x + depth * columnSpacing - nodeWidth / 2,
        y: origin.y + (index - (keys.length - 1) / 2) * rowSpacing - nodeHeight / 2,
        w: nodeWidth,
        h: nodeHeight,
      })
    })
  })

  if (plans.length === 0) {
    return plans
  }

  const offset = findFreeOffset(boundsOf(plans), obstacles)

  return plans.map((plan) => ({ ...plan, y: plan.y + offset }))
}
