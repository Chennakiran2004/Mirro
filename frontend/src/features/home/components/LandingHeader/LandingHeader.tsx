import { Logo } from '@/shared/components'

import { landingPaths, navLinks } from '../../services/landingContent'

import {
  Actions,
  Brand,
  Header,
  Inner,
  Nav,
  NavLink,
  SignInLink,
  StartButton,
  StartLink,
} from './LandingHeader.styles'

type LandingHeaderProps = {
  isSignedIn: boolean
  isGuest: boolean
  isStarting: boolean
  onStart: () => void
}

export const LandingHeader = (props: LandingHeaderProps) => {
  const { isSignedIn, isGuest, isStarting, onStart } = props

  const renderBrand = () => (
    <Brand to="/">
      <Logo size={34} />
      Mirro
    </Brand>
  )

  const renderNav = () => (
    <Nav aria-label="Sections">
      {navLinks.map((link) => (
        <NavLink key={link.href} href={link.href}>
          {link.label}
        </NavLink>
      ))}
    </Nav>
  )

  const renderGuestBoardsLink = () => {
    if (!isGuest) {
      return null
    }

    return <SignInLink to={landingPaths.boards}>Your boards</SignInLink>
  }

  const renderActions = () => {
    if (isSignedIn) {
      return (
        <Actions>
          <StartLink to={landingPaths.boards}>Your boards</StartLink>
        </Actions>
      )
    }

    return (
      <Actions>
        {renderGuestBoardsLink()}
        <SignInLink to={landingPaths.login}>Sign in</SignInLink>
        <StartButton type="button" disabled={isStarting} onClick={onStart}>
          Start a board
        </StartButton>
      </Actions>
    )
  }

  return (
    <Header>
      <Inner>
        {renderBrand()}
        {renderNav()}
        {renderActions()}
      </Inner>
    </Header>
  )
}
