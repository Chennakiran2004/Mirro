import type Konva from 'konva'

import type { Rect, Viewport } from './geometry'
import { buildImagePdf, pageSizeFor } from './pdfDocument'

export type ExportFormat = 'png' | 'pdf'

const jpegQuality = 0.92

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

const toBlob = (canvas: HTMLCanvasElement, type: string, quality?: number) =>
  new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, type, quality)
  })

const toPdf = async (canvas: HTMLCanvasElement, region: Rect) => {
  const jpeg = await toBlob(canvas, 'image/jpeg', jpegQuality)

  if (!jpeg) {
    return null
  }

  const bytes = buildImagePdf(
    new Uint8Array(await jpeg.arrayBuffer()),
    canvas.width,
    canvas.height,
    pageSizeFor(region.w, region.h),
  )

  return new Blob([bytes], { type: 'application/pdf' })
}

export const waitForPaint = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  })

export const exportStageRegion = async (
  stage: Konva.Stage,
  region: Rect,
  viewport: Viewport,
  boardName: string,
  format: ExportFormat = 'png',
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

  const blob = format === 'pdf' ? await toPdf(output, region) : await toBlob(output, 'image/png')

  if (!blob) {
    return false
  }

  download(blob, `${sanitizeFileName(boardName)}.${format}`)

  return true
}
