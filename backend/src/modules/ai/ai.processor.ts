import type * as Y from 'yjs'

import { createObject, getObjectsMap, listObjects, updateObject } from '../../realtime/boardObjects'
import { boardWriter } from '../../realtime/boardWriter'
import type { ShapeKind } from '../../shared/schemas/boardObject'

import { aiClient } from './ai.client'
import { planClusters, planDiagram } from './ai.layout'
import type { ClusterRequest, DiagramRequest, DiagramShape, UndoData } from './ai.schema'

const boardShapes: Record<DiagramShape, ShapeKind> = {
  rect: 'rectangle',
  ellipse: 'ellipse',
  rounded: 'rounded',
  diamond: 'diamond',
  cylinder: 'cylinder',
  parallelogram: 'parallelogram',
  hexagon: 'hexagon',
  document: 'document',
}

export class AiInputError extends Error {}

type JobContext = {
  jobId: string
  boardId: string
  userId: string
}

type JobOutcome = {
  result: unknown
  undoData: UndoData
}

export const removeOperationObjects = (doc: Y.Doc, operationId: string) => {
  const objects = getObjectsMap(doc)

  const ids = listObjects(doc)
    .filter((object) => object.aiOpId === operationId)
    .map((object) => object.id)

  ids.forEach((id) => {
    objects.delete(id)
  })

  return ids.length
}

const runCluster = async (context: JobContext, input: ClusterRequest): Promise<JobOutcome> => {
  const requestedIds = new Set(input.objectIds)

  const readNotes = () =>
    boardWriter.transact(context.boardId, (doc) =>
      listObjects(doc).filter(
        (object) =>
          requestedIds.has(object.id) && object.type === 'sticky' && object.text.trim().length > 0,
      ),
    )

  const notes = await readNotes()

  if (notes.length < 2) {
    throw new AiInputError('Select at least two sticky notes that contain text')
  }

  const result = await aiClient.cluster(notes.map((note) => ({ id: note.id, text: note.text })))

  const moved = await boardWriter.transact(context.boardId, (doc) => {
    removeOperationObjects(doc, context.jobId)

    const objects = listObjects(doc)
    const current = objects.filter(
      (object) => requestedIds.has(object.id) && object.type === 'sticky',
    )
    const others = objects.filter((object) => !requestedIds.has(object.id))
    const plan = planClusters(result, current, others)
    const previous = current.map((note) => ({ id: note.id, x: note.x, y: note.y }))

    plan.frames.forEach((frame) => {
      createObject(
        doc,
        {
          type: 'frame',
          x: frame.x,
          y: frame.y,
          w: frame.w,
          h: frame.h,
          text: frame.label,
          style: {},
          aiOpId: context.jobId,
        },
        context.userId,
      )
    })

    plan.moves.forEach((move) => {
      updateObject(doc, move.id, { x: move.x, y: move.y }, context.userId)
    })

    return previous.filter((note) => plan.moves.some((move) => move.id === note.id))
  })

  return { result, undoData: { moved } }
}

const runDiagram = async (context: JobContext, input: DiagramRequest): Promise<JobOutcome> => {
  const result = await aiClient.diagram(input.prompt)
  await boardWriter.transact(context.boardId, (doc) => {
    removeOperationObjects(doc, context.jobId)

    const plans = planDiagram(result, input.origin, listObjects(doc))

    const idsByKey = new Map<string, string>()

    plans.forEach((plan) => {
      const created = createObject(
        doc,
        {
          type: 'shape',
          shape: boardShapes[plan.shape],
          x: plan.x,
          y: plan.y,
          w: plan.w,
          h: plan.h,
          text: plan.label,
          style: {},
          aiOpId: context.jobId,
        },
        context.userId,
      )

      idsByKey.set(plan.key, created.id)
    })

    result.edges.forEach((edge) => {
      const fromId = idsByKey.get(edge.source)
      const toId = idsByKey.get(edge.target)

      if (!fromId || !toId) {
        return
      }

      createObject(
        doc,
        {
          type: 'connector',
          x: 0,
          y: 0,
          w: 0,
          h: 0,
          text: '',
          style: {},
          routing: 'elbow',
          from: { objectId: fromId, anchor: 'center' },
          to: { objectId: toId, anchor: 'center' },
          aiOpId: context.jobId,
        },
        context.userId,
      )
    })
  })

  return { result, undoData: { moved: [] } }
}

const runSummary = async (context: JobContext): Promise<JobOutcome> => {
  const items = await boardWriter.transact(context.boardId, (doc) =>
    listObjects(doc)
      .filter((object) => object.text.trim().length > 0)
      .map((object) => ({ type: object.type, text: object.text })),
  )

  if (items.length === 0) {
    throw new AiInputError('The board has no text to summarise yet')
  }

  const result = await aiClient.summarize(items)

  return { result, undoData: { moved: [] } }
}

export const aiProcessor = {
  run(
    type: 'CLUSTER' | 'DIAGRAM' | 'SUMMARIZE',
    context: JobContext,
    input: unknown,
  ): Promise<JobOutcome> {
    if (type === 'CLUSTER') {
      return runCluster(context, input as ClusterRequest)
    }

    if (type === 'DIAGRAM') {
      return runDiagram(context, input as DiagramRequest)
    }

    return runSummary(context)
  },
}
