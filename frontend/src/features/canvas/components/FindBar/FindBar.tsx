import { observer } from 'mobx-react-lite'
import { useEffect, useRef } from 'react'
import type { ChangeEvent, KeyboardEvent } from 'react'

import { useBoardSession } from '../../providers/BoardSessionProvider'

import { Bar, CloseButton, Count, Hint, Input, Row, StepButton, Steps } from './FindBar.styles'

export const FindBar = observer(() => {
  const session = useBoardSession()

  const inputRef = useRef<HTMLInputElement>(null)

  const { isFindOpen, findQuery } = session.ui

  const total = session.findMatchIds.length

  useEffect(() => {
    if (isFindOpen) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [isFindOpen])

  if (!isFindOpen) {
    return null
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    session.setFindQuery(event.target.value)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      session.stepFind(event.shiftKey ? -1 : 1)
    }

    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      session.closeFind()
    }
  }

  const describeCount = () => {
    if (findQuery.trim() === '') {
      return ''
    }

    return total === 0 ? 'No matches' : `${session.findPosition} of ${total}`
  }

  const renderInput = () => (
    <Row>
      <Input
        ref={inputRef}
        type="search"
        aria-label="Find on board"
        placeholder="Find on board"
        value={findQuery}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
      />
      <Count role="status">{describeCount()}</Count>
      <CloseButton type="button" aria-label="Close find" onClick={session.closeFind}>
        ×
      </CloseButton>
    </Row>
  )

  const renderSteps = () => (
    <Row>
      <Hint>Enter for next, Esc to close</Hint>
      <Steps>
        <StepButton type="button" disabled={total === 0} onClick={() => session.stepFind(-1)}>
          Previous
        </StepButton>
        <StepButton type="button" disabled={total === 0} onClick={() => session.stepFind(1)}>
          Next
        </StepButton>
      </Steps>
    </Row>
  )

  return (
    <Bar role="search">
      {renderInput()}
      {renderSteps()}
    </Bar>
  )
})
