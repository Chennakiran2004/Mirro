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
  isStarting: boolean
  onStart: () => void
}

export const LandingHeader = (props: LandingHeaderProps) => {
  const { isSignedIn, isStarting, onStart } = props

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
