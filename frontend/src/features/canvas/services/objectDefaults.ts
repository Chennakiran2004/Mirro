import type { ObjectStyle, ObjectType } from '@/shared/types/boardObject'
import { theme } from '@/shared/theme'

type ObjectDefaults = {
  w: number
  h: number
  text: string
  style: ObjectStyle
}

export const minObjectSize = 24

export const objectDefaults: Record<ObjectType, ObjectDefaults> = {
  sticky: {
    w: 160,
    h: 120,
    text: '',
    style: { fill: theme.colors.sticky.yellow, stroke: theme.colors.ink, fontSize: 16 },
  },
  rect: {
    w: 180,
    h: 96,
    text: '',
    style: { fill: theme.colors.paper, stroke: theme.colors.ink, fontSize: 16 },
  },
  ellipse: {
    w: 180,
    h: 96,
    text: '',
    style: { fill: theme.colors.paper, stroke: theme.colors.ink, fontSize: 16 },
  },
  shape: {
    w: 180,
    h: 96,
    text: '',
    style: { fill: theme.colors.paper, stroke: theme.colors.ink, fontSize: 16 },
  },
  icon: {
    w: 56,
    h: 56,
    text: '',
    style: { stroke: theme.colors.ink },
  },
  text: {
    w: 220,
    h: 40,
    text: 'Text',
    style: { fill: theme.colors.ink, fontSize: 20 },
  },
  frame: {
    w: 480,
    h: 320,
    text: 'Frame',
    style: { stroke: theme.colors.ink, fontSize: 14 },
  },
  image: {
    w: 320,
    h: 240,
    text: '',
    style: {},
  },
  stroke: {
    w: 1,
    h: 1,
    text: '',
    style: { stroke: theme.colors.ink, strokeWidth: 4 },
  },
  wire: {
    w: 140,
    h: 44,
    text: '',
    style: { stroke: theme.colors.ink, fontSize: 14 },
  },
  connector: {
    w: 0,
    h: 0,
    text: '',
    style: { stroke: theme.colors.ink },
  },
}

export const editableTypes: ObjectType[] = [
  'sticky',
  'rect',
  'ellipse',
  'shape',
  'text',
  'frame',
  'connector',
  'wire',
]

export const editOnCreateTypes: ObjectType[] = ['sticky', 'text']
