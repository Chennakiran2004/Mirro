import { theme } from '@/shared/theme'
import type { ConnectorRouting, ShapeKind, WireKind } from '@/shared/types/boardObject'
import type { TemplateObject } from '@/shared/types/templateObject'

export type TemplateCategory = 'meetings' | 'brainstorming' | 'planning' | 'diagrams' | 'wireframes'

export type BoardTemplate = {
  id: string
  name: string
  description: string
  category: TemplateCategory
  build: () => TemplateObject[]
}

type Column = {
  title: string
  fill: string
  notes: string[]
}

export const templateCategories: Array<{ id: TemplateCategory; label: string }> = [
  { id: 'meetings', label: 'Meetings' },
  { id: 'brainstorming', label: 'Brainstorming' },
  { id: 'planning', label: 'Planning' },
  { id: 'diagrams', label: 'Diagrams' },
  { id: 'wireframes', label: 'Wireframes' },
]

const { sticky } = theme.colors

const noteWidth = 160

const noteHeight = 120

const noteGap = 20

const framePadding = 24

const frameLabelSpace = 20

const columnGap = 60

const mindRootFill = '#FFB37A'

const note = (x: number, y: number, text: string, fill: string): TemplateObject => ({
  type: 'sticky',
  x,
  y,
  w: noteWidth,
  h: noteHeight,
  text,
  style: { fill },
})

const buildColumns = (columns: Column[], notesPerRow: number, rows: number): TemplateObject[] => {
  const columnWidth = notesPerRow * noteWidth + (notesPerRow - 1) * noteGap + framePadding * 2
  const columnHeight = rows * noteHeight + (rows - 1) * noteGap + framePadding * 2 + frameLabelSpace

  return columns.flatMap((column, columnIndex) => {
    const left = columnIndex * (columnWidth + columnGap)

    const frame: TemplateObject = {
      type: 'frame',
      x: left,
      y: 0,
      w: columnWidth,
      h: columnHeight,
      text: column.title,
    }

    const notes = column.notes.map((text, noteIndex) =>
      note(
        left + framePadding + (noteIndex % notesPerRow) * (noteWidth + noteGap),
        framePadding +
          frameLabelSpace +
          Math.floor(noteIndex / notesPerRow) * (noteHeight + noteGap),
        text,
        column.fill,
      ),
    )

    return [frame, ...notes]
  })
}

const buildQuadrants = (quadrants: Column[]): TemplateObject[] => {
  const width = 2 * noteWidth + noteGap + framePadding * 2
  const height = noteHeight + framePadding * 2 + frameLabelSpace

  return quadrants.flatMap((quadrant, index) => {
    const left = (index % 2) * (width + columnGap)
    const top = Math.floor(index / 2) * (height + columnGap)

    return [
      {
        type: 'frame',
        x: left,
        y: top,
        w: width,
        h: height,
        text: quadrant.title,
      } as TemplateObject,
      ...quadrant.notes.map((text, noteIndex) =>
        note(
          left + framePadding + noteIndex * (noteWidth + noteGap),
          top + framePadding + frameLabelSpace,
          text,
          quadrant.fill,
        ),
      ),
    ]
  })
}

const buildRetro = () =>
  buildColumns(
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

const buildStandup = () =>
  buildColumns(
    [
      { title: 'Yesterday', fill: sticky.yellow, notes: ['What I finished', 'What I finished'] },
      { title: 'Today', fill: sticky.blue, notes: ['What I will do', 'What I will do'] },
      { title: 'Blockers', fill: sticky.pink, notes: ['What is in my way'] },
    ],
    1,
    2,
  )

const buildIcebreaker = (): TemplateObject[] => [
  {
    type: 'text',
    x: 0,
    y: 0,
    w: 700,
    h: 44,
    text: 'Icebreaker: add your name and one answer',
    style: { fontSize: 24 },
  },
  ...[
    'A place you want to visit',
    'A food you could eat every day',
    'A skill you want to learn',
    'The best thing this week',
  ].map((prompt, index) => ({
    type: 'frame' as const,
    x: index * 260,
    y: 80,
    w: 230,
    h: 320,
    text: prompt,
  })),
  ...[sticky.yellow, sticky.pink, sticky.blue, sticky.green].map((fill, index) =>
    note(index * 260 + 35, 130, 'Name: answer', fill),
  ),
]

const buildKanban = () =>
  buildColumns(
    [
      { title: 'To do', fill: sticky.yellow, notes: ['First task', 'Second task', 'Third task'] },
      { title: 'In progress', fill: sticky.blue, notes: ['Task being worked on'] },
      { title: 'Done', fill: sticky.green, notes: ['Finished task'] },
    ],
    1,
    3,
  )

const buildRoadmap = () =>
  buildColumns(
    [
      {
        title: 'Now',
        fill: sticky.green,
        notes: ['In progress this month', 'In progress this month'],
      },
      {
        title: 'Next',
        fill: sticky.blue,
        notes: ['Planned for next quarter', 'Planned for next quarter'],
      },
      { title: 'Later', fill: sticky.yellow, notes: ['An idea for the future'] },
    ],
    1,
    2,
  )

const buildSwot = () =>
  buildQuadrants([
    { title: 'Strengths', fill: sticky.green, notes: ['What we do well'] },
    { title: 'Weaknesses', fill: sticky.pink, notes: ['Where we fall short'] },
    { title: 'Opportunities', fill: sticky.blue, notes: ['What we could use'] },
    { title: 'Threats', fill: sticky.yellow, notes: ['What could hurt us'] },
  ])

const buildPriorityMatrix = () =>
  buildQuadrants([
    { title: 'Urgent and important: do first', fill: sticky.pink, notes: ['Task'] },
    { title: 'Important, not urgent: schedule', fill: sticky.blue, notes: ['Task'] },
    { title: 'Urgent, not important: delegate', fill: sticky.yellow, notes: ['Task'] },
    { title: 'Neither: drop', fill: '#E9E9E9', notes: ['Task'] },
  ])

const brainstormFills = [
  sticky.yellow,
  sticky.pink,
  sticky.blue,
  sticky.green,
  sticky.yellow,
  sticky.pink,
]

const buildBrainstorm = (): TemplateObject[] => {
  const topicWidth = 260
  const topicHeight = 110
  const ringWidth = 760
  const ringHeight = 420
  const centerX = ringWidth / 2 + noteWidth / 2
  const centerY = ringHeight / 2 + noteHeight

  const topic: TemplateObject = {
    type: 'shape',
    shape: 'ellipse',
    x: centerX - topicWidth / 2,
    y: centerY - topicHeight / 2,
    w: topicWidth,
    h: topicHeight,
    text: 'Topic',
  }

  const notes = brainstormFills.map((fill, index) => {
    const angle = (index / brainstormFills.length) * Math.PI * 2 - Math.PI / 2

    return note(
      centerX + Math.cos(angle) * (ringWidth / 2) - noteWidth / 2,
      centerY + Math.sin(angle) * (ringHeight / 2 + 60) - noteHeight / 2,
      `Idea ${index + 1}`,
      fill,
    )
  })

  return [topic, ...notes]
}

const buildVoting = (): TemplateObject[] => [
  { type: 'frame', x: 0, y: 0, w: 588, h: 344, text: 'Ideas: vote for your top three' },
  ...['Idea one', 'Idea two', 'Idea three', 'Idea four', 'Idea five', 'Idea six'].map(
    (text, index) =>
      note(24 + (index % 3) * 180, 44 + Math.floor(index / 3) * 140, text, sticky.yellow),
  ),
  {
    type: 'text',
    x: 0,
    y: 364,
    w: 588,
    h: 40,
    text: 'Press "Start voting" in the bar at the top right. Everyone gets three votes.',
    style: { fontSize: 14 },
  },
]

const mindBranches = [
  { name: 'Branch one', fill: sticky.yellow, leaves: ['Detail', 'Detail'] },
  { name: 'Branch two', fill: sticky.pink, leaves: ['Detail', 'Detail'] },
  { name: 'Branch three', fill: sticky.blue, leaves: ['Detail', 'Detail'] },
]

const mindLink = (fromKey: string, toKey: string): TemplateObject => ({
  type: 'connector',
  x: 0,
  y: 0,
  routing: 'curved',
  arrows: 'none',
  from: { key: fromKey, anchor: 'center' },
  to: { key: toKey, anchor: 'center' },
})

const buildMindMap = (): TemplateObject[] => {
  const branchSpacing = 128
  const rootY = branchSpacing

  const root: TemplateObject = {
    key: 'root',
    isMindRoot: true,
    type: 'shape',
    shape: 'pill',
    x: 0,
    y: rootY - 6,
    w: 190,
    h: 60,
    text: 'Main idea',
    style: { fill: mindRootFill, fontSize: 18 },
  }

  const branches = mindBranches.flatMap((branch, index): TemplateObject[] => {
    const key = `branch-${index}`
    const y = index * branchSpacing

    return [
      {
        key,
        parentKey: 'root',
        type: 'shape',
        shape: 'pill',
        x: 262,
        y,
        w: 160,
        h: 48,
        text: branch.name,
        style: { fill: branch.fill, fontSize: 15 },
      },
      mindLink('root', key),
      ...branch.leaves.flatMap((leaf, leafIndex): TemplateObject[] => {
        const leafKey = `${key}-leaf-${leafIndex}`

        return [
          {
            key: leafKey,
            parentKey: key,
            type: 'shape',
            shape: 'pill',
            x: 494,
            y: y - 32 + leafIndex * 64,
            w: 160,
            h: 48,
            text: leaf,
            style: { fill: branch.fill, fontSize: 15 },
          },
          mindLink(key, leafKey),
        ]
      }),
    ]
  })

  return [root, ...branches]
}

const step = (
  key: string,
  shape: ShapeKind,
  x: number,
  y: number,
  text: string,
  fill = '#FFFFFF',
): TemplateObject => ({ key, type: 'shape', shape, x, y, w: 180, h: 80, text, style: { fill } })

const link = (
  fromKey: string,
  toKey: string,
  text = '',
  routing: ConnectorRouting = 'elbow',
): TemplateObject => ({
  type: 'connector',
  x: 0,
  y: 0,
  text,
  routing,
  from: { key: fromKey, anchor: 'center' },
  to: { key: toKey, anchor: 'center' },
})

const buildFlowchart = (): TemplateObject[] => [
  step('start', 'pill', 0, 20, 'Start', sticky.green),
  step('first', 'rectangle', 260, 20, 'First step'),
  { ...step('check', 'diamond', 520, 0, 'Decision?', sticky.yellow), h: 120 },
  step('yes', 'rectangle', 800, 20, 'Do this'),
  step('no', 'rectangle', 520, 200, 'Do that instead'),
  step('end', 'pill', 1060, 20, 'End', sticky.pink),
  step('stop', 'pill', 800, 200, 'Stop', sticky.pink),
  link('start', 'first'),
  link('first', 'check'),
  link('check', 'yes', 'yes'),
  link('check', 'no', 'no'),
  link('yes', 'end'),
  link('no', 'stop'),
]

const journeyStages = ['Discover', 'Sign up', 'First use', 'Come back', 'Recommend']

const buildJourney = (): TemplateObject[] => [
  ...journeyStages.map((stage, index) =>
    step(`stage-${index}`, 'rounded', index * 220, 0, stage, sticky.blue),
  ),
  ...journeyStages
    .slice(1)
    .map((_, index) => link(`stage-${index}`, `stage-${index + 1}`, '', 'straight')),
  ...journeyStages.map((_, index) => note(index * 220 + 10, 120, 'What they do', sticky.yellow)),
  ...journeyStages.map((_, index) => note(index * 220 + 10, 260, 'How they feel', sticky.pink)),
  ...journeyStages.map((_, index) =>
    note(index * 220 + 10, 400, 'What we can improve', sticky.green),
  ),
]

const wire = (
  kind: WireKind,
  x: number,
  y: number,
  w: number,
  h: number,
  text?: string,
): TemplateObject => ({ type: 'wire', wire: kind, x, y, w, h, text })

const buildWebsite = (): TemplateObject[] => [
  wire('browser', 0, 0, 760, 560, 'yoursite.com'),
  wire('navbar', 20, 54, 720, 56, 'Home, Features, Pricing'),
  { type: 'text', x: 40, y: 150, w: 320, h: 44, text: 'Your headline', style: { fontSize: 32 } },
  {
    type: 'text',
    x: 40,
    y: 206,
    w: 320,
    h: 48,
    text: 'One line that says what you offer.',
    style: { fontSize: 16 },
  },
  wire('button', 40, 274, 140, 44, 'Get started'),
  wire('image', 420, 140, 300, 190),
  wire('card', 40, 370, 220, 160, 'Feature one'),
  wire('card', 270, 370, 220, 160, 'Feature two'),
  wire('card', 500, 370, 220, 160, 'Feature three'),
]

const buildMobile = (): TemplateObject[] => [
  wire('phone', 0, 0, 300, 600),
  wire('avatar', 118, 60, 64, 64),
  {
    type: 'text',
    x: 30,
    y: 144,
    w: 240,
    h: 40,
    text: 'Sign in',
    style: { fontSize: 24, textAlign: 'center' },
  },
  wire('input', 30, 210, 240, 44, 'Email'),
  wire('input', 30, 270, 240, 44, 'Password'),
  wire('checkbox', 30, 332, 170, 28, 'Remember me'),
  wire('button', 30, 384, 240, 44, 'Sign in'),
  wire('tabs', 20, 520, 260, 40, 'Home, Search, Profile'),
]

export const templateCatalog: BoardTemplate[] = [
  {
    id: 'retro',
    name: 'Retrospective',
    description: 'Went well, to improve, next actions',
    category: 'meetings',
    build: buildRetro,
  },
  {
    id: 'kanban',
    name: 'Kanban',
    description: 'To do, in progress, done',
    category: 'planning',
    build: buildKanban,
  },
  {
    id: 'brainstorm',
    name: 'Brainstorm',
    description: 'A topic with ideas around it',
    category: 'brainstorming',
    build: buildBrainstorm,
  },
  {
    id: 'mindmap',
    name: 'Mind map',
    description: 'One idea branching into many',
    category: 'brainstorming',
    build: buildMindMap,
  },
  {
    id: 'swot',
    name: 'SWOT analysis',
    description: 'Strengths, weaknesses, opportunities, threats',
    category: 'planning',
    build: buildSwot,
  },
  {
    id: 'flowchart',
    name: 'Flowchart',
    description: 'Steps and decisions in order',
    category: 'diagrams',
    build: buildFlowchart,
  },
  {
    id: 'roadmap',
    name: 'Roadmap',
    description: 'Now, next and later',
    category: 'planning',
    build: buildRoadmap,
  },
  {
    id: 'website',
    name: 'Website wireframe',
    description: 'Navbar, hero and three cards in a browser',
    category: 'wireframes',
    build: buildWebsite,
  },
  {
    id: 'standup',
    name: 'Daily standup',
    description: 'Yesterday, today and blockers',
    category: 'meetings',
    build: buildStandup,
  },
  {
    id: 'priority',
    name: 'Priority matrix',
    description: 'Sort tasks by urgent and important',
    category: 'planning',
    build: buildPriorityMatrix,
  },
  {
    id: 'voting',
    name: 'Idea voting',
    description: 'Collect ideas, then vote on them',
    category: 'brainstorming',
    build: buildVoting,
  },
  {
    id: 'journey',
    name: 'User journey',
    description: 'Stages with actions, feelings and fixes',
    category: 'diagrams',
    build: buildJourney,
  },
  {
    id: 'mobile',
    name: 'Mobile app wireframe',
    description: 'A sign-in screen inside a phone',
    category: 'wireframes',
    build: buildMobile,
  },
  {
    id: 'icebreaker',
    name: 'Icebreaker',
    description: 'Four quick questions to warm up',
    category: 'meetings',
    build: buildIcebreaker,
  },
]

export const featuredTemplateIds = ['retro', 'kanban', 'swot', 'website']

export const findTemplate = (id: string) => templateCatalog.find((template) => template.id === id)
