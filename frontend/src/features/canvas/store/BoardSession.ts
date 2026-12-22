import { HocuspocusProvider } from '@hocuspocus/provider'
import { makeAutoObservable, reaction, runInAction } from 'mobx'
import * as Y from 'yjs'

import type { BoardObject, ObjectType } from '@/shared/types/boardObject'

import {
  createBoardObjects,
  getObjectsMap,
  localOrigin,
  patchBoardObjects,
  removeBoardObjects,
} from '../services/boardDocument'
import type { NewObjectInput, ObjectPatch } from '../services/boardDocument'
import { rectContains, rectsIntersect } from '../services/geometry'
import type { Point, Rect } from '../services/geometry'
import { editOnCreateTypes, editableTypes, minObjectSize, objectDefaults } from '../services/objectDefaults'

import { BoardObjectsStore } from './BoardObjectsStore'
import { CanvasUiStore } from './CanvasUiStore'

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected'

type BoardSessionOptions = {
  boardId: string
  userId: string
  realtimeUrl: string
}

type DragState = {
  anchorId: string
  origins: Map<string, Point>
}

const pasteOffset = 24

export class BoardSession {
  readonly boardId: string

  readonly userId: string

  readonly doc = new Y.Doc()

  readonly objects = new BoardObjectsStore()

  readonly ui = new CanvasUiStore()

  status: ConnectionStatus = 'connecting'

  canUndo = false

  canRedo = false

  private readonly provider: HocuspocusProvider

  private readonly undoManager: Y.UndoManager

  private readonly disposers: Array<() => void> = []

  private clipboard: BoardObject[] = []

  private dragState: DragState | null = null

  constructor(options: BoardSessionOptions) {
    this.boardId = options.boardId
    this.userId = options.userId

    makeAutoObservable<BoardSession, 'provider' | 'undoManager' | 'disposers' | 'clipboard' | 'dragState'>(
      this,
      {
        doc: false,
        objects: false,
        ui: false,
        provider: false,
        undoManager: false,
        disposers: false,
        clipboard: false,
        dragState: false,
      },
      { autoBind: true },
    )

    this.disposers.push(this.objects.attach(this.doc))

    this.undoManager = new Y.UndoManager(getObjectsMap(this.doc), {
      trackedOrigins: new Set([localOrigin]),
      captureTimeout: 400,
    })

    this.undoManager.on('stack-item-added', this.syncHistoryState)
    this.undoManager.on('stack-item-popped', this.syncHistoryState)
    this.undoManager.on('stack-cleared', this.syncHistoryState)

    this.disposers.push(
      reaction(
        () => this.objects.orderedIds,
        (ids) => this.ui.dropMissing(new Set(ids)),
      ),
    )

    this.provider = new HocuspocusProvider({
      url: options.realtimeUrl,
      name: options.boardId,
      document: this.doc,
      onStatus: ({ status }) => {
        runInAction(() => {
          this.status = status as ConnectionStatus
        })
      },
    })
  }

  dispose() {
    this.disposers.forEach((dispose) => dispose())
    this.undoManager.destroy()
    this.provider.destroy()
    this.doc.destroy()
  }

  addObjectAt(type: ObjectType, point: Point) {
    const defaults = objectDefaults[type]

    const [id] = createBoardObjects(
      this.doc,
      [{ type, x: point.x - defaults.w / 2, y: point.y - defaults.h / 2 }],
      this.userId,
    )

    this.undoManager.stopCapturing()
    this.ui.setActiveTool('select')

    if (!id) {
      return
    }

    if (editOnCreateTypes.includes(type)) {
      this.ui.startEditing(id)

      return
    }

    this.ui.select([id])
  }

  pickConnectorEnd(objectId: string) {
    const target = this.objects.get(objectId)

    if (!target || target.type === 'connector') {
      return
    }

    const sourceId = this.ui.connectorSourceId

    if (!sourceId) {
      this.ui.setConnectorSource(objectId)

      return
    }

    if (sourceId === objectId) {
      return
    }

    const [id] = createBoardObjects(
      this.doc,
      [
        {
          type: 'connector',
          x: 0,
          y: 0,
          from: { objectId: sourceId, anchor: 'center' },
          to: { objectId, anchor: 'center' },
        },
      ],
      this.userId,
    )

    this.undoManager.stopCapturing()
    this.ui.setActiveTool('select')
    this.ui.select(id ? [id] : [])
  }

  handleObjectPress(objectId: string, additive: boolean) {
    if (this.ui.activeTool === 'connector') {
      this.pickConnectorEnd(objectId)

      return
    }

    if (this.ui.activeTool !== 'select') {
      return
    }

    if (additive) {
      this.ui.toggleSelected(objectId)

      return
    }

    if (!this.ui.isSelected(objectId)) {
      this.ui.select([objectId])
    }
  }

  startEditing(objectId: string) {
    const object = this.objects.get(objectId)

    if (object && editableTypes.includes(object.type)) {
      this.ui.startEditing(objectId)
    }
  }

  commitText(objectId: string, text: string) {
    const object = this.objects.get(objectId)

    this.ui.stopEditing()

    if (!object || object.text === text) {
      return
    }

    patchBoardObjects(this.doc, [{ id: objectId, changes: { text } }], this.userId)
    this.undoManager.stopCapturing()
  }

  selectInRect(rect: Rect, additive: boolean) {
    const hitIds = this.objects
      .all()
      .filter((object) => object.type !== 'connector' && rectsIntersect(rect, object))
      .map((object) => object.id)

    const nextIds = additive ? [...new Set([...this.ui.selectedIds, ...hitIds])] : hitIds

    this.ui.select(nextIds)
  }

  selectAll() {
    this.ui.select(this.objects.orderedIds)
  }

  beginDrag(objectId: string) {
    if (!this.ui.isSelected(objectId)) {
      this.ui.select([objectId])
    }

    const movingIds = new Set(this.ui.selectedIds)

    this.ui.selectedIds.forEach((id) => {
      const object = this.objects.get(id)

      if (object?.type === 'frame') {
        this.findObjectsInside(object).forEach((insideId) => movingIds.add(insideId))
      }
    })

    const origins = new Map<string, Point>()

    movingIds.forEach((id) => {
      const object = this.objects.get(id)

      if (object && object.type !== 'connector') {
        origins.set(id, { x: object.x, y: object.y })
      }
    })

    this.undoManager.stopCapturing()
    this.dragState = { anchorId: objectId, origins }
  }

  dragTo(position: Point) {
    const drag = this.dragState

    if (!drag) {
      return
    }

    const anchorOrigin = drag.origins.get(drag.anchorId)

    if (!anchorOrigin) {
      return
    }

    const dx = position.x - anchorOrigin.x
    const dy = position.y - anchorOrigin.y

    const patches: ObjectPatch[] = [...drag.origins.entries()].map(([id, origin]) => ({
      id,
      changes: { x: origin.x + dx, y: origin.y + dy },
    }))

    patchBoardObjects(this.doc, patches, this.userId)
  }

  endDrag() {
    this.dragState = null
    this.undoManager.stopCapturing()
  }

  resizeObject(objectId: string, rect: Rect) {
    const changes = {
      x: rect.x,
      y: rect.y,
      w: Math.max(minObjectSize, rect.w),
      h: Math.max(minObjectSize, rect.h),
    }

    patchBoardObjects(this.doc, [{ id: objectId, changes }], this.userId)
    this.undoManager.stopCapturing()
  }

  deleteSelected() {
    if (!this.ui.hasSelection) {
      return
    }

    removeBoardObjects(this.doc, this.ui.selectedIds)
    this.undoManager.stopCapturing()
    this.ui.clearSelection()
  }

  copySelected() {
    this.clipboard = this.snapshotSelection()
  }

  paste() {
    this.insertCopies(this.clipboard)

    this.clipboard = this.clipboard.map((object) => ({
      ...object,
      x: object.x + pasteOffset,
      y: object.y + pasteOffset,
    }))
  }

  duplicateSelected() {
    this.insertCopies(this.snapshotSelection())
  }

  undo() {
    this.ui.stopEditing()
    this.undoManager.undo()
  }

  redo() {
    this.ui.stopEditing()
    this.undoManager.redo()
  }

  private syncHistoryState() {
    this.canUndo = this.undoManager.undoStack.length > 0
    this.canRedo = this.undoManager.redoStack.length > 0
  }

  private findObjectsInside(frame: BoardObject) {
    return this.objects
      .all()
      .filter(
        (object) =>
          object.id !== frame.id && object.type !== 'connector' && rectContains(frame, object),
      )
      .map((object) => object.id)
  }

  private snapshotSelection() {
    const selected = new Set(this.ui.selectedIds)

    return this.objects.all().filter((object) => {
      if (object.type !== 'connector') {
        return selected.has(object.id)
      }

      const fromId = object.from?.objectId
      const toId = object.to?.objectId

      return fromId !== undefined && toId !== undefined && selected.has(fromId) && selected.has(toId)
    })
  }

  private insertCopies(sources: BoardObject[]) {
    const shapes = sources.filter((object) => object.type !== 'connector')
    const connectors = sources.filter((object) => object.type === 'connector')

    if (shapes.length === 0) {
      return
    }

    const shapeInputs: NewObjectInput[] = shapes.map((object) => ({
      type: object.type,
      x: object.x + pasteOffset,
      y: object.y + pasteOffset,
      w: object.w,
      h: object.h,
      text: object.text,
      style: object.style,
    }))

    const newShapeIds = createBoardObjects(this.doc, shapeInputs, this.userId)
    const idMap = new Map(shapes.map((object, index) => [object.id, newShapeIds[index]]))

    const connectorInputs = connectors.flatMap((object): NewObjectInput[] => {
      const fromId = object.from ? idMap.get(object.from.objectId) : undefined
      const toId = object.to ? idMap.get(object.to.objectId) : undefined

      if (!object.from || !object.to || !fromId || !toId) {
        return []
      }

      return [
        {
          type: 'connector',
          x: 0,
          y: 0,
          style: object.style,
          from: { ...object.from, objectId: fromId },
          to: { ...object.to, objectId: toId },
        },
      ]
    })

    createBoardObjects(this.doc, connectorInputs, this.userId)

    this.undoManager.stopCapturing()
    this.ui.select(newShapeIds)
  }
}
