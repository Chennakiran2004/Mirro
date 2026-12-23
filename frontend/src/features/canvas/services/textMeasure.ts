import { theme } from '@/shared/theme'

import type { Measure, RichRun } from './richText'

let context: CanvasRenderingContext2D | null = null

const getContext = () => {
  context ??= document.createElement('canvas').getContext('2d')

  return context
}

export const toFontStyle = (run: Pick<RichRun, 'bold' | 'italic'>) => {
  if (run.bold && run.italic) {
    return 'italic bold'
  }

  if (run.bold) {
    return 'bold'
  }

  return run.italic ? 'italic' : 'normal'
}

export const measureRun: Measure = (text, run, fontSize) => {
  const canvas = getContext()

  if (!canvas) {
    return text.length * fontSize * 0.55
  }

  canvas.font = `${toFontStyle(run)} ${fontSize}px ${theme.fonts.body}`

  return canvas.measureText(text).width
}
