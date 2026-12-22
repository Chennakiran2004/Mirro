import { Headline, Hero, Lead, OpenBoardLink } from './HomeHero.styles'

type HomeHeroProps = {
  boardPath: string
}

export const HomeHero = (props: HomeHeroProps) => {
  const { boardPath } = props

  const renderHeadline = () => <Headline>Think together on one board.</Headline>

  const renderLead = () => (
    <Lead>
      Mirro is a real-time whiteboard for sticky notes, shapes and diagrams, with an AI facilitator
      that organises what your team writes.
    </Lead>
  )

  const renderAction = () => <OpenBoardLink to={boardPath}>Open the demo board</OpenBoardLink>

  return (
    <Hero>
      {renderHeadline()}
      {renderLead()}
      {renderAction()}
    </Hero>
  )
}
