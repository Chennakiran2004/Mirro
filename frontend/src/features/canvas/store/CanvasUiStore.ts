import { makeAutoObservable } from 'mobx'

import type { Point, Viewport } from '../services/geometry'
import { zoomLimits } from '../services/toolCatalog'
import type { ShapeKind, WireKind } from '@/shared/types/boardObject'

import { defaultIconName } from '../services/iconLibrary'
import { defaultPenColor, defaultPenWidth } from '../services/penCatalog'
import type { PenMode } from '../services/penCatalog'
import type { ToolId } from '../services/toolCatalog'
import { defaultWireKind } from '../services/wireCatalog'

const clampZoom = (value: number) => {
  const clamped = Math.min(zoomLimits.max, Math.max(zoomLimits.min, value))

  return Math.round(clamped * 100) / 100
}

export type NoticeAction = {
  label: string
  run: () => void
}

export type BoardPanel = 'history' | 'comments' | 'ai'

export class CanvasUiStore {
  activeTool: ToolId = 'select'

  activeShape: ShapeKind = 'rectangle'

  isShapePickerOpen = false

  activeIcon = defaultIconName

  isIconPickerOpen = false

  penColor: string = defaultPenColor

  penWidth = defaultPenWidth

  penMode: PenMode = 'pen'

  isPenPickerOpen = false

  activeWire: WireKind = defaultWireKind

  isWirePickerOpen = false

  isTemplateGalleryOpen = false

  isShortcutsOpen = false

  isFindOpen = false

  findQuery = ''

  findIndex = 0

  cropId: string | null = null

  notice: string | null = null

  noticeAction: NoticeAction | null = null

  zoom = 1

  panX = 0

  panY = 0

  viewportWidth = 0

  viewportHeight = 0

  selectedIds: string[] = []

  editingId: string | null = null

  connectorSourceId: string | null = null

  connectorDraftPoint: Point | null = null

  connectorTargetId: string | null = null

  activePanel: BoardPanel | null = null

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true })
  }

  get zoomPercent() {
    return Math.round(this.zoom * 100)
  }

  get canZoomIn() {
    return this.zoom < zoomLimits.max
  }

  get canZoomOut() {
    return this.zoom > zoomLimits.min
  }

  get viewport(): Viewport {
    return { zoom: this.zoom, panX: this.panX, panY: this.panY }
  }

  get viewportCenter(): Point {
    return { x: this.viewportWidth / 2, y: this.viewportHeight / 2 }
  }

  get hasSelection() {
    return this.selectedIds.length > 0
  }

  isSelected(id: string) {
    return this.selectedIds.includes(id)
  }

  setActiveTool(tool: ToolId) {
    this.activeTool = tool
    this.connectorSourceId = null
    this.clearConnectorDraft()
    this.isShapePickerOpen = false
    this.isIconPickerOpen = false
    this.isPenPickerOpen = tool === 'pen'
    this.isWirePickerOpen = false
  }

  toggleWirePicker() {
    const isOpening = !this.isWirePickerOpen

    this.setActiveTool('wire')
    this.isWirePickerOpen = isOpening
  }

  pickWire(kind: WireKind) {
    this.setActiveTool('wire')
    this.activeWire = kind
  }

  togglePenPicker() {
    const isOpening = this.activeTool !== 'pen' || !this.isPenPickerOpen

    this.setActiveTool('pen')
    this.isPenPickerOpen = isOpening
  }

  setPenColor(color: string) {
    this.penColor = color

    if (this.penMode === 'eraser') {
      this.penMode = 'pen'
    }
  }

  setPenWidth(width: number) {
    this.penWidth = width
  }

  setPenMode(mode: PenMode) {
    this.penMode = mode
  }

  openShortcuts() {
    this.isShortcutsOpen = true
  }

  closeShortcuts() {
    this.isShortcutsOpen = false
  }

  openFind() {
    this.isFindOpen = true
  }

  closeFind() {
    this.isFindOpen = false
    this.findQuery = ''
    this.findIndex = 0
  }

  setFindQuery(query: string) {
    this.findQuery = query
    this.findIndex = 0
  }

  setFindIndex(index: number) {
    this.findIndex = index
  }

  openCrop(objectId: string) {
    this.cropId = objectId
  }

  closeCrop() {
    this.cropId = null
  }

  openTemplateGallery() {
    this.isTemplateGalleryOpen = true
  }

  closeTemplateGallery() {
    this.isTemplateGalleryOpen = false
  }

  showNotice(message: string, action: NoticeAction | null = null) {
    this.notice = message
    this.noticeAction = action
  }

  clearNotice() {
    this.notice = null
    this.noticeAction = null
  }

  toggleShapePicker() {
    const isOpening = !this.isShapePickerOpen

    this.setActiveTool('shape')
    this.isShapePickerOpen = isOpening
  }

  toggleIconPicker() {
    const isOpening = !this.isIconPickerOpen

    this.setActiveTool('icon')
    this.isIconPickerOpen = isOpening
  }

  pickIcon(name: string) {
    this.setActiveTool('icon')
    this.activeIcon = name
  }

  pickShape(kind: ShapeKind) {
    this.setActiveTool('shape')
    this.activeShape = kind
  }

  setViewportSize(width: number, height: number) {
    this.viewportWidth = width
    this.viewportHeight = height
  }

  togglePanel(panel: BoardPanel) {
    this.activePanel = this.activePanel === panel ? null : panel
  }

  openPanel(panel: BoardPanel) {
    this.activePanel = panel
  }

  closePanel() {
    this.activePanel = null
  }

  centerOn(point: Point) {
    const center = this.viewportCenter

    this.panX = center.x - point.x * this.zoom
    this.panY = center.y - point.y * this.zoom
  }

  panBy(dx: number, dy: number) {
    this.panX += dx
    this.panY += dy
  }

  zoomAt(anchor: Point, nextZoom: number) {
    const zoom = clampZoom(nextZoom)
    const worldX = (anchor.x - this.panX) / this.zoom
    const worldY = (anchor.y - this.panY) / this.zoom

    this.zoom = zoom
    this.panX = anchor.x - worldX * zoom
    this.panY = anchor.y - worldY * zoom
  }

  zoomIn() {
    this.zoomAt(this.viewportCenter, this.zoom + zoomLimits.step)
  }

  zoomOut() {
    this.zoomAt(this.viewportCenter, this.zoom - zoomLimits.step)
  }

  resetZoom() {
    this.zoomAt(this.viewportCenter, 1)
  }

  select(ids: string[]) {
    this.selectedIds = ids
  }

  toggleSelected(id: string) {
    this.selectedIds = this.isSelected(id)
      ? this.selectedIds.filter((selectedId) => selectedId !== id)
      : [...this.selectedIds, id]
  }

  clearSelection() {
    this.selectedIds = []
  }

  startEditing(id: string) {
    this.editingId = id
    this.selectedIds = [id]
  }

  stopEditing() {
    this.editingId = null
  }

  setConnectorSource(id: string | null) {
    this.connectorSourceId = id

    if (id === null) {
      this.clearConnectorDraft()
    }
  }

  setConnectorDraft(point: Point, targetId: string | null) {
    this.connectorDraftPoint = point
    this.connectorTargetId = targetId
  }

  clearConnectorDraft() {
    this.connectorDraftPoint = null
    this.connectorTargetId = null
  }

  dropMissing(existingIds: Set<string>) {
    if (this.selectedIds.some((id) => !existingIds.has(id))) {
      this.selectedIds = this.selectedIds.filter((id) => existingIds.has(id))
    }

    if (this.editingId && !existingIds.has(this.editingId)) {
      this.editingId = null
    }

    if (this.connectorSourceId && !existingIds.has(this.connectorSourceId)) {
      this.connectorSourceId = null
      this.clearConnectorDraft()
    }
  }
}
