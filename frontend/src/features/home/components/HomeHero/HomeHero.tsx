import { PrimaryButton } from '../landing.styles'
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
  isStarting: boolean
  onStart: () => void
  onWatchDemo: () => void
}

export const HomeHero = (props: HomeHeroProps) => {
  const { isStarting, onStart, onWatchDemo } = props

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
      <PrimaryButton type="button" disabled={isStarting} onClick={onStart}>
        Start a board, free
      </PrimaryButton>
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
