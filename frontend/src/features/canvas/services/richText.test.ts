import { describe, expect, it } from 'vitest'

import {
  continueList,
  expandShorthand,
  getChecklistProgress,
  hasRichMarkup,
  layoutRichText,
  parseLine,
  toggleCheck,
  toggleLinePrefix,
  wrapSelection,
} from './richText'
import type { Measure } from './richText'

const measure: Measure = (text, _run, fontSize) => text.length * fontSize * 0.5

describe('richText', () => {
  it('reads bold, italic and strikethrough runs', () => {
    const { runs } = parseLine('ship **on Friday** not *maybe* ~~Wednesday~~')

    expect(runs.map((run) => run.text)).toEqual([
      'ship ',
      'on Friday',
      ' not ',
      'maybe',
      ' ',
      'Wednesday',
    ])
    expect(runs[1]).toMatchObject({ bold: true, italic: false })
    expect(runs[3]).toMatchObject({ italic: true })
    expect(runs[5]).toMatchObject({ strike: true })
  })

  it('leaves an unmatched marker as plain text', () => {
    expect(parseLine('5 * 3 is 15').runs).toHaveLength(1)
  })

  it('reads bullets and checklist lines', () => {
    expect(parseLine('- milk').kind).toBe('bullet')
    expect(parseLine('[ ] deploy')).toMatchObject({ kind: 'todo', checked: false })
    expect(parseLine('[x] write tests')).toMatchObject({ kind: 'todo', checked: true })
  })

  it('counts checklist progress and toggles one line', () => {
    const text = 'Release\n[x] migrate\n[ ] deploy'

    expect(getChecklistProgress(text)).toEqual({ done: 1, total: 2 })
    expect(toggleCheck(text, 2)).toBe('Release\n[x] migrate\n[x] deploy')
    expect(toggleCheck(text, 1)).toBe('Release\n[ ] migrate\n[ ] deploy')
    expect(getChecklistProgress('plain note')).toBeNull()
  })

  it('knows when a note has no formatting', () => {
    expect(hasRichMarkup('just words')).toBe(false)
    expect(hasRichMarkup('**bold**')).toBe(true)
  })

  it('wraps long lines and indents list rows', () => {
    const layout = layoutRichText('- one two three four', {
      width: 80,
      fontSize: 10,
      align: 'left',
      measure,
    })

    expect(layout.rows.length).toBeGreaterThan(1)
    expect(layout.rows[0]?.marker).toBe('bullet')
    expect(layout.rows[1]?.marker).toBeNull()
    expect(layout.rows[1]?.runs[0]?.x).toBeGreaterThan(0)
  })

  it('wraps and unwraps the selection with a marker', () => {
    const wrapped = wrapSelection({ value: 'ship it', start: 0, end: 4 }, '**')

    expect(wrapped).toEqual({ value: '**ship** it', start: 2, end: 6 })
    expect(wrapSelection(wrapped, '**').value).toBe('ship it')
  })

  it('turns lines into a checklist and back', () => {
    const listed = toggleLinePrefix({ value: 'one\ntwo', start: 0, end: 7 }, '[ ] ')

    expect(listed.value).toBe('[ ] one\n[ ] two')
    expect(toggleLinePrefix({ ...listed, start: 0, end: listed.value.length }, '[ ] ').value).toBe(
      'one\ntwo',
    )
  })

  it('continues a list on Enter and ends it on an empty item', () => {
    expect(continueList({ value: '[x] done', start: 8, end: 8 })?.value).toBe('[x] done\n[ ] ')
    expect(continueList({ value: '- a\n- ', start: 6, end: 6 })?.value).toBe('- a\n')
    expect(continueList({ value: 'plain', start: 5, end: 5 })).toBeNull()
  })

  it('expands [] into an empty checkbox', () => {
    expect(expandShorthand({ value: '[] ', start: 3, end: 3 })?.value).toBe('[ ] ')
  })
})
