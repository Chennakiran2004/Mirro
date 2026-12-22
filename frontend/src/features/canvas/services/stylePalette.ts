import { theme } from '@/shared/theme'
import type { ObjectType, TextAlign } from '@/shared/types/boardObject'

export type Swatch = {
  label: string
  value: string
}

const { sticky } = theme.colors

export const fillSwatches: Swatch[] = [
  { label: 'White', value: '#FFFFFF' },
  { label: 'Yellow', value: sticky.yellow },
  { label: 'Pink', value: sticky.pink },
  { label: 'Blue', value: sticky.blue },
  { label: 'Green', value: sticky.green },
  { label: 'Orange', value: '#FFB37A' },
  { label: 'Purple', value: '#D0BFFF' },
  { label: 'Grey', value: '#E9E9E9' },
]

export const strokeSwatches: Swatch[] = [
  { label: 'Black', value: theme.colors.ink },
  { label: 'Grey', value: '#767676' },
  { label: 'Orange', value: theme.colors.accent },
  { label: 'Red', value: '#C2261D' },
  { label: 'Blue', value: '#2456C9' },
  { label: 'Green', value: '#1E7B46' },
  { label: 'Purple', value: '#8A3FC4' },
  { label: 'Teal', value: '#0B7A6C' },
]

export const fontSizes = [12, 14, 16, 20, 24, 32, 40]

export const defaultFontSize = 16

export const textAligns: Array<{ value: TextAlign; label: string }> = [
  { value: 'left', label: 'Align left' },
  { value: 'center', label: 'Align centre' },
  { value: 'right', label: 'Align right' },
]

export const fillableTypes: ObjectType[] = ['sticky', 'rect', 'ellipse', 'shape']

export const strokableTypes: ObjectType[] = [
  'sticky',
  'rect',
  'ellipse',
  'shape',
  'frame',
  'connector',
]

export const textTypes: ObjectType[] = ['sticky', 'rect', 'ellipse', 'shape', 'text', 'frame']

export const alignableTypes: ObjectType[] = ['sticky', 'rect', 'ellipse', 'shape', 'text']

export const defaultAlignFor = (type: ObjectType): TextAlign =>
  type === 'sticky' || type === 'text' ? 'left' : 'center'

export const stepFontSize = (current: number, direction: 1 | -1) => {
  const nearest = fontSizes.reduce((best, size) =>
    Math.abs(size - current) < Math.abs(best - current) ? size : best,
  )
  const index = fontSizes.indexOf(nearest) + direction

  return fontSizes[Math.max(0, Math.min(fontSizes.length - 1, index))] ?? current
}
