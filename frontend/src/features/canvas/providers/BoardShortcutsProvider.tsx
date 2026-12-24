import { useEffect } from 'react'
import type { ReactNode } from 'react'

import { imageService } from '../services/imageService'
import { isMindRoot } from '../services/mindMap'
import { findToolByShortcut } from '../services/toolCatalog'
import type { BoardSession } from '../store/BoardSession'

import { useBoardSession } from './BoardSessionProvider'

type BoardShortcutsProviderProps = {
  children: ReactNode
}

const isTypingTarget = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  return target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable
}

const handleCommandKey = (session: BoardSession, event: KeyboardEvent) => {
  const key = event.key.toLowerCase()

  const commands: Record<string, () => void> = {
    a: session.selectAll,
    c: session.copySelected,
    d: session.duplicateSelected,
    z: event.shiftKey ? session.redo : session.undo,
    y: session.redo,
    f: session.openFind,
  }

  const command = commands[key]

  if (!command) {
    return
  }

  event.preventDefault()
  command()
}

const handlePlainKey = (session: BoardSession, event: KeyboardEvent) => {
  if (event.key === 'Delete' || event.key === 'Backspace') {
    event.preventDefault()
    session.deleteSelected()

    return
  }

  if (event.key === '?') {
    event.preventDefault()
    session.ui.openShortcuts()

    return
  }

  if (event.key === 'Escape') {
    session.closeFind()
    session.ui.clearSelection()
    session.ui.setActiveTool('select')
    session.ui.closePanel()

    return
  }

  const mindNode = session.canEdit ? session.selectedMindNode : undefined

  if (event.key === 'Tab' && mindNode) {
    event.preventDefault()
    session.addMindChild(mindNode.id, event.shiftKey && isMindRoot(mindNode) ? 'left' : undefined)

    return
  }

  if (event.key === 'Enter' && mindNode && !isMindRoot(mindNode)) {
    event.preventDefault()
    session.addMindSibling(mindNode.id)

    return
  }

  if (event.key === 'Enter' && session.ui.selectedIds.length === 1) {
    const [selectedId] = session.ui.selectedIds

    if (selectedId) {
      event.preventDefault()
      session.startEditing(selectedId)
    }

    return
  }

  const tool = findToolByShortcut(event.key)

  if (tool && session.canEdit) {
    session.ui.setActiveTool(tool.id)
  }
}

export const BoardShortcutsProvider = (props: BoardShortcutsProviderProps) => {
  const { children } = props

  const session = useBoardSession()

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target) || event.altKey) {
        return
      }

      if (event.ctrlKey || event.metaKey) {
        handleCommandKey(session, event)

        return
      }

      handlePlainKey(session, event)
    }

    const handlePaste = (event: ClipboardEvent) => {
      if (isTypingTarget(event.target)) {
        return
      }

      const image = [...(event.clipboardData?.files ?? [])].find(imageService.isImage)

      event.preventDefault()

      if (image) {
        void session.addImage(image)

        return
      }

      session.paste()
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('paste', handlePaste)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('paste', handlePaste)
    }
  }, [session])

  return <>{children}</>
}
