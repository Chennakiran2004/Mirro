import { theme } from '@/shared/theme'

import type { NewObjectInput } from './boardDocument'
import type { Point } from './geometry'

export type BoardTemplateId = 'retro' | 'brainstorm' | 'kanban'

export type BoardTemplate = {
  id: BoardTemplateId
  name: string
  description: string
  build: (origin: Point) => NewObjectInput[]
}

type Column = {
  title: string
  fill: string
  notes: string[]
}

const noteWidth = 160

const noteHeight = 120

const noteGap = 20

const framePadding = 24

const frameLabelSpace = 20

const columnGap = 60

const { sticky } = theme.colors

const buildColumns = (
  origin: Point,
  columns: Column[],
  notesPerRow: number,
  rows: number,
): NewObjectInput[] => {
  const columnWidth = notesPerRow * noteWidth + (notesPerRow - 1) * noteGap + framePadding * 2
  const columnHeight = rows * noteHeight + (rows - 1) * noteGap + framePadding * 2 + frameLabelSpace

  return columns.flatMap((column, columnIndex) => {
    const left = origin.x + columnIndex * (columnWidth + columnGap)

    const frame: NewObjectInput = {
      type: 'frame',
      x: left,
      y: origin.y,
      w: columnWidth,
      h: columnHeight,
      text: column.title,
    }

    const notes = column.notes.map<NewObjectInput>((text, noteIndex) => ({
      type: 'sticky',
      x: left + framePadding + (noteIndex % notesPerRow) * (noteWidth + noteGap),
      y:
        origin.y +
        framePadding +
        frameLabelSpace +
        Math.floor(noteIndex / notesPerRow) * (noteHeight + noteGap),
      w: noteWidth,
      h: noteHeight,
      text,
      style: { fill: column.fill },
    }))

    return [frame, ...notes]
  })
}

const buildRetro = (origin: Point) =>
  buildColumns(
    origin,
    [
      {
        title: 'Went well',
        fill: sticky.green,
        notes: ['What worked?', 'What should we keep doing?'],
      },
      {
        title: 'To improve',
        fill: sticky.pink,
        notes: ['What slowed us down?', 'What was confusing?'],
      },
      { title: 'Next actions', fill: sticky.blue, notes: ['What will we change?', 'Who owns it?'] },
    ],
    2,
    2,
  )

const buildKanban = (origin: Point) =>
  buildColumns(
    origin,
    [
      { title: 'To do', fill: sticky.yellow, notes: ['First task', 'Second task', 'Third task'] },
      { title: 'In progress', fill: sticky.blue, notes: ['Task being worked on'] },
      { title: 'Done', fill: sticky.green, notes: ['Finished task'] },
    ],
    1,
    3,
  )

const brainstormPrompts = [
  'Idea one',
  'Idea two',
  'Idea three',
  'Idea four',
  'Idea five',
  'Idea six',
]

const brainstormFills = [
  sticky.yellow,
  sticky.pink,
  sticky.blue,
  sticky.green,
  sticky.yellow,
  sticky.pink,
]

const buildBrainstorm = (origin: Point): NewObjectInput[] => {
  const topicWidth = 260
  const topicHeight = 110
  const ringWidth = 760
  const ringHeight = 420
  const centerX = origin.x + ringWidth / 2
  const centerY = origin.y + ringHeight / 2 + noteHeight / 2

  const topic: NewObjectInput = {
    type: 'shape',
    shape: 'ellipse',
    x: centerX - topicWidth / 2,
    y: centerY - topicHeight / 2,
    w: topicWidth,
    h: topicHeight,
    text: 'Topic',
  }

  const notes = brainstormPrompts.map<NewObjectInput>((text, index) => {
    const angle = (index / brainstormPrompts.length) * Math.PI * 2 - Math.PI / 2

    return {
      type: 'sticky',
      x: centerX + Math.cos(angle) * (ringWidth / 2) - noteWidth / 2,
      y: centerY + Math.sin(angle) * (ringHeight / 2 + 60) - noteHeight / 2,
      w: noteWidth,
      h: noteHeight,
      text,
      style: { fill: brainstormFills[index] },
    }
  })

  return [topic, ...notes]
}

export const boardTemplates: BoardTemplate[] = [
  {
    id: 'retro',
    name: 'Retrospective',
    description: 'Went well, to improve, next actions',
    build: buildRetro,
  },
  {
    id: 'brainstorm',
    name: 'Brainstorm',
    description: 'A topic with ideas around it',
    build: buildBrainstorm,
  },
  { id: 'kanban', name: 'Kanban', description: 'To do, in progress, done', build: buildKanban },
]
