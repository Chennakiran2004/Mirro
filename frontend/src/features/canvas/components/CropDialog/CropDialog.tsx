import { observer } from 'mobx-react-lite'
import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, SyntheticEvent } from 'react'

import { Button, Dialog } from '@/shared/components'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { imageService } from '../../services/imageService'
import { adjustCrop, fitInside, fullCrop, isFullCrop, readCrop } from '../../services/imageCrop'
import type { CropHandle, CropRect } from '../../services/imageCrop'

import { Actions, Area, Buttons, Frame, Handle, Hint, Picture, Shade } from './CropDialog.styles'

type DragState = {
  handle: CropHandle
  startX: number
  startY: number
  startCrop: CropRect
}

const previewLimit = { width: 420, height: 320 }

const corners: Array<Exclude<CropHandle, 'move'>> = ['nw', 'ne', 'sw', 'se']

const percent = (value: number) => `${value * 100}%`

export const CropDialog = observer(() => {
  const session = useBoardSession()

  const { cropId, closeCrop } = session.ui

  const image = cropId ? session.objects.get(cropId) : undefined

  const [crop, setCrop] = useState<CropRect>(fullCrop)
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)

  const dragRef = useRef<DragState | null>(null)

  useEffect(() => {
    setCrop(readCrop(image?.crop))
    setSize(null)
  }, [cropId])

  if (!image || image.type !== 'image' || !image.src) {
    return null
  }

  const pictureUrl = imageService.resolveUrl(image.src)

  const handleLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = event.currentTarget

    setSize(fitInside(naturalWidth, naturalHeight, previewLimit.width, previewLimit.height))
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLElement>, handle: CropHandle) => {
    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { handle, startX: event.clientX, startY: event.clientY, startCrop: crop }
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current

    if (!drag || !size) {
      return
    }

    setCrop(
      adjustCrop(
        drag.startCrop,
        drag.handle,
        (event.clientX - drag.startX) / size.width,
        (event.clientY - drag.startY) / size.height,
      ),
    )
  }

  const handlePointerUp = () => {
    dragRef.current = null
  }

  const handleApply = () => {
    session.cropImage(image.id, crop)
    closeCrop()
  }

  const renderHandle = (corner: Exclude<CropHandle, 'move'>) => (
    <Handle
      key={corner}
      $corner={corner}
      aria-hidden="true"
      onPointerDown={(event) => handlePointerDown(event, corner)}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    />
  )

  const renderFrame = () => {
    if (!size) {
      return null
    }

    return (
      <>
        <Shade />
        <Frame
          data-testid="crop-frame"
          style={{
            left: percent(crop[0]),
            top: percent(crop[1]),
            width: percent(crop[2]),
            height: percent(crop[3]),
            backgroundImage: `url("${pictureUrl}")`,
            backgroundSize: `${size.width}px ${size.height}px`,
            backgroundPosition: `${-crop[0] * size.width}px ${-crop[1] * size.height}px`,
          }}
          onPointerDown={(event) => handlePointerDown(event, 'move')}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
          {corners.map(renderHandle)}
        </Frame>
      </>
    )
  }

  const renderArea = () => (
    <Area style={size ? { width: size.width, height: size.height } : undefined}>
      <Picture src={pictureUrl} alt="" draggable={false} onLoad={handleLoad} />
      {renderFrame()}
    </Area>
  )

  const renderActions = () => (
    <Actions>
      <Hint>
        Drag the corners or move the frame. The original stays, so you can crop again later.
      </Hint>
      <Buttons>
        <Button variant="outline" disabled={isFullCrop(crop)} onClick={() => setCrop(fullCrop)}>
          Reset
        </Button>
        <Button onClick={handleApply}>Apply crop</Button>
      </Buttons>
    </Actions>
  )

  return (
    <Dialog title="Crop image" onClose={closeCrop}>
      {renderArea()}
      {renderActions()}
    </Dialog>
  )
})
