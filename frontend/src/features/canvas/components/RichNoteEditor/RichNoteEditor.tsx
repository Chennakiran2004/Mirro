import { useEffect, useRef } from 'react'
import type { CSSProperties, ClipboardEvent, FormEvent, KeyboardEvent } from 'react'

import { fromEditorDom, kindOf, shorthandKind, toEditorHtml } from '../../services/richDom'
import type { BlockKind } from '../../services/richDom'
import type { InlineMarker, LinePrefix } from '../../services/richText'
import { FormatBar } from '../FormatBar'

import { Editor } from './RichNoteEditor.styles'

type RichNoteEditorProps = {
  text: string
  style: CSSProperties
  barLeft: number
  barTop: number
  onCommit: (text: string) => void
}

const commands: Record<InlineMarker, string> = {
  '**': 'bold',
  '*': 'italic',
  '~~': 'strikeThrough',
}

const prefixKinds: Record<LinePrefix, BlockKind> = { '- ': 'bullet', '[ ] ': 'todo' }

const blockSelector = '[data-kind]'

export const RichNoteEditor = (props: RichNoteEditorProps) => {
  const { text, style, barLeft, barTop, onCommit } = props

  const editorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const editor = editorRef.current

    if (!editor) {
      return
    }

    editor.innerHTML = toEditorHtml(text)
    editor.focus()
    document.getSelection()?.selectAllChildren(editor)
  }, [])

  const currentBlock = () => {
    const anchor = document.getSelection()?.anchorNode
    const element = anchor instanceof HTMLElement ? anchor : anchor?.parentElement
    const block = element?.closest<HTMLElement>(blockSelector)

    return block && editorRef.current?.contains(block) ? block : null
  }

  const isCaretAtStart = (block: HTMLElement) => {
    const selection = document.getSelection()

    if (!selection || !selection.isCollapsed || selection.rangeCount === 0) {
      return false
    }

    const range = selection.getRangeAt(0).cloneRange()

    range.setStart(block, 0)

    return range.toString() === ''
  }

  const ensureBlocks = () => {
    const editor = editorRef.current

    if (editor && editor.querySelector(blockSelector) === null) {
      const typed = editor.textContent ?? ''

      editor.innerHTML = `<div data-kind="plain">${typed === '' ? '<br>' : ''}</div>`
      editor.firstElementChild?.append(typed)
      document.getSelection()?.selectAllChildren(editor)
      document.getSelection()?.collapseToEnd()
    }
  }

  const applyShorthand = (block: HTMLElement) => {
    const shorthand =
      kindOf(block.dataset.kind) === 'plain' ? shorthandKind(block.textContent ?? '') : null
    const first = shorthand
      ? document.createTreeWalker(block, NodeFilter.SHOW_TEXT).nextNode()
      : null

    if (!shorthand || !first || (first.textContent ?? '').length < shorthand.length) {
      return
    }

    first.textContent = (first.textContent ?? '').slice(shorthand.length)
    block.dataset.kind = shorthand.kind

    if (block.textContent === '') {
      block.innerHTML = '<br>'
    }

    document.getSelection()?.collapse(block, 0)
  }

  const commit = () => {
    const editor = editorRef.current

    onCommit(editor ? fromEditorDom(editor) : text)
  }

  const handleWrap = (marker: InlineMarker) => {
    editorRef.current?.focus()
    document.execCommand(commands[marker])
  }

  const handlePrefix = (prefix: LinePrefix) => {
    const block = currentBlock()
    const kind = prefixKinds[prefix]

    if (!block) {
      return
    }

    const current = kindOf(block.dataset.kind)
    const isSame = current === kind || (kind === 'todo' && current === 'done')

    block.dataset.kind = isSame ? 'plain' : kind
    editorRef.current?.focus()
  }

  const handleInput = (event: FormEvent<HTMLDivElement>) => {
    const inputType = (event.nativeEvent as InputEvent).inputType

    ensureBlocks()

    const block = currentBlock()

    if (!block) {
      return
    }

    if (inputType === 'insertParagraph' && block.dataset.kind === 'done') {
      block.dataset.kind = 'todo'
    }

    applyShorthand(block)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    event.stopPropagation()

    const hasCommandKey = event.metaKey || event.ctrlKey

    if (event.key === 'Escape' || (event.key === 'Enter' && hasCommandKey)) {
      event.preventDefault()
      commit()

      return
    }

    const block = currentBlock()
    const isListBlock = block !== null && kindOf(block.dataset.kind) !== 'plain'
    const isEmptyItem = isListBlock && (block.textContent ?? '') === ''
    const leavesList =
      (event.key === 'Enter' && !event.shiftKey && isEmptyItem) ||
      (event.key === 'Backspace' && isListBlock && isCaretAtStart(block))

    if (block && leavesList) {
      event.preventDefault()
      block.dataset.kind = 'plain'
    }
  }

  const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault()
    document.execCommand('insertText', false, event.clipboardData.getData('text/plain'))
  }

  return (
    <>
      <FormatBar left={barLeft} top={barTop} onWrap={handleWrap} onPrefix={handlePrefix} />
      <Editor
        ref={editorRef}
        role="textbox"
        aria-label="Edit text"
        aria-multiline="true"
        contentEditable
        suppressContentEditableWarning
        style={style}
        onBlur={commit}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
      />
    </>
  )
}
