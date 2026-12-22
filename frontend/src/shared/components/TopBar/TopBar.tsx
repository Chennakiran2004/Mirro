import type { ReactNode } from 'react'

import { Logo } from '../Logo'

import { Actions, Bar, Brand, Subtitle, Title } from './TopBar.styles'

type TopBarProps = {
  title: string
  subtitle?: string
  actions?: ReactNode
}

export const TopBar = (props: TopBarProps) => {
  const { title, subtitle, actions } = props

  const renderSubtitle = () => {
    if (!subtitle) {
      return null
    }

    return <Subtitle>{subtitle}</Subtitle>
  }

  const renderBrand = () => (
    <Brand to="/">
      <Logo />
      <Title>{title}</Title>
      {renderSubtitle()}
    </Brand>
  )

  const renderActions = () => {
    if (!actions) {
      return null
    }

    return <Actions>{actions}</Actions>
  }

  return (
    <Bar>
      {renderBrand()}
      {renderActions()}
    </Bar>
  )
}
