import { landingPaths } from '../../services/landingContent'

import { Footer, FooterLink, Inner, Links, Name } from './LandingFooter.styles'

type LandingFooterProps = {
  isSignedIn: boolean
}

export const LandingFooter = (props: LandingFooterProps) => {
  const { isSignedIn } = props

  const renderAccountLink = () => {
    if (isSignedIn) {
      return <FooterLink to={landingPaths.boards}>Your boards</FooterLink>
    }

    return <FooterLink to={landingPaths.login}>Sign in</FooterLink>
  }

  return (
    <Footer>
      <Inner>
        <Name>Mirro</Name>
        <Links aria-label="Footer">
          <FooterLink to={landingPaths.demoBoard}>Live demo</FooterLink>
          {renderAccountLink()}
        </Links>
      </Inner>
    </Footer>
  )
}
