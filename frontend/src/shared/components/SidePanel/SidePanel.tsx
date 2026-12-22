import type { ReactNode } from 'react'

import { Body, CloseButton, Header, Panel, Title } from './SidePanel.styles'

type SidePanelProps = {
  title: string
  onClose: () => void
  children: ReactNode
}

export const SidePanel = (props: SidePanelProps) => {
  const { title, onClose, children } = props

  const renderHeader = () => (
    <Header>
      <Title>{title}</Title>
      <CloseButton type="button" aria-label={`Close ${title}`} onClick={onClose}>
        ×
      </CloseButton>
    </Header>
  )

  return (
    <Panel aria-label={title}>
      {renderHeader()}
      <Body>{children}</Body>
    </Panel>
  )
}
