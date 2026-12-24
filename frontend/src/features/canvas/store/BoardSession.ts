import { HocuspocusProvider } from '@hocuspocus/provider'
import { makeAutoObservable, reaction, runInAction } from 'mobx'
import { IndexeddbPersistence } from 'y-indexeddb'
import * as Y from 'yjs'

import { templateLibrary } from '@/features/templates'
import type {
  BoardObject,
  ConnectorRouting,
  MindSide,
  ObjectStyle,
  ObjectType,
} from '@/shared/types/boardObject'
import { hasRole } from '@/shared/types/boardRole'
import type { BoardRole } from '@/shared/types/boardRole'

import {
  createBoardObjects,
  getObjectsMap,
  localOrigin,
  patchBoardObjects,
  removeBoardObjects,
} from '../services/boardDocument'
import type { NewObjectInput, ObjectChanges, ObjectPatch } from '../services/boardDocument'
import { rectContains, rectsIntersect, screenToWorld } from '../services/geometry'
import {
  facilitationOrigin,
  getRemainingMs,
  getStateMap,
  getVotesMap,
  rankByVotes,
  voteKey,
  votesPerUser,
} from '../services/facilitation'
import { applyCropToBox, readCrop } from '../services/imageCrop'
import type { CropRect } from '../services/imageCrop'
import { imageService } from '../services/imageService'
import { routeConnector, routeMindLink } from '../services/connectorRoute'
import {
  branchFillFor,
  childrenOf,
  controlsFor,
  defaultMindRouting,
  defaultMindSide,
  descendantsOf,
  findRoot,
  flowFor,
  flowOf,
  hiddenBranchIds,
  isMindNode,
  isMindRoot,
  layoutOf,
  layoutSides,
  layoutTree,
  mindNodeSize,
  mindRootFill,
  mindRootMarker,
  mindRootSize,
  nextSideFor,
  orderedChildren,
  seedPoint,
  sideOf,
} from '../services/mindMap'
import type { MindLayout } from '../services/mindMap'
import { toggleCheck } from '../services/richText'
import { buildStroke, highlighterOpacity, highlighterWidthFactor } from '../services/penCatalog'
import type { DraftStroke } from '../services/penCatalog'
import { findMatches, stepIndex } from '../services/boardSearch'
import type { ExportFormat } from '../services/exportImage'
import { getErrorMessage, getErrorStatus } from '@/shared/lib/apiClient'
import type { Point, Rect } from '../services/geometry'
import {
  editOnCreateTypes,
  editableTypes,
  minObjectSize,
  objectDefaults,
} from '../services/objectDefaults'

import {
  captureTemplate,
  findFreeOrigin,
  instantiateTemplate,
  templateSize,
} from '../services/templateInstance'
import { getWire, isContainerObject } from '../services/wireCatalog'

import { BoardObjectsStore } from './BoardObjectsStore'
import { CanvasUiStore } from './CanvasUiStore'
import { FacilitationStore } from './FacilitationStore'
import { PresenceStore } from './PresenceStore'
import type { PresenceUser } from './PresenceStore'

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'denied'

export type BoardCredentials = {
  accessToken?: string
  shareToken?: string
}

type BoardSessionOptions = {
  boardId: string
  boardName: string
  role: BoardRole
  user: PresenceUser
  credentials: BoardCredentials
  realtimeUrl: string
}

type ServerEventListener = (event: string) => void

export type BoardExporter = (region: Rect, format: ExportFormat) => Promise<void>

type DragState = {
  anchorId: string
  origins: Map<string, Point>
  pending: Point | null
  lastWriteAt: number
}

const pasteOffset = 24

const dragWriteIntervalMs = 33

const cursorIntervalMs = 50

const draftIntervalMs = 60

const forbiddenStatus = 403

const cullingMarginPx = 200

const exportPadding = 48

const insertedTextWidth = 460

const insertedLineHeight = 21

const insertedCharsPerLine = 50

export class BoardSession {
  readonly boardId: string

  boardName: string

  isExporting = false

  isUploading = false

  private exporter: BoardExporter | null = null

  readonly role: BoardRole

  readonly user: PresenceUser

  readonly userId: string

  readonly presence = new PresenceStore()

  readonly doc = new Y.Doc()

  readonly objects = new BoardObjectsStore()

  readonly ui = new CanvasUiStore()

  readonly facilitation = new FacilitationStore()

  status: ConnectionStatus = 'connecting'

  isLoaded = false

  canUndo = false

  canRedo = false

  private readonly provider: HocuspocusProvider

  private readonly localCache: IndexeddbPersistence

  private readonly serverEventListeners = new Set<ServerEventListener>()

  private lastCursorSentAt = 0

  private lastDraftSentAt = 0

  private readonly undoManager: Y.UndoManager

  private readonly disposers: Array<() => void> = []

  private clipboard: BoardObject[] = []

  private dragState: DragState | null = null

  constructor(options: BoardSessionOptions) {
    this.boardId = options.boardId
    this.boardName = options.boardName
    this.role = options.role
    this.user = options.user
    this.userId = options.user.id

    makeAutoObservable<
      BoardSession,
      | 'provider'
      | 'localCache'
      | 'serverEventListeners'
      | 'lastCursorSentAt'
      | 'lastDraftSentAt'
      | 'undoManager'
      | 'disposers'
      | 'clipboard'
      | 'dragState'
      | 'exporter'
      | 'findObject'
    >(
      this,
      {
        doc: false,
        objects: false,
        ui: false,
        facilitation: false,
        presence: false,
        provider: false,
        localCache: false,
        serverEventListeners: false,
        lastCursorSentAt: false,
        lastDraftSentAt: false,
        undoManager: false,
        disposers: false,
        clipboard: false,
        dragState: false,
        exporter: false,
        findObject: false,
      },
      { autoBind: true },
    )

    this.disposers.push(this.objects.attach(this.doc))
    this.disposers.push(this.facilitation.attach(this.doc))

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

    this.localCache = new IndexeddbPersistence(`mirro-board-${options.boardId}`, this.doc)

    void this.localCache.whenSynced.then(this.markLoaded)

    this.provider = new HocuspocusProvider({
      url: options.realtimeUrl,
      name: options.boardId,
      document: this.doc,
      token: JSON.stringify(options.credentials),
      onStatus: ({ status }) => {
        runInAction(() => {
          if (this.status !== 'denied') {
            this.status = status as ConnectionStatus
          }
        })
      },
      onSynced: this.markLoaded,
      onAuthenticationFailed: () => {
        runInAction(() => {
          this.status = 'denied'
        })
      },
      onStateless: ({ payload }) => {
        this.serverEventListeners.forEach((listener) => listener(payload))
      },
    })

    const { awareness } = this.provider

    if (awareness) {
      awareness.setLocalStateField('user', options.user)
      awareness.setLocalStateField('cursor', null)
      awareness.setLocalStateField('draft', null)

      this.disposers.push(this.presence.attach(awareness))
    }
  }

  get canEdit() {
    return hasRole(this.role, 'EDITOR')
  }

  get canComment() {
    return hasRole(this.role, 'COMMENTER')
  }

  get isOwner() {
    return this.role === 'OWNER'
  }

  get selectedObjects(): BoardObject[] {
    return this.ui.selectedIds.flatMap((id) => this.objects.get(id) ?? [])
  }

  get selectionBounds(): Rect | null {
    const shapes = this.selectedObjects.filter((object) => object.type !== 'connector')

    if (shapes.length === 0) {
      return null
    }

    const left = Math.min(...shapes.map((shape) => shape.x))
    const top = Math.min(...shapes.map((shape) => shape.y))
    const right = Math.max(...shapes.map((shape) => shape.x + shape.w))
    const bottom = Math.max(...shapes.map((shape) => shape.y + shape.h))

    return { x: left, y: top, w: right - left, h: bottom - top }
  }

  get contentBounds(): Rect | null {
    const shapes = this.objects
      .all()
      .filter((object) => object.type !== 'connector' && !this.hiddenIds.has(object.id))

    if (shapes.length === 0) {
      return null
    }

    const left = Math.min(...shapes.map((shape) => shape.x))
    const top = Math.min(...shapes.map((shape) => shape.y))
    const right = Math.max(...shapes.map((shape) => shape.x + shape.w))
    const bottom = Math.max(...shapes.map((shape) => shape.y + shape.h))

    return {
      x: left - exportPadding,
      y: top - exportPadding,
      w: right - left + exportPadding * 2,
      h: bottom - top + exportPadding * 2,
    }
  }

  get mindNodes() {
    return this.objects.all().filter(isMindNode)
  }

  get hiddenIds() {
    const hidden = hiddenBranchIds(this.mindNodes)

    if (hidden.size === 0) {
      return hidden
    }

    this.objects.all().forEach((object) => {
      const isAttached =
        object.type === 'connector' &&
        (hidden.has(object.from?.objectId ?? '') || hidden.has(object.to?.objectId ?? ''))

      if (isAttached) {
        hidden.add(object.id)
      }
    })

    return hidden
  }

  get shownIds() {
    const hidden = this.hiddenIds

    return hidden.size === 0
      ? this.objects.orderedIds
      : this.objects.orderedIds.filter((id) => !hidden.has(id))
  }

  get visibleIds() {
    if (this.isExporting) {
      return this.shownIds
    }

    const { viewport, viewportWidth, viewportHeight } = this.ui

    const start = screenToWorld({ x: -cullingMarginPx, y: -cullingMarginPx }, viewport)
    const end = screenToWorld(
      { x: viewportWidth + cullingMarginPx, y: viewportHeight + cullingMarginPx },
      viewport,
    )
    const view = { x: start.x, y: start.y, w: end.x - start.x, h: end.y - start.y }

    const isShapeVisible = (id: string | undefined) => {
      const shape = id ? this.objects.get(id) : undefined

      return shape !== undefined && rectsIntersect(view, shape)
    }

    return this.shownIds.filter((id) => {
      const object = this.objects.get(id)

      if (!object) {
        return false
      }

      if (object.type === 'connector') {
        return isShapeVisible(object.from?.objectId) || isShapeVisible(object.to?.objectId)
      }

      return rectsIntersect(view, object) || this.ui.isSelected(id)
    })
  }

  get selectedMindNode() {
    const [selected] = this.selectedObjects

    return this.selectedObjects.length === 1 && isMindNode(selected) ? selected : undefined
  }

  get selectedMindRoot() {
    const node = this.selectedMindNode

    return node ? findRoot(this.mindNodes, node.id) : undefined
  }

  get mindLayout(): MindLayout | undefined {
    const root = this.selectedMindRoot

    return root ? layoutOf(this.branchSidesOf(root.id)) : undefined
  }

  get mindRouting(): ConnectorRouting {
    const root = this.selectedMindRoot

    return root ? this.mindRoutingOf(root.id) : defaultMindRouting
  }

  get selectedMindFlow() {
    const node = this.selectedMindNode

    return node ? flowOf(this.findObject, node.id) : undefined
  }

  get selectedMindControls() {
    const node = this.selectedMindNode

    return node ? controlsFor(isMindRoot(node), this.selectedMindFlow) : []
  }

  get collapsedMindNodes() {
    return this.mindNodes.filter((node) => node.collapsed && !this.hiddenIds.has(node.id))
  }

  get votesLeft() {
    const existing = this.facilitation
      .votedObjectIds(this.userId)
      .filter((id) => this.objects.get(id) !== undefined)

    return Math.max(0, votesPerUser - existing.length)
  }

  hasVotedFor(objectId: string) {
    return this.facilitation.votedObjectIds(this.userId).includes(objectId)
  }

  get selectedStickyIds() {
    return this.ui.selectedIds.filter((id) => this.objects.get(id)?.type === 'sticky')
  }

  getViewportCenter(): Point {
    return screenToWorld(this.ui.viewportCenter, this.ui.viewport)
  }

  getViewportPoint(xFraction: number, yFraction: number): Point {
    const { viewportWidth, viewportHeight, viewport } = this.ui

    return screenToWorld({ x: viewportWidth * xFraction, y: viewportHeight * yFraction }, viewport)
  }

  getDiagramOrigin(): Point {
    return this.getViewportPoint(0.2, 0.5)
  }

  insertText(text: string) {
    if (!this.canEdit) {
      return
    }

    const origin = this.getViewportPoint(0.08, 0.12)
    const wrappedLineCount = text
      .split('\n')
      .reduce(
        (total, line) => total + Math.max(1, Math.ceil(line.length / insertedCharsPerLine)),
        0,
      )

    const [id] = createBoardObjects(
      this.doc,
      [
        {
          type: 'text',
          x: origin.x,
          y: origin.y,
          w: insertedTextWidth,
          h: wrappedLineCount * insertedLineHeight + 24,
          text,
          style: { fontSize: 16 },
        },
      ],
      this.userId,
    )

    this.undoManager.stopCapturing()
    this.ui.select(id ? [id] : [])
  }

  focusObject(objectId: string) {
    const object = this.objects.get(objectId)

    if (!object || object.type === 'connector') {
      return
    }

    this.ui.select([objectId])
    this.ui.centerOn({ x: object.x + object.w / 2, y: object.y + object.h / 2 })
  }

  get findMatchIds() {
    return this.ui.isFindOpen
      ? findMatches(
          this.objects.all().filter((object) => !this.hiddenIds.has(object.id)),
          this.ui.findQuery,
        )
      : []
  }

  get findActiveId() {
    return this.findMatchIds[this.ui.findIndex] ?? null
  }

  get findPosition() {
    return this.findMatchIds.length === 0 ? 0 : this.ui.findIndex + 1
  }

  isDimmedByFind(objectId: string) {
    return this.ui.findQuery.trim() !== '' && !this.findMatchIds.includes(objectId)
  }

  openFind() {
    this.ui.stopEditing()
    this.ui.openFind()
  }

  closeFind() {
    this.ui.closeFind()
  }

  setFindQuery(query: string) {
    this.ui.setFindQuery(query)
    this.showFindMatch()
  }

  stepFind(direction: 1 | -1) {
    this.ui.setFindIndex(stepIndex(this.ui.findIndex, this.findMatchIds.length, direction))
    this.showFindMatch()
  }

  private showFindMatch() {
    const object = this.findActiveId ? this.objects.get(this.findActiveId) : undefined

    if (object) {
      this.ui.centerOn({ x: object.x + object.w / 2, y: object.y + object.h / 2 })
    }
  }

  registerExporter(exporter: BoardExporter | null) {
    this.exporter = exporter
  }

  async exportImage(format: ExportFormat = 'png') {
    const region = this.contentBounds

    if (!region || !this.exporter || this.isExporting) {
      return
    }

    this.ui.select([])
    this.isExporting = true

    try {
      await this.exporter(region, format)
    } finally {
      runInAction(() => {
        this.isExporting = false
      })
    }
  }

  applyTemplate(templateId: string) {
    const template = templateLibrary.find(templateId)

    if (!this.canEdit || !template) {
      return
    }

    const size = templateSize(template.objects)
    const wasEmpty = this.objects.count === 0
    const origin = findFreeOrigin(this.objects.all(), this.getViewportPoint(0.1, 0.18))

    const ids = createBoardObjects(
      this.doc,
      instantiateTemplate(template.objects, origin),
      this.userId,
    )

    this.undoManager.stopCapturing()
    this.ui.setActiveTool('select')

    if (wasEmpty) {
      return
    }

    this.ui.select(ids.filter((id) => this.objects.get(id)?.type !== 'connector'))
    this.ui.centerOn({ x: origin.x + size.w / 2, y: origin.y + size.h / 2 })
    this.ui.showNotice(`${template.name} template added.`, { label: 'Undo', run: this.undo })
  }

  captureTemplate() {
    const hasSelection = this.ui.selectedIds.length > 0

    return captureTemplate(hasSelection ? this.snapshotSelection() : this.objects.all())
  }

  setBoardName(name: string) {
    this.boardName = name
  }

  onServerEvent(listener: ServerEventListener) {
    this.serverEventListeners.add(listener)

    return () => {
      this.serverEventListeners.delete(listener)
    }
  }

  updateCursor(point: Point | null) {
    const now = Date.now()

    if (point !== null && now - this.lastCursorSentAt < cursorIntervalMs) {
      return
    }

    this.lastCursorSentAt = now
    this.provider.awareness?.setLocalStateField('cursor', point)
  }

  updateDraft(points: number[] | null) {
    const now = Date.now()

    if (points !== null && now - this.lastDraftSentAt < draftIntervalMs) {
      return
    }

    this.lastDraftSentAt = now
    this.provider.awareness?.setLocalStateField(
      'draft',
      points === null ? null : { points, ...this.penStyle },
    )
  }

  get penStyle(): Omit<DraftStroke, 'points'> {
    const isHighlighter = this.ui.penMode === 'highlighter'

    return {
      color: this.ui.penColor,
      width: this.ui.penWidth * (isHighlighter ? highlighterWidthFactor : 1),
      opacity: isHighlighter ? highlighterOpacity : 1,
    }
  }

  addStroke(worldPoints: number[]) {
    const stroke = buildStroke(worldPoints)

    this.updateDraft(null)

    if (!this.canEdit || !stroke) {
      return
    }

    const { color, width, opacity } = this.penStyle

    createBoardObjects(
      this.doc,
      [{ type: 'stroke', ...stroke, style: { stroke: color, strokeWidth: width, opacity } }],
      this.userId,
    )

    this.undoManager.stopCapturing()
  }

  eraseStroke(objectId: string) {
    if (this.canEdit && this.objects.get(objectId)?.type === 'stroke') {
      removeBoardObjects(this.doc, [objectId])
    }
  }

  async addImage(file: File, point?: Point) {
    const src = await this.uploadImage(file)

    if (!src) {
      return
    }

    const size = await imageService.measure(file).catch(() => objectDefaults.image)
    const center = point ?? this.getViewportCenter()

    const [id] = createBoardObjects(
      this.doc,
      [
        {
          type: 'image',
          src,
          x: center.x - size.w / 2,
          y: center.y - size.h / 2,
          w: size.w,
          h: size.h,
        },
      ],
      this.userId,
    )

    this.undoManager.stopCapturing()
    this.ui.setActiveTool('select')
    this.ui.select(id ? [id] : [])
  }

  async replaceImage(objectId: string, file: File) {
    const src = await this.uploadImage(file)

    if (!src || this.objects.get(objectId)?.type !== 'image') {
      return
    }

    patchBoardObjects(
      this.doc,
      [{ id: objectId, changes: { src, crop: [0, 0, 1, 1] } }],
      this.userId,
    )
    this.undoManager.stopCapturing()
  }

  async downloadImage(objectId: string) {
    const src = this.objects.get(objectId)?.src

    if (!src) {
      return
    }

    await imageService.download(src).catch(() => {
      this.ui.showNotice('The image could not be downloaded.')
    })
  }

  private async uploadImage(file: File) {
    const problem = this.canEdit ? imageService.validate(file) : 'You can only view this board.'

    if (problem) {
      this.ui.showNotice(problem)

      return null
    }

    this.isUploading = true

    try {
      return await imageService.upload(this.boardId, file)
    } catch (error) {
      const isGuestBlock = getErrorStatus(error) === forbiddenStatus

      this.ui.showNotice(
        isGuestBlock
          ? 'Sign in to add images to a board.'
          : getErrorMessage(error, 'The image could not be uploaded.'),
      )

      return null
    } finally {
      runInAction(() => {
        this.isUploading = false
      })
    }
  }

  dispose() {
    this.disposers.forEach((dispose) => dispose())
    this.serverEventListeners.clear()
    this.undoManager.destroy()
    this.provider.destroy()
    void this.localCache.destroy()
    this.doc.destroy()
  }

  addObjectAt(type: ObjectType, point: Point) {
    if (!this.canEdit) {
      return
    }

    const shape = type === 'shape' ? this.ui.activeShape : undefined
    const icon = type === 'icon' ? this.ui.activeIcon : undefined
    const wire = type === 'wire' ? this.ui.activeWire : undefined
    const defaults = wire ? getWire(wire) : objectDefaults[type]

    const [id] = createBoardObjects(
      this.doc,
      [{ type, shape, icon, wire, x: point.x - defaults.w / 2, y: point.y - defaults.h / 2 }],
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

  addMindRoot(point: Point) {
    if (!this.canEdit) {
      return
    }

    const [id] = createBoardObjects(
      this.doc,
      [
        {
          type: 'shape',
          shape: 'pill',
          parentId: mindRootMarker,
          x: point.x - mindRootSize.w / 2,
          y: point.y - mindRootSize.h / 2,
          ...mindRootSize,
          text: 'Main idea',
          style: { fill: mindRootFill, fontSize: 18 },
        },
      ],
      this.userId,
    )

    this.undoManager.stopCapturing()
    this.ui.setActiveTool('select')

    if (id) {
      this.ui.startEditing(id)
    }
  }

  addMindChild(parentId: string, side?: MindSide) {
    const parent = this.objects.get(parentId)

    if (!this.canEdit || !parent || !isMindNode(parent)) {
      return
    }

    const nodes = this.mindNodes
    const root = findRoot(nodes, parentId)
    const isUnderRoot = isMindRoot(parent)
    const branchSide = isUnderRoot
      ? (side ?? nextSideFor(this.branchSidesOf(parentId)))
      : sideOf(this.findObject, parentId)
    const siblings = orderedChildren(nodes, parent, branchSide)
    const fill = isUnderRoot
      ? branchFillFor(childrenOf(nodes, parentId).length)
      : (parent.style.fill ?? '#FFFFFF')

    if (parent.collapsed) {
      patchBoardObjects(this.doc, [{ id: parentId, changes: { collapsed: false } }], this.userId)
    }

    const [id] = createBoardObjects(
      this.doc,
      [
        {
          type: 'shape',
          shape: 'pill',
          parentId,
          mindSide: isUnderRoot ? branchSide : undefined,
          ...seedPoint(parent, siblings[siblings.length - 1], flowFor(branchSide, isUnderRoot)),
          ...mindNodeSize,
          style: { fill, fontSize: 15 },
        },
      ],
      this.userId,
    )

    if (!id) {
      return
    }

    createBoardObjects(
      this.doc,
      [
        {
          type: 'connector',
          x: 0,
          y: 0,
          routing: root ? this.mindRoutingOf(root.id) : defaultMindRouting,
          arrows: 'none',
          from: { objectId: parentId, anchor: 'center' },
          to: { objectId: id, anchor: 'center' },
        },
      ],
      this.userId,
    )

    this.arrangeMindTree(id)
    this.undoManager.stopCapturing()
    this.ui.startEditing(id)
  }

  addMindSibling(nodeId: string) {
    const node = this.objects.get(nodeId)

    if (!node?.parentId || isMindRoot(node)) {
      return
    }

    this.addMindChild(node.parentId, node.mindSide)
  }

  setMindLayout(layout: MindLayout) {
    const root = this.selectedMindRoot

    if (!this.canEdit || !root) {
      return
    }

    const branches = childrenOf(this.mindNodes, root.id)
    const sides = layoutSides(branches.length, layout)

    patchBoardObjects(
      this.doc,
      branches.map((branch, index) => ({
        id: branch.id,
        changes: { mindSide: sides[index] ?? defaultMindSide },
      })),
      this.userId,
    )

    if (layout === 'down' && this.mindRoutingOf(root.id) === 'curved') {
      patchBoardObjects(
        this.doc,
        this.mindLinksOf(root.id).map((link) => ({ id: link.id, changes: { routing: 'elbow' } })),
        this.userId,
      )
    }

    this.arrangeMindTree(root.id)
    this.undoManager.stopCapturing()
  }

  setMindRouting(routing: ConnectorRouting) {
    const root = this.selectedMindRoot

    if (!this.canEdit || !root) {
      return
    }

    patchBoardObjects(
      this.doc,
      this.mindLinksOf(root.id).map((link) => ({ id: link.id, changes: { routing } })),
      this.userId,
    )
    this.undoManager.stopCapturing()
  }

  toggleMindCollapse(nodeId: string) {
    const node = this.objects.get(nodeId)

    if (!this.canEdit || !node || !isMindNode(node)) {
      return
    }

    patchBoardObjects(
      this.doc,
      [{ id: nodeId, changes: { collapsed: !node.collapsed } }],
      this.userId,
    )
    this.arrangeMindTree(nodeId)
    this.undoManager.stopCapturing()
    this.ui.select([nodeId])
  }

  mindFlowFor(nodeId: string) {
    return flowOf(this.findObject, nodeId)
  }

  countMindBranches(nodeId: string) {
    return descendantsOf(this.mindNodes, nodeId).length
  }

  routeFor(connector: BoardObject) {
    const source = connector.from ? this.objects.get(connector.from.objectId) : undefined
    const target = connector.to ? this.objects.get(connector.to.objectId) : undefined

    if (!source || !target) {
      return undefined
    }

    const flow =
      isMindNode(target) && target.parentId === source.id
        ? flowOf(this.findObject, target.id)
        : undefined

    return flow
      ? routeMindLink(source, target, connector.routing ?? defaultMindRouting, flow)
      : routeConnector(source, target, connector.routing)
  }

  startVoting() {
    this.writeFacilitation((state) => state.set('isVoting', true))
  }

  endVoting() {
    if (!this.canEdit) {
      return
    }

    const voted = this.objects
      .all()
      .filter((object) => object.type === 'sticky' && this.facilitation.countFor(object.id) > 0)

    this.writeFacilitation((state) => state.set('isVoting', false))

    patchBoardObjects(this.doc, rankByVotes(voted, this.facilitation.countFor), this.userId)
    this.undoManager.stopCapturing()
  }

  clearVotes() {
    this.writeFacilitation((_state, votes) => votes.clear())
  }

  toggleVote(objectId: string) {
    if (!this.facilitation.isVoting) {
      return
    }

    const key = voteKey(objectId, this.userId)
    const hasVoted = this.hasVotedFor(objectId)

    if (!hasVoted && this.votesLeft === 0) {
      this.ui.showNotice('You have used all your votes. Click a vote to take it back.')

      return
    }

    this.writeFacilitation((_state, votes) => {
      if (hasVoted) {
        votes.delete(key)
      } else {
        votes.set(key, true)
      }
    })
  }

  startTimer(durationMs: number) {
    this.writeFacilitation((state) => {
      state.set('timerEndsAt', Date.now() + durationMs)
      state.delete('timerPausedMs')
    })
  }

  pauseTimer() {
    const remaining = getRemainingMs(this.facilitation.timer, Date.now())

    if (remaining === null || this.facilitation.timer.pausedMs !== null) {
      return
    }

    this.writeFacilitation((state) => {
      state.set('timerPausedMs', remaining)
      state.delete('timerEndsAt')
    })
  }

  resumeTimer() {
    const { pausedMs } = this.facilitation.timer

    if (pausedMs !== null) {
      this.startTimer(pausedMs)
    }
  }

  resetTimer() {
    this.writeFacilitation((state) => {
      state.delete('timerEndsAt')
      state.delete('timerPausedMs')
    })
  }

  pickConnectorEnd(objectId: string) {
    const target = this.objects.get(objectId)

    if (!this.canEdit || !target || target.type === 'connector') {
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

    this.connectObjects(sourceId, objectId)
  }

  canConnectTo(objectId: string) {
    const target = this.objects.get(objectId)

    return (
      target !== undefined &&
      target.type !== 'connector' &&
      objectId !== this.ui.connectorSourceId &&
      !this.hiddenIds.has(objectId)
    )
  }

  finishConnectorDrag() {
    const { connectorSourceId, connectorTargetId, connectorDraftPoint } = this.ui

    if (!connectorDraftPoint) {
      return
    }

    if (connectorSourceId && connectorTargetId && this.canConnectTo(connectorTargetId)) {
      this.connectObjects(connectorSourceId, connectorTargetId)

      return
    }

    this.ui.setConnectorSource(null)
  }

  private connectObjects(sourceId: string, objectId: string) {
    if (!this.canEdit) {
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

    if (this.canEdit && object && editableTypes.includes(object.type)) {
      this.ui.startEditing(objectId)
    }
  }

  commitText(objectId: string, text: string) {
    const object = this.objects.get(objectId)

    this.ui.stopEditing()

    if (!this.canEdit || !object || object.text === text) {
      return
    }

    patchBoardObjects(this.doc, [{ id: objectId, changes: { text } }], this.userId)
    this.undoManager.stopCapturing()
  }

  toggleCheck(objectId: string, lineIndex: number) {
    const object = this.objects.get(objectId)

    if (!this.canEdit || !object) {
      return
    }

    const text = toggleCheck(object.text, lineIndex)

    if (text !== object.text) {
      patchBoardObjects(this.doc, [{ id: objectId, changes: { text } }], this.userId)
      this.undoManager.stopCapturing()
    }
  }

  selectInRect(rect: Rect, additive: boolean) {
    const hitIds = this.objects
      .all()
      .filter((object) => object.type !== 'connector' && rectsIntersect(rect, object))
      .filter((object) => !this.hiddenIds.has(object.id))
      .map((object) => object.id)

    const nextIds = additive ? [...new Set([...this.ui.selectedIds, ...hitIds])] : hitIds

    this.ui.select(nextIds)
  }

  selectAll() {
    this.ui.select(this.shownIds)
  }

  beginDrag(objectId: string) {
    if (!this.canEdit) {
      return
    }

    if (!this.ui.isSelected(objectId)) {
      this.ui.select([objectId])
    }

    const movingIds = new Set(this.ui.selectedIds)

    const mindNodes = this.objects.all().filter(isMindNode)

    this.ui.selectedIds.forEach((id) => {
      const object = this.objects.get(id)

      if (object && isContainerObject(object)) {
        this.findObjectsInside(object).forEach((insideId) => movingIds.add(insideId))
      }

      if (isMindNode(object)) {
        descendantsOf(mindNodes, id).forEach((node) => movingIds.add(node.id))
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
    this.dragState = { anchorId: objectId, origins, pending: null, lastWriteAt: 0 }
  }

  dragTo(position: Point) {
    const drag = this.dragState

    if (!drag) {
      return
    }

    drag.pending = position

    if (Date.now() - drag.lastWriteAt >= dragWriteIntervalMs) {
      this.writeDragPosition(drag)
    }
  }

  endDrag() {
    const drag = this.dragState

    if (drag) {
      this.writeDragPosition(drag)
    }

    this.dragState = null
    this.undoManager.stopCapturing()
  }

  resizeObject(objectId: string, rect: Rect) {
    if (!this.canEdit) {
      return
    }

    const changes = {
      x: rect.x,
      y: rect.y,
      w: Math.max(minObjectSize, rect.w),
      h: Math.max(minObjectSize, rect.h),
    }

    patchBoardObjects(this.doc, [{ id: objectId, changes }], this.userId)
    this.undoManager.stopCapturing()
  }

  applyStyle(changes: ObjectStyle) {
    if (!this.canEdit || this.selectedObjects.length === 0) {
      return
    }

    const patches = this.selectedObjects.map((object) => ({
      id: object.id,
      changes: { style: { ...object.style, ...changes } },
    }))

    patchBoardObjects(this.doc, patches, this.userId)
    this.undoManager.stopCapturing()
  }

  cropImage(objectId: string, crop: CropRect) {
    const image = this.objects.get(objectId)

    if (!this.canEdit || !image || image.type !== 'image') {
      return
    }

    const box = applyCropToBox(image, readCrop(image.crop), crop)

    patchBoardObjects(this.doc, [{ id: objectId, changes: { ...box, crop } }], this.userId)
    this.undoManager.stopCapturing()
  }

  applyConnectorOptions(changes: Pick<ObjectChanges, 'routing' | 'arrows'>) {
    const connectors = this.selectedObjects.filter((object) => object.type === 'connector')

    if (!this.canEdit || connectors.length === 0) {
      return
    }

    patchBoardObjects(
      this.doc,
      connectors.map((connector) => ({ id: connector.id, changes })),
      this.userId,
    )
    this.undoManager.stopCapturing()
  }

  deleteSelected() {
    if (!this.canEdit || !this.ui.hasSelection) {
      return
    }

    const mindNodes = this.objects.all().filter(isMindNode)
    const branchIds = this.ui.selectedIds.flatMap((id) =>
      descendantsOf(mindNodes, id).map((node) => node.id),
    )

    removeBoardObjects(this.doc, [...new Set([...this.ui.selectedIds, ...branchIds])])
    this.undoManager.stopCapturing()
    this.ui.clearSelection()
  }

  copySelected() {
    this.clipboard = this.snapshotSelection()
  }

  paste() {
    if (!this.canEdit) {
      return
    }

    this.insertCopies(this.clipboard)

    this.clipboard = this.clipboard.map((object) => ({
      ...object,
      x: object.x + pasteOffset,
      y: object.y + pasteOffset,
    }))
  }

  duplicateSelected() {
    if (!this.canEdit) {
      return
    }

    this.insertCopies(this.snapshotSelection())
  }

  undo() {
    if (!this.canEdit) {
      return
    }

    this.ui.stopEditing()
    this.undoManager.undo()
  }

  redo() {
    if (!this.canEdit) {
      return
    }

    this.ui.stopEditing()
    this.undoManager.redo()
  }

  private findObject = (id: string) => this.objects.get(id)

  private branchSidesOf(rootId: string) {
    return childrenOf(this.mindNodes, rootId).map((branch) => branch.mindSide ?? defaultMindSide)
  }

  private mindLinksOf(rootId: string) {
    const nodes = this.mindNodes
    const treeIds = new Set(descendantsOf(nodes, rootId).map((node) => node.id))

    return this.objects.all().filter((object) => {
      const target = object.to ? this.objects.get(object.to.objectId) : undefined

      return (
        object.type === 'connector' &&
        target !== undefined &&
        treeIds.has(target.id) &&
        target.parentId === object.from?.objectId
      )
    })
  }

  private mindRoutingOf(rootId: string): ConnectorRouting {
    const [link] = this.mindLinksOf(rootId)

    return link?.routing ?? defaultMindRouting
  }

  private arrangeMindTree(nodeId: string) {
    const nodes = this.mindNodes
    const root = findRoot(nodes, nodeId)

    if (!root) {
      return
    }

    const patches: ObjectPatch[] = []

    layoutTree(nodes, root.id).forEach((position, id) => {
      const node = this.objects.get(id)

      if (node && (node.x !== position.x || node.y !== position.y)) {
        patches.push({ id, changes: position })
      }
    })

    patchBoardObjects(this.doc, patches, this.userId)
  }

  private writeFacilitation(
    work: (state: ReturnType<typeof getStateMap>, votes: ReturnType<typeof getVotesMap>) => void,
  ) {
    if (!this.canEdit) {
      return
    }

    this.doc.transact(() => {
      work(getStateMap(this.doc), getVotesMap(this.doc))
    }, facilitationOrigin)
  }

  private markLoaded() {
    this.isLoaded = true
  }

  private writeDragPosition(drag: DragState) {
    const anchorOrigin = drag.origins.get(drag.anchorId)

    if (!anchorOrigin || !drag.pending) {
      return
    }

    const dx = drag.pending.x - anchorOrigin.x
    const dy = drag.pending.y - anchorOrigin.y

    const patches: ObjectPatch[] = [...drag.origins.entries()].map(([id, origin]) => ({
      id,
      changes: { x: origin.x + dx, y: origin.y + dy },
    }))

    drag.pending = null
    drag.lastWriteAt = Date.now()

    patchBoardObjects(this.doc, patches, this.userId)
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

      return (
        fromId !== undefined && toId !== undefined && selected.has(fromId) && selected.has(toId)
      )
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
      shape: object.shape,
      icon: object.icon,
      src: object.src,
      points: object.points,
      wire: object.wire,
      crop: object.crop,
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
          text: object.text,
          style: object.style,
          routing: object.routing,
          arrows: object.arrows,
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
