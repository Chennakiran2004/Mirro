import { observer } from 'mobx-react-lite'
import { useEffect, useState } from 'react'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import {
  formatClock,
  getRemainingMs,
  timerPresets,
  votesPerUser,
} from '../../services/facilitation'

import {
  Bar,
  BarButton,
  Clock,
  Divider,
  Label,
  Menu,
  MenuButton,
  Section,
} from './FacilitationBar.styles'

const tickMs = 250

export const FacilitationBar = observer(() => {
  const session = useBoardSession()

  const [, setTick] = useState(0)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const { facilitation, canEdit } = session
  const { timer, isVoting, hasVotes, hasTimer } = facilitation

  const isRunning = timer.endsAt !== null

  useEffect(() => {
    if (!isRunning) {
      return
    }

    const interval = window.setInterval(() => setTick((tick) => tick + 1), tickMs)

    return () => {
      window.clearInterval(interval)
    }
  }, [isRunning])

  const remaining = getRemainingMs(timer, Date.now())
  const isTimeUp = remaining === 0

  const handlePreset = (ms: number) => {
    setIsMenuOpen(false)
    session.startTimer(ms)
  }

  const renderPresets = () => {
    if (!isMenuOpen) {
      return null
    }

    return (
      <Menu role="group" aria-label="Timer length">
        {timerPresets.map((preset) => (
          <MenuButton key={preset.ms} type="button" onClick={() => handlePreset(preset.ms)}>
            {preset.label}
          </MenuButton>
        ))}
      </Menu>
    )
  }

  const renderTimerControls = () => {
    if (!canEdit) {
      return null
    }

    const toggle = isRunning ? (
      <BarButton type="button" onClick={session.pauseTimer}>
        Pause
      </BarButton>
    ) : (
      <BarButton type="button" onClick={session.resumeTimer}>
        Resume
      </BarButton>
    )

    return (
      <>
        {isTimeUp ? null : toggle}
        <BarButton type="button" onClick={session.resetTimer}>
          Reset
        </BarButton>
      </>
    )
  }

  const renderTimer = () => {
    if (hasTimer && remaining !== null) {
      return (
        <Section>
          <Clock role="timer" aria-label="Time left" $ended={isTimeUp}>
            {isTimeUp ? "Time's up" : formatClock(remaining)}
          </Clock>
          {renderTimerControls()}
        </Section>
      )
    }

    if (!canEdit) {
      return null
    }

    return (
      <Section>
        <BarButton
          type="button"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
        >
          Timer
        </BarButton>
        {renderPresets()}
      </Section>
    )
  }

  const renderVoting = () => {
    if (isVoting) {
      return (
        <Section>
          <Label role="status">
            {canEdit
              ? `Voting: ${session.votesLeft} of ${votesPerUser} votes left`
              : 'Voting is open'}
          </Label>
          {canEdit ? (
            <BarButton type="button" $primary onClick={session.endVoting}>
              End voting
            </BarButton>
          ) : null}
        </Section>
      )
    }

    if (!canEdit) {
      return null
    }

    return (
      <Section>
        <BarButton type="button" onClick={session.startVoting}>
          Start voting
        </BarButton>
        {hasVotes ? (
          <BarButton type="button" onClick={session.clearVotes}>
            Clear votes
          </BarButton>
        ) : null}
      </Section>
    )
  }

  const timerSection = renderTimer()
  const votingSection = renderVoting()

  if (!timerSection && !votingSection) {
    return null
  }

  return (
    <Bar role="toolbar" aria-label="Facilitation">
      {timerSection}
      {timerSection && votingSection ? <Divider /> : null}
      {votingSection}
    </Bar>
  )
})
