export type StickyTone = 'yellow' | 'pink' | 'blue' | 'green'

export type FeatureIconName = 'cursor' | 'spark' | 'history'

export const landingPaths = {
  demoBoard: '/board/demo',
  register: '/register',
  login: '/login',
  boards: '/boards',
} as const

export const landingVideos = {
  promo: { src: '/videos/mirro-promo.mp4', poster: '/videos/mirro-promo-poster.jpg' },
  demo: { src: '/videos/mirro-demo.mp4', poster: '/videos/mirro-demo-poster.jpg' },
} as const

export const sectionIds = {
  features: 'features',
  steps: 'how-it-works',
  ai: 'ai-facilitator',
} as const

export const navLinks = [
  { label: 'Features', href: `#${sectionIds.features}` },
  { label: 'How it works', href: `#${sectionIds.steps}` },
  { label: 'AI facilitator', href: `#${sectionIds.ai}` },
]

export const features: Array<{
  title: string
  text: string
  tone: StickyTone
  icon: FeatureIconName
}> = [
  {
    title: 'Live for everyone',
    text: 'See every cursor and every change as it happens. Two people editing the same note never overwrite each other.',
    tone: 'yellow',
    icon: 'cursor',
  },
  {
    title: 'An AI that tidies up',
    text: 'Group sticky notes into labelled themes, turn a sentence into a diagram, and get a summary with action items.',
    tone: 'pink',
    icon: 'spark',
  },
  {
    title: 'Nothing gets lost',
    text: 'Version history with one-click restore, offline editing that syncs on reconnect, and roles for owners, editors, commenters and viewers.',
    tone: 'blue',
    icon: 'history',
  },
]

export const steps = [
  { title: 'Brainstorm', text: 'Everyone drops sticky notes on the board at the same time.' },
  { title: 'Cluster', text: 'Select the notes and let the AI sort them into named groups.' },
  { title: 'Decide', text: 'Discuss in comment threads, mention teammates, connect ideas.' },
  { title: 'Summarise', text: 'One click writes up decisions, open questions and next steps.' },
]

export const aiAbilities = [
  'Cluster notes into labelled frames',
  'Text to diagram',
  'Board summary with action items',
]

export const diagramExample = {
  prompt: 'Login flow for a food delivery app with OTP',
  nodes: ['User', 'Enter phone', 'Verify OTP', 'Home'],
}

export const techStack = [
  'React',
  'TypeScript',
  'Yjs CRDT',
  'Node.js',
  'PostgreSQL',
  'Redis',
  'Python',
  'OpenAI',
]
