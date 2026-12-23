import { parseRichText } from './richText'
import type { RichRun } from './richText'

export type BlockKind = 'plain' | 'bullet' | 'todo' | 'done'

export type EditorNode = {
  nodeType: number
  nodeName: string
  textContent: string | null
  childNodes: ArrayLike<EditorNode>
  getAttribute?: (name: string) => string | null
  style?: { fontWeight?: string; fontStyle?: string; textDecorationLine?: string }
}

type Flags = Pick<RichRun, 'bold' | 'italic' | 'strike'>

const textNode = 3

const elementNode = 1

const prefixes: Record<BlockKind, string> = { plain: '', bullet: '- ', todo: '[ ] ', done: '[x] ' }

const tokens: Array<{ key: keyof Flags; token: string }> = [
  { key: 'bold', token: '**' },
  { key: 'italic', token: '*' },
  { key: 'strike', token: '~~' },
]

const boldTags = ['B', 'STRONG']

const italicTags = ['I', 'EM']

const strikeTags = ['S', 'STRIKE', 'DEL']

const blockTags = ['DIV', 'P', 'LI']

const noFlags: Flags = { bold: false, italic: false, strike: false }

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const wrap = (html: string, tag: string, isOn: boolean) =>
  isOn ? `<${tag}>${html}</${tag}>` : html

const runToHtml = (run: RichRun) =>
  wrap(wrap(wrap(escapeHtml(run.text), 's', run.strike), 'i', run.italic), 'b', run.bold)

export const kindOf = (value: string | null | undefined): BlockKind =>
  value === 'bullet' || value === 'todo' || value === 'done' ? value : 'plain'

export const toEditorHtml = (text: string) =>
  parseRichText(text)
    .map((line) => {
      const kind: BlockKind = line.kind === 'todo' ? (line.checked ? 'done' : 'todo') : line.kind
      const html = line.runs.map(runToHtml).join('')

      return `<div data-kind="${kind}">${html === '' ? '<br>' : html}</div>`
    })
    .join('')

const flagsOf = (node: EditorNode, inherited: Flags): Flags => {
  const weight = node.style?.fontWeight ?? ''

  return {
    bold:
      inherited.bold ||
      boldTags.includes(node.nodeName) ||
      weight === 'bold' ||
      Number(weight) >= 600,
    italic:
      inherited.italic || italicTags.includes(node.nodeName) || node.style?.fontStyle === 'italic',
    strike:
      inherited.strike ||
      strikeTags.includes(node.nodeName) ||
      (node.style?.textDecorationLine ?? '').includes('line-through'),
  }
}

const collectRuns = (node: EditorNode, flags: Flags, runs: RichRun[]) => {
  Array.from(node.childNodes).forEach((child) => {
    if (child.nodeType === textNode) {
      runs.push({ text: (child.textContent ?? '').replace(/\u00a0/g, ' '), ...flags })

      return
    }

    if (child.nodeType === elementNode && child.nodeName !== 'BR') {
      collectRuns(child, flagsOf(child, flags), runs)
    }
  })
}

const runsToMarkup = (runs: RichRun[]) => {
  const state: Flags = { ...noFlags }

  const toggle = (target: Flags) =>
    tokens
      .filter(({ key }) => state[key] !== target[key])
      .map(({ key, token }) => {
        state[key] = target[key]

        return token
      })
      .join('')

  const body = runs
    .filter((run) => run.text !== '')
    .map((run) => `${toggle(run)}${run.text}`)
    .join('')

  return `${body}${toggle(noFlags)}`
}

const isBlock = (node: EditorNode) =>
  node.nodeType === elementNode && blockTags.includes(node.nodeName)

const hasBlockChildren = (node: EditorNode) => Array.from(node.childNodes).some(isBlock)

const collectLines = (node: EditorNode, lines: string[]) => {
  let loose: RichRun[] = []

  const flushLoose = () => {
    if (loose.some((run) => run.text !== '')) {
      lines.push(runsToMarkup(loose))
    }

    loose = []
  }

  Array.from(node.childNodes).forEach((child) => {
    if (!isBlock(child)) {
      if (child.nodeType === textNode) {
        loose.push({ text: child.textContent ?? '', ...noFlags })
      } else if (child.nodeName === 'BR') {
        flushLoose()
      } else if (child.nodeType === elementNode) {
        collectRuns(child, flagsOf(child, noFlags), loose)
      }

      return
    }

    flushLoose()

    if (hasBlockChildren(child)) {
      collectLines(child, lines)

      return
    }

    const runs: RichRun[] = []

    collectRuns(child, flagsOf(child, noFlags), runs)
    lines.push(`${prefixes[kindOf(child.getAttribute?.('data-kind'))]}${runsToMarkup(runs)}`)
  })

  flushLoose()
}

export const fromEditorDom = (root: EditorNode) => {
  const lines: string[] = []

  collectLines(root, lines)

  return lines.join('\n')
}

export const shorthandKind = (text: string): { kind: BlockKind; length: number } | null => {
  const match = /^(?:(- )|(\[ ?\] )|(\[[xX]\] ))/.exec(text.replace(/\u00a0/g, ' '))

  if (!match) {
    return null
  }

  const kind: BlockKind = match[1] ? 'bullet' : match[2] ? 'todo' : 'done'

  return { kind, length: match[0].length }
}
