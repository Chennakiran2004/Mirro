import { describe, expect, it } from 'vitest'

import { fromEditorDom, kindOf, shorthandKind, toEditorHtml } from './richDom'
import type { EditorNode } from './richDom'

const text = (value: string): EditorNode => ({
  nodeType: 3,
  nodeName: '#text',
  textContent: value,
  childNodes: [],
})

const el = (name: string, children: EditorNode[], kind?: string): EditorNode => ({
  nodeType: 1,
  nodeName: name,
  textContent: null,
  childNodes: children,
  getAttribute: () => kind ?? null,
})

describe('richDom', () => {
  it('turns stored text into editor blocks', () => {
    expect(toEditorHtml('**Launch** tasks\n[x] Book *venue*\n[ ] Send\n- ~~old~~\n')).toBe(
      '<div data-kind="plain"><b>Launch</b> tasks</div>' +
        '<div data-kind="done">Book <i>venue</i></div>' +
        '<div data-kind="todo">Send</div>' +
        '<div data-kind="bullet"><s>old</s></div>' +
        '<div data-kind="plain"><br></div>',
    )
  })

  it('escapes angle brackets', () => {
    expect(toEditorHtml('a <b> & c')).toBe('<div data-kind="plain">a &lt;b&gt; &amp; c</div>')
  })

  it('reads editor blocks back into the same stored text', () => {
    const root = el('DIV', [
      el('DIV', [el('B', [text('Launch')]), text(' tasks')], 'plain'),
      el('DIV', [text('Book '), el('I', [text('venue')])], 'done'),
      el('DIV', [text('Send')], 'todo'),
      el('DIV', [el('STRIKE', [text('old')])], 'bullet'),
      el('DIV', [el('BR', [])], 'plain'),
    ])

    expect(fromEditorDom(root)).toBe('**Launch** tasks\n[x] Book *venue*\n[ ] Send\n- ~~old~~\n')
  })

  it('handles nested formats and adjacent runs with the fewest markers', () => {
    const root = el('DIV', [
      el('DIV', [el('B', [text('a'), el('I', [text('b')])]), text('c')], 'plain'),
    ])

    expect(fromEditorDom(root)).toBe('**a*b***c')
  })

  it('keeps text the browser left outside a block', () => {
    const root = el('DIV', [text('loose'), el('DIV', [text('next')])])

    expect(fromEditorDom(root)).toBe('loose\nnext')
  })

  it('recognises typed shorthand', () => {
    expect(shorthandKind('- milk')).toEqual({ kind: 'bullet', length: 2 })
    expect(shorthandKind('[] milk')).toEqual({ kind: 'todo', length: 3 })
    expect(shorthandKind('[x] milk')).toEqual({ kind: 'done', length: 4 })
    expect(shorthandKind('milk - eggs')).toBeNull()
    expect(kindOf('nonsense')).toBe('plain')
  })
})
