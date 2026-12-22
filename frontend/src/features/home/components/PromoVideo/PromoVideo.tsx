import { useEffect, useRef, useState } from 'react'

import { landingVideos } from '../../services/landingContent'

import { Frame, ToggleButton, Video } from './PromoVideo.styles'

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

export const PromoVideo = () => {
  const videoRef = useRef<HTMLVideoElement>(null)

  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current

    if (!video || window.matchMedia(reducedMotionQuery).matches) {
      return
    }

    video.play().catch(() => undefined)
  }, [])

  const handleToggle = () => {
    const video = videoRef.current

    if (!video) {
      return
    }

    if (video.paused) {
      video.play().catch(() => undefined)
    } else {
      video.pause()
    }
  }

  const renderIcon = () => {
    const path = isPlaying ? 'M1 1h3v12H1zM8 1h3v12H8z' : 'M2 1l10 6-10 6z'

    return (
      <svg aria-hidden="true" width="12" height="14" viewBox="0 0 12 14">
        <path d={path} fill="currentColor" />
      </svg>
    )
  }

  return (
    <Frame>
      <Video
        ref={videoRef}
        src={landingVideos.promo.src}
        poster={landingVideos.promo.poster}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="Animation of sticky notes being added to a Mirro board, sorted into themes by the AI and turned into a diagram"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      <ToggleButton
        type="button"
        aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
        onClick={handleToggle}
      >
        {renderIcon()}
      </ToggleButton>
    </Frame>
  )
}
