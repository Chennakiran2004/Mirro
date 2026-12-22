import { PrimaryButton } from '../landing.styles'
import { WatchDemoButton } from '../WatchDemoButton'

import { Actions, Heading, Section } from './ClosingCall.styles'

type ClosingCallProps = {
  isStarting: boolean
  onStart: () => void
  onWatchDemo: () => void
}

export const ClosingCall = (props: ClosingCallProps) => {
  const { isStarting, onStart, onWatchDemo } = props

  const renderActions = () => (
    <Actions>
      <PrimaryButton type="button" disabled={isStarting} onClick={onStart}>
        Start a board, free
      </PrimaryButton>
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
