import type { ReactNode } from 'react'

import { Logo } from '../Logo'

import { Actions, Bar, Brand, Lead, Subtitle, Title } from './TopBar.styles'

type TopBarProps = {
  title: string
  subtitle?: string
  homePath?: string
  titleContent?: ReactNode
  actions?: ReactNode
}

export const TopBar = (props: TopBarProps) => {
  const { title, subtitle, homePath = '/', titleContent, actions } = props

  const renderSubtitle = () => {
    if (!subtitle) {
      return null
    }

    return <Subtitle>{subtitle}</Subtitle>
  }

  const renderTitle = () => {
    if (titleContent) {
      return null
    }

    return <Title>{title}</Title>
  }

  const renderBrand = () => (
    <Lead>
      <Brand to={homePath} aria-label={titleContent ? 'Mirro home' : undefined}>
        <Logo />
        {renderTitle()}
        {renderSubtitle()}
      </Brand>
      {titleContent}
    </Lead>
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
