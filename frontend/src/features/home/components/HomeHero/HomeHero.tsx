import { PrimaryLink } from '../landing.styles'
import { PromoVideo } from '../PromoVideo'
import { WatchDemoButton } from '../WatchDemoButton'

import {
  Actions,
  Headline,
  Hero,
  Highlight,
  Inner,
  Intro,
  Lead,
  Media,
  Tag,
} from './HomeHero.styles'

type HomeHeroProps = {
  startPath: string
  onWatchDemo: () => void
}

export const HomeHero = (props: HomeHeroProps) => {
  const { startPath, onWatchDemo } = props

  const renderHeadline = () => (
    <Headline>
      Think together on <Highlight>one board.</Highlight>
    </Headline>
  )

  const renderLead = () => (
    <Lead>
      Sticky notes, shapes and diagrams that sync the moment anyone moves them. When the board gets
      messy, the AI groups the notes, draws the diagram and writes the summary.
    </Lead>
  )

  const renderActions = () => (
    <Actions>
      <PrimaryLink to={startPath}>Start a board, free</PrimaryLink>
      <WatchDemoButton onClick={onWatchDemo} />
    </Actions>
  )

  const renderIntro = () => (
    <Intro>
      <Tag>Real-time whiteboard with an AI facilitator</Tag>
      {renderHeadline()}
      {renderLead()}
      {renderActions()}
    </Intro>
  )

  return (
    <Hero>
      <Inner>
        {renderIntro()}
        <Media>
          <PromoVideo />
        </Media>
      </Inner>
    </Hero>
  )
}
