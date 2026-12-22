import type Konva from 'konva'

import type { Rect, Viewport } from './geometry'

const maxOutputSide = 8000

const targetScale = 2

const background = '#FFFFFF'

const sanitizeFileName = (name: string) => name.replace(/[^\p{L}\p{N} _-]+/gu, '').trim() || 'board'

const download = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = fileName
  link.click()

  URL.revokeObjectURL(url)
}

const toBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/png')
  })

export const waitForPaint = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  })

export const exportStageRegion = async (
  stage: Konva.Stage,
  region: Rect,
  viewport: Viewport,
  boardName: string,
) => {
  const longestSide = Math.max(region.w, region.h)
  const scale = Math.min(targetScale, maxOutputSide / longestSide)

  const content = stage.toCanvas({
    x: region.x * viewport.zoom + viewport.panX,
    y: region.y * viewport.zoom + viewport.panY,
    width: region.w * viewport.zoom,
    height: region.h * viewport.zoom,
    pixelRatio: scale / viewport.zoom,
  })

  const output = document.createElement('canvas')

  output.width = content.width
  output.height = content.height

  const context = output.getContext('2d')

  if (!context) {
    return false
  }

  context.fillStyle = background
  context.fillRect(0, 0, output.width, output.height)
  context.drawImage(content, 0, 0)

  const blob = await toBlob(output)

  if (!blob) {
    return false
  }

  download(blob, `${sanitizeFileName(boardName)}.png`)

  return true
}
