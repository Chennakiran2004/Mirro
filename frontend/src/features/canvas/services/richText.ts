export type RichRun = {
  text: string
  bold: boolean
  italic: boolean
  strike: boolean
}

export type LineKind = 'plain' | 'bullet' | 'todo'

export type RichLine = {
  kind: LineKind
  checked: boolean
  runs: RichRun[]
}

export type PlacedRun = RichRun & {
  x: number
  width: number
}

export type PlacedRow = {
  y: number
  sourceLine: number
  marker: LineKind | null
  checked: boolean
  markerX: number
  runs: PlacedRun[]
}

export type RichLayout = {
  rows: PlacedRow[]
  height: number
  lineHeight: number
}

export type Measure = (text: string, run: RichRun, fontSize: number) => number

export type LayoutOptions = {
  width: number
  fontSize: number
  align: 'left' | 'center' | 'right'
  measure: Measure
}

export type TextEdit = {
  value: string
  start: number
  end: number
}

export type InlineMarker = '**' | '*' | '~~'

export type LinePrefix = '- ' | '[ ] '

const lineHeightFactor = 1.3

const markerGapFactor = 1.35

const bulletPattern = /^[-•]\s+/

const todoPattern = /^\[( |x|X)?\]\s+/

const prefixPattern = /^(?:[-•]\s+|\[(?: |x|X)?\]\s+)/

const inlineMarkers: Array<{ token: InlineMarker; key: 'bold' | 'italic' | 'strike' }> = [
  { token: '**', key: 'bold' },
  { token: '~~', key: 'strike' },
  { token: '*', key: 'italic' },
]

const plainRun = (text: string): RichRun => ({ text, bold: false, italic: false, strike: false })

const hasClosing = (text: string, token: string, from: number) => text.indexOf(token, from) !== -1

const parseInline = (text: string): RichRun[] => {
  const runs: RichRun[] = []
  const state = { bold: false, italic: false, strike: false }

  let buffer = ''
  let index = 0

  const flush = () => {
    if (buffer) {
      runs.push({ text: buffer, ...state })
      buffer = ''
    }
  }

  while (index < text.length) {
    const marker = inlineMarkers.find((candidate) => text.startsWith(candidate.token, index))
    const canToggle =
      marker !== undefined &&
      (state[marker.key] || hasClosing(text, marker.token, index + marker.token.length))

    if (marker && canToggle) {
      flush()
      state[marker.key] = !state[marker.key]
      index += marker.token.length
    } else {
      buffer += text[index] ?? ''
      index += 1
    }
  }

  flush()

  return runs.length > 0 ? runs : [plainRun('')]
}

export const parseLine = (line: string): RichLine => {
  const todo = todoPattern.exec(line)

  if (todo) {
    return {
      kind: 'todo',
      checked: (todo[1] ?? '').toLowerCase() === 'x',
      runs: parseInline(line.slice(todo[0].length)),
    }
  }

  const bullet = bulletPattern.exec(line)

  if (bullet) {
    return { kind: 'bullet', checked: false, runs: parseInline(line.slice(bullet[0].length)) }
  }

  return { kind: 'plain', checked: false, runs: parseInline(line) }
}

export const parseRichText = (text: string) => text.split('\n').map(parseLine)

export const hasRichMarkup = (text: string) =>
  parseRichText(text).some(
    (line) =>
      line.kind !== 'plain' || line.runs.some((run) => run.bold || run.italic || run.strike),
  )

export const getChecklistProgress = (text: string) => {
  const todos = parseRichText(text).filter((line) => line.kind === 'todo')

  if (todos.length === 0) {
    return null
  }

  return { done: todos.filter((line) => line.checked).length, total: todos.length }
}

export const toggleCheck = (text: string, lineIndex: number) =>
  text
    .split('\n')
    .map((line, index) => {
      const todo = index === lineIndex ? todoPattern.exec(line) : null

      if (!todo) {
        return line
      }

      const isChecked = (todo[1] ?? '').toLowerCase() === 'x'

      return `[${isChecked ? ' ' : 'x'}] ${line.slice(todo[0].length)}`
    })
    .join('\n')

const splitWords = (runs: RichRun[], isDone: boolean): RichRun[] =>
  runs.flatMap((run) =>
    run.text
      .split(/(\s+)/)
      .filter((piece) => piece.length > 0)
      .map((piece) => ({ ...run, text: piece, strike: run.strike || isDone })),
  )

const mergeRuns = (runs: PlacedRun[]): PlacedRun[] =>
  runs.reduce<PlacedRun[]>((merged, run) => {
    const previous = merged[merged.length - 1]
    const isSameStyle =
      previous !== undefined &&
      previous.bold === run.bold &&
      previous.italic === run.italic &&
      previous.strike === run.strike

    if (previous && isSameStyle) {
      previous.text += run.text
      previous.width += run.width

      return merged
    }

    return [...merged, { ...run }]
  }, [])

export const layoutRichText = (text: string, options: LayoutOptions): RichLayout => {
  const { width, fontSize, align, measure } = options

  const lineHeight = fontSize * lineHeightFactor
  const markerWidth = fontSize * markerGapFactor
  const rows: PlacedRow[] = []

  parseRichText(text).forEach((line, sourceLine) => {
    const indent = line.kind === 'plain' ? 0 : markerWidth
    const available = Math.max(fontSize, width - indent)
    const words = splitWords(line.runs, line.kind === 'todo' && line.checked)

    let current: PlacedRun[] = []
    let used = 0
    let isFirstRow = true

    const pushRow = () => {
      const trimmed = [...current]

      while (trimmed.length > 0 && (trimmed[trimmed.length - 1]?.text.trim() ?? '') === '') {
        trimmed.pop()
      }

      const rowWidth = trimmed.reduce((total, run) => total + run.width, 0)
      const slack = Math.max(0, available - rowWidth)
      const offset = align === 'center' ? slack / 2 : align === 'right' ? slack : 0

      rows.push({
        y: rows.length * lineHeight,
        sourceLine,
        marker: isFirstRow && line.kind !== 'plain' ? line.kind : null,
        checked: line.checked,
        markerX: offset,
        runs: mergeRuns(trimmed.map((run) => ({ ...run, x: run.x + indent + offset }))).map(
          (run, index, all) => ({
            ...run,
            x: all.slice(0, index).reduce((total, item) => total + item.width, indent + offset),
          }),
        ),
      })

      current = []
      used = 0
      isFirstRow = false
    }

    words.forEach((word) => {
      const wordWidth = measure(word.text, word, fontSize)
      const isSpace = word.text.trim() === ''

      if (used + wordWidth > available && current.length > 0 && !isSpace) {
        pushRow()
      }

      if (isSpace && current.length === 0) {
        return
      }

      current.push({ ...word, x: used, width: wordWidth })
      used += wordWidth
    })

    pushRow()
  })

  return { rows, height: rows.length * lineHeight, lineHeight }
}

const lineStartOf = (value: string, position: number) => value.lastIndexOf('\n', position - 1) + 1

const lineEndOf = (value: string, position: number) => {
  const end = value.indexOf('\n', position)

  return end === -1 ? value.length : end
}

export const wrapSelection = (edit: TextEdit, marker: InlineMarker): TextEdit => {
  const { value, start, end } = edit

  const selected = value.slice(start, end)
  const before = value.slice(0, start)
  const after = value.slice(end)
  const isWrapped = before.endsWith(marker) && after.startsWith(marker)

  if (isWrapped) {
    return {
      value: `${before.slice(0, -marker.length)}${selected}${after.slice(marker.length)}`,
      start: start - marker.length,
      end: end - marker.length,
    }
  }

  return {
    value: `${before}${marker}${selected}${marker}${after}`,
    start: start + marker.length,
    end: end + marker.length,
  }
}

export const toggleLinePrefix = (edit: TextEdit, prefix: LinePrefix): TextEdit => {
  const { value, start, end } = edit

  const blockStart = lineStartOf(value, start)
  const blockEnd = lineEndOf(value, end)
  const lines = value.slice(blockStart, blockEnd).split('\n')
  const matcher = prefix === '- ' ? bulletPattern : todoPattern
  const allPrefixed = lines.every((line) => matcher.test(line))

  const nextLines = lines.map((line) => {
    const bare = line.replace(prefixPattern, '')

    return allPrefixed ? bare : `${prefix}${bare}`
  })

  const block = nextLines.join('\n')

  return {
    value: `${value.slice(0, blockStart)}${block}${value.slice(blockEnd)}`,
    start: blockStart + block.length,
    end: blockStart + block.length,
  }
}

export const continueList = (edit: TextEdit): TextEdit | null => {
  const { value, start, end } = edit

  if (start !== end) {
    return null
  }

  const lineStart = lineStartOf(value, start)
  const line = value.slice(lineStart, start)
  const prefix = prefixPattern.exec(line)

  if (!prefix) {
    return null
  }

  if (line.length === prefix[0].length) {
    return {
      value: `${value.slice(0, lineStart)}${value.slice(start)}`,
      start: lineStart,
      end: lineStart,
    }
  }

  const nextPrefix = todoPattern.test(line) ? '[ ] ' : '- '
  const inserted = `\n${nextPrefix}`

  return {
    value: `${value.slice(0, start)}${inserted}${value.slice(start)}`,
    start: start + inserted.length,
    end: start + inserted.length,
  }
}

export const expandShorthand = (edit: TextEdit): TextEdit | null => {
  const { value, start } = edit

  const lineStart = lineStartOf(value, start)

  if (value.slice(lineStart, start) !== '[] ') {
    return null
  }

  return {
    value: `${value.slice(0, lineStart)}[ ] ${value.slice(start)}`,
    start: start + 1,
    end: start + 1,
  }
}
