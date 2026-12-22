import { PrimaryLink } from '../landing.styles'
import { WatchDemoButton } from '../WatchDemoButton'

import { Actions, Heading, Section } from './ClosingCall.styles'

type ClosingCallProps = {
  startPath: string
  onWatchDemo: () => void
}

export const ClosingCall = (props: ClosingCallProps) => {
  const { startPath, onWatchDemo } = props

  const renderActions = () => (
    <Actions>
      <PrimaryLink to={startPath}>Start a board, free</PrimaryLink>
      <WatchDemoButton onClick={onWatchDemo} />
    </Actions>
  )

  return (
    <Section>
      <Heading>Open a board and bring your team.</Heading>
      {renderActions()}
    </Section>
  )
}
