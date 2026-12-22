import { useEffect, useRef } from 'react'
import type { MouseEvent } from 'react'

import { landingPaths, landingVideos } from '../../services/landingContent'

import {
  Actions,
  Backdrop,
  BoardLink,
  CloseButton,
  Footer,
  Header,
  Hint,
  Panel,
  StartButton,
  Title,
  Video,
} from './DemoDialog.styles'

type DemoDialogProps = {
  onStart: () => void
  onClose: () => void
}

const dialogTitle = 'Mirro in 50 seconds'

export const DemoDialog = (props: DemoDialogProps) => {
  const { onStart, onClose } = props

  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const previousFocus = document.activeElement

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    closeButtonRef.current?.focus()

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)

      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus()
      }
    }
  }, [onClose])

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose()
    }
  }

  const renderHeader = () => (
    <Header>
      <Title>{dialogTitle}</Title>
      <CloseButton ref={closeButtonRef} type="button" aria-label="Close video" onClick={onClose}>
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14">
          <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="2" />
        </svg>
      </CloseButton>
    </Header>
  )

  const renderVideo = () => (
    <Video
      src={landingVideos.demo.src}
      poster={landingVideos.demo.poster}
      controls
      autoPlay
      muted
      playsInline
      aria-label="Screen recording of Mirro: creating a board, live collaboration, AI clustering and text to diagram"
    />
  )

  const renderFooter = () => (
    <Footer>
      <Hint>Prefer to try it? The demo board is live and needs no account to watch.</Hint>
      <Actions>
        <BoardLink to={landingPaths.demoBoard}>Open the live board</BoardLink>
        <StartButton type="button" onClick={onStart}>
          Start a board, free
        </StartButton>
      </Actions>
    </Footer>
  )

  return (
    <Backdrop onMouseDown={handleBackdropClick}>
      <Panel role="dialog" aria-modal="true" aria-label={dialogTitle}>
        {renderHeader()}
        {renderVideo()}
        {renderFooter()}
      </Panel>
    </Backdrop>
  )
}
