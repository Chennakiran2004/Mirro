import { randomBytes } from 'node:crypto'

import type * as Y from 'yjs'

import { env } from '../config/env'
import { hashPassword } from '../shared/auth/passwords'
import { prisma } from '../shared/db/prisma'

import type { CreateBoardObjectInput } from '../shared/schemas/boardObject'

import { createObject, listObjects } from './boardObjects'
import { boardWriter } from './boardWriter'

const demoOwnerEmail = 'demo-owner@mirro.local'

const seedAuthor = 'demo-seed'

const originX = 110

const originY = 90

const noteWidth = 160

const noteHeight = 120

const noteGap = 20

const framePadding = 24

const frameLabelSpace = 20

const columnGap = 60

type Column = {
  title: string
  fill: string
  notes: string[]
}

const columns: Column[] = [
  {
    title: 'Went well',
    fill: '#8CE99A',
    notes: [
      'Real-time sync feels instant',
      'Offline edits merged cleanly',
      'Clear roles for every board',
      'Demo ran without a hitch',
    ],
  },
  {
    title: 'To improve',
    fill: '#FF8FAB',
    notes: [
      'Onboarding takes too long',
      'Too many steps to sign up',
      'Large boards need faster search',
      'Mobile toolbar is cramped',
    ],
  },
  {
    title: 'Next actions',
    fill: '#74C0FC',
    notes: [
      'Shorten the sign-up form',
      'Add a welcome tutorial',
      'Profile the canvas on big boards',
      'Review the plan on Friday',
    ],
  },
]

const flowSteps = ['Brainstorm', 'Cluster with AI', 'Decide', 'Summarise']

const columnWidth = noteWidth * 2 + noteGap + framePadding * 2

const columnHeight = noteHeight * 2 + noteGap + framePadding * 2 + frameLabelSpace

type SeedInput = Omit<CreateBoardObjectInput, 'text' | 'style'> &
  Partial<Pick<CreateBoardObjectInput, 'text' | 'style'>>

const addObject = (doc: Y.Doc, input: SeedInput) =>
  createObject(
    doc,
    { text: '', style: {}, ...input, x: input.x + originX, y: input.y + originY },
    seedAuthor,
  )

const seedColumn = (doc: Y.Doc, column: Column, index: number) => {
  const left = index * (columnWidth + columnGap)

  addObject(doc, {
    type: 'frame',
    x: left,
    y: 0,
    w: columnWidth,
    h: columnHeight,
    text: column.title,
  })

  column.notes.forEach((text, noteIndex) => {
    addObject(doc, {
      type: 'sticky',
      x: left + framePadding + (noteIndex % 2) * (noteWidth + noteGap),
      y: framePadding + frameLabelSpace + Math.floor(noteIndex / 2) * (noteHeight + noteGap),
      w: noteWidth,
      h: noteHeight,
      text,
      style: { fill: column.fill },
    })
  })
}

const seedFlow = (doc: Y.Doc) => {
  const top = columnHeight + 100
  const stepWidth = 200
  const stepGap = 90

  const steps = flowSteps.map((text, index) =>
    addObject(doc, {
      type: 'shape',
      shape: index === 0 ? 'ellipse' : 'rounded',
      x: index * (stepWidth + stepGap),
      y: top,
      w: stepWidth,
      h: 70,
      text,
    }),
  )

  steps.slice(1).forEach((step, index) => {
    const previous = steps[index]

    if (previous) {
      addObject(doc, {
        type: 'connector',
        x: 0,
        y: 0,
        w: 0,
        h: 0,
        from: { objectId: previous.id, anchor: 'right' },
        to: { objectId: step.id, anchor: 'left' },
      })
    }
  })

  addObject(doc, {
    type: 'text',
    x: 0,
    y: top - 50,
    w: 520,
    h: 36,
    text: 'How a session runs on Mirro',
  })
}

export const ensureDemoBoard = async () => {
  const existing = await prisma.board.findUnique({ where: { id: env.DEMO_BOARD_ID } })

  if (existing) {
    return
  }

  const owner = await prisma.user.upsert({
    where: { email: demoOwnerEmail },
    update: {},
    create: {
      email: demoOwnerEmail,
      name: 'Mirro',
      passwordHash: await hashPassword(randomBytes(32).toString('hex')),
    },
  })

  await prisma.board.create({
    data: { id: env.DEMO_BOARD_ID, name: 'Demo board', ownerId: owner.id },
  })
}

export const seedDemoBoard = async () => {
  await boardWriter.transact(env.DEMO_BOARD_ID, (doc) => {
    const isSeeded = listObjects(doc).some((object) => object.createdBy === seedAuthor)

    if (isSeeded) {
      return
    }

    columns.forEach((column, index) => seedColumn(doc, column, index))
    seedFlow(doc)
  })
}
