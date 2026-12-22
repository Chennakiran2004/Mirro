import { makeAutoObservable } from 'mobx'

import { zoomLimits } from '../services/toolCatalog'
import type { ToolId } from '../services/toolCatalog'

const clampZoom = (value: number) => {
  const clamped = Math.min(zoomLimits.max, Math.max(zoomLimits.min, value))

  return Math.round(clamped * 100) / 100
}

export class CanvasUiStore {
  activeTool: ToolId = 'select'

  zoom = 1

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

  setActiveTool(tool: ToolId) {
    this.activeTool = tool
  }

  zoomIn() {
    this.zoom = clampZoom(this.zoom + zoomLimits.step)
  }

  zoomOut() {
    this.zoom = clampZoom(this.zoom - zoomLimits.step)
  }

  resetZoom() {
    this.zoom = 1
  }
}
