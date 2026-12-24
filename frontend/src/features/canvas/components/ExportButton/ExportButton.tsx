import { observer } from 'mobx-react-lite'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/shared/components'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import type { ExportFormat } from '../../services/exportImage'

import { Menu, MenuItem, MenuText, MenuTitle, Wrapper } from './ExportButton.styles'

const formats: Array<{ id: ExportFormat; title: string; text: string }> = [
  { id: 'png', title: 'Image (PNG)', text: 'Best for chat and slides' },
  { id: 'pdf', title: 'Document (PDF)', text: 'One page, sized to the board' },
]

export const ExportButton = observer(() => {
  const session = useBoardSession()

  const wrapperRef = useRef<HTMLDivElement>(null)

  const [isOpen, setIsOpen] = useState(false)

  const isDisabled = session.objects.count === 0 || session.isExporting

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    window.addEventListener('pointerdown', handlePointerDown)

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [isOpen])

  const handlePick = (format: ExportFormat) => {
    setIsOpen(false)
    void session.exportImage(format)
  }

  const renderMenu = () => {
    if (!isOpen) {
      return null
    }

    return (
      <Menu role="menu" aria-label="Export format">
        {formats.map((format) => (
          <MenuItem
            key={format.id}
            type="button"
            role="menuitem"
            onClick={() => handlePick(format.id)}
          >
            <MenuTitle>{format.title}</MenuTitle>
            <MenuText>{format.text}</MenuText>
          </MenuItem>
        ))}
      </Menu>
    )
  }

  return (
    <Wrapper ref={wrapperRef}>
      <Button
        variant={isOpen ? 'accent' : 'outlineOnInk'}
        isLoading={session.isExporting}
        disabled={isDisabled}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        title="Download the board as an image or a PDF"
        onClick={() => setIsOpen((current) => !current)}
      >
        Export
      </Button>
      {renderMenu()}
    </Wrapper>
  )
})
