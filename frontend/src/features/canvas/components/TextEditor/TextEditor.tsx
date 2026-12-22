import { observer } from 'mobx-react-lite'
import { useEffect, useRef } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { useTheme } from 'styled-components'

import type { BoardObject } from '@/shared/types/boardObject'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { worldToScreen } from '../../services/geometry'

import { Editor } from './TextEditor.styles'

const textPadding = 12

const frameLabelHeight = 26

const centeredTypes = ['rect', 'ellipse', 'shape']

export const TextEditor = observer(() => {
  const theme = useTheme()

  const session = useBoardSession()

  const editorRef = useRef<HTMLTextAreaElement>(null)

  const { editingId, viewport } = session.ui

  const object = editingId ? session.objects.get(editingId) : undefined

  useEffect(() => {
    const editor = editorRef.current

    if (editingId && editor) {
      editor.focus()
      editor.select()
    }
  }, [editingId])

  if (!object || !editingId) {
    return null
  }

  const commit = () => {
    session.commitText(editingId, editorRef.current?.value ?? object.text)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    event.stopPropagation()

    const isSubmit = event.key === 'Enter' && (event.metaKey || event.ctrlKey)

    if (event.key === 'Escape' || isSubmit) {
      event.preventDefault()
      commit()
    }
  }

  const buildStyle = (current: BoardObject): CSSProperties => {
    const isFrame = current.type === 'frame'
    const origin = worldToScreen(
      { x: current.x, y: isFrame ? current.y - frameLabelHeight : current.y },
      viewport,
    )
    const fontSize = current.style.fontSize ?? 16
    const isFilled = current.type === 'sticky' || centeredTypes.includes(current.type)

    return {
      left: origin.x,
      top: origin.y,
      width: current.w,
      height: isFrame ? frameLabelHeight : current.h,
      padding: isFrame ? '0 4px' : textPadding,
      fontSize,
      fontWeight: isFrame ? 600 : 400,
      textAlign:
        current.style.textAlign ?? (centeredTypes.includes(current.type) ? 'center' : 'left'),
      background: isFilled ? (current.style.fill ?? theme.colors.paper) : theme.colors.paper,
      transform: `scale(${viewport.zoom})`,
    }
  }

  const renderEditor = () => (
    <Editor
      ref={editorRef}
      key={editingId}
      aria-label="Edit text"
      defaultValue={object.text}
      style={buildStyle(object)}
      onBlur={commit}
      onKeyDown={handleKeyDown}
    />
  )

  return renderEditor()
})
