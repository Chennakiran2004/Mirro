import { useEffect } from 'react'
import type { MouseEvent, ReactNode } from 'react'

import { Backdrop, CloseButton, Header, Panel, Title } from './Dialog.styles'

type DialogProps = {
  title: string
  size?: 'regular' | 'wide'
  onClose: () => void
  children: ReactNode
}

export const Dialog = (props: DialogProps) => {
  const { title, size = 'regular', onClose, children } = props

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown, true)

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true)
    }
  }, [onClose])

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose()
    }
  }

  const renderHeader = () => (
    <Header>
      <Title>{title}</Title>
      <CloseButton type="button" aria-label="Close" onClick={onClose}>
        ×
      </CloseButton>
    </Header>
  )

  return (
    <Backdrop onMouseDown={handleBackdropClick}>
      <Panel $isWide={size === 'wide'} role="dialog" aria-modal="true" aria-label={title}>
        {renderHeader()}
        {children}
      </Panel>
    </Backdrop>
  )
}
