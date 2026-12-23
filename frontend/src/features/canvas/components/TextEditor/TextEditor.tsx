import { observer } from 'mobx-react-lite'
import { useEffect, useRef } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { useTheme } from 'styled-components'

import type { BoardObject } from '@/shared/types/boardObject'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { routeConnector } from '../../services/connectorRoute'
import { worldToScreen } from '../../services/geometry'
import { isMindNode } from '../../services/mindMap'
import { RichNoteEditor } from '../RichNoteEditor'

import { Editor } from './TextEditor.styles'

const textPadding = 12

const frameLabelHeight = 26

const connectorLabelWidth = 150

const connectorLabelHeight = 28

const centeredTypes = ['rect', 'ellipse', 'shape']

const formatBarHeight = 44

const formatBarGap = 10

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

  const isRich = object.type === 'sticky'

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    event.stopPropagation()

    const hasCommandKey = event.metaKey || event.ctrlKey
    const isSubmit = event.key === 'Enter' && hasCommandKey

    if (event.key === 'Escape' || isSubmit) {
      event.preventDefault()
      commit()

      return
    }

    if (isMindNode(object) && (event.key === 'Tab' || (event.key === 'Enter' && !event.shiftKey))) {
      event.preventDefault()
      commit()
      session.ui.select([editingId])

      if (event.key === 'Tab') {
        session.addMindChild(editingId)
      }

      return
    }
  }

  const buildConnectorStyle = (current: BoardObject): CSSProperties | null => {
    const source = current.from ? session.objects.get(current.from.objectId) : undefined
    const target = current.to ? session.objects.get(current.to.objectId) : undefined

    if (!source || !target) {
      return null
    }

    const center = worldToScreen(
      routeConnector(source, target, current.routing).labelPoint,
      viewport,
    )

    return {
      left: center.x - (connectorLabelWidth / 2) * viewport.zoom,
      top: center.y - (connectorLabelHeight / 2) * viewport.zoom,
      width: connectorLabelWidth,
      height: connectorLabelHeight,
      padding: '4px 6px',
      fontSize: 13,
      fontWeight: 500,
      textAlign: 'center',
      background: theme.colors.paper,
      transform: `scale(${viewport.zoom})`,
    }
  }

  const buildStyle = (current: BoardObject): CSSProperties => {
    const connectorStyle = current.type === 'connector' ? buildConnectorStyle(current) : null

    if (connectorStyle) {
      return connectorStyle
    }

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
      color: current.style.color ?? theme.colors.ink,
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

  const renderRichEditor = () => {
    const origin = worldToScreen({ x: object.x, y: object.y }, viewport)
    const above = origin.y - formatBarHeight - formatBarGap
    const below = origin.y + object.h * viewport.zoom + formatBarGap

    return (
      <RichNoteEditor
        key={editingId}
        text={object.text}
        style={buildStyle(object)}
        barLeft={origin.x}
        barTop={above >= formatBarGap ? above : below}
        onCommit={(text) => session.commitText(editingId, text)}
      />
    )
  }

  return isRich ? renderRichEditor() : renderEditor()
})
