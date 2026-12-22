import type { BoardObject } from '../../shared/schemas/boardObject'

import type { ClusterResult, DiagramResult, MovedObject } from './ai.schema'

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
  shape: 'rect' | 'ellipse'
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

export const planClusters = (result: ClusterResult, notes: BoardObject[]): ClusterPlan => {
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

  return { frames, moves }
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

export const planDiagram = (result: DiagramResult, origin: Point): NodePlan[] => {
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

  return plans
}
