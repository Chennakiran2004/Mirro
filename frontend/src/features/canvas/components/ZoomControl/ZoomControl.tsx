import { observer } from 'mobx-react-lite'

import { useCanvasUiStore } from '../../providers/CanvasUiStoreProvider'

import { Control, LevelButton, StepButton } from './ZoomControl.styles'

export const ZoomControl = observer(() => {
  const canvasUiStore = useCanvasUiStore()

  const { zoomPercent, canZoomIn, canZoomOut, zoomIn, zoomOut, resetZoom } = canvasUiStore

  const renderZoomOut = () => (
    <StepButton type="button" aria-label="Zoom out" disabled={!canZoomOut} onClick={zoomOut}>
      −
    </StepButton>
  )

  const renderLevel = () => (
    <LevelButton type="button" aria-label="Reset zoom" onClick={resetZoom}>
      {zoomPercent}%
    </LevelButton>
  )

  const renderZoomIn = () => (
    <StepButton type="button" aria-label="Zoom in" disabled={!canZoomIn} onClick={zoomIn}>
      +
    </StepButton>
  )

  return (
    <Control>
      {renderZoomOut()}
      {renderLevel()}
      {renderZoomIn()}
    </Control>
  )
})
