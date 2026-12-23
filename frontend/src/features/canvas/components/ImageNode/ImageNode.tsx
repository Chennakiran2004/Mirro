import { useEffect, useState } from 'react'
import { Image as KonvaImage, Rect, Text } from 'react-konva'
import { useTheme } from 'styled-components'

import { imageService } from '../../services/imageService'

type ImageNodeProps = {
  src: string | undefined
  crop?: number[]
  width: number
  height: number
}

type LoadState = 'loading' | 'ready' | 'failed'

export const ImageNode = (props: ImageNodeProps) => {
  const { src, crop, width, height } = props

  const theme = useTheme()

  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [state, setState] = useState<LoadState>('loading')

  useEffect(() => {
    let isCurrent = true

    if (!src) {
      setState('failed')

      return
    }

    setState('loading')

    imageService
      .load(src)
      .then((loaded) => {
        if (isCurrent) {
          setImage(loaded)
          setState('ready')
        }
      })
      .catch(() => {
        if (isCurrent) {
          setState('failed')
        }
      })

    return () => {
      isCurrent = false
    }
  }, [src])

  const renderPlaceholder = () => (
    <>
      <Rect
        width={width}
        height={height}
        fill={theme.colors.surfaceHover}
        stroke={theme.colors.ink}
        strokeWidth={1.5}
        dash={[6, 4]}
      />
      <Text
        text={state === 'failed' ? 'Image unavailable' : 'Loading image'}
        width={width}
        height={height}
        align="center"
        verticalAlign="middle"
        fontFamily={theme.fonts.body}
        fontSize={13}
        fill={theme.colors.muted}
        listening={false}
      />
    </>
  )

  if (state !== 'ready' || !image) {
    return renderPlaceholder()
  }

  const [cropX = 0, cropY = 0, cropW = 1, cropH = 1] = crop ?? []

  return (
    <KonvaImage
      image={image}
      width={width}
      height={height}
      crop={{
        x: cropX * image.naturalWidth,
        y: cropY * image.naturalHeight,
        width: cropW * image.naturalWidth,
        height: cropH * image.naturalHeight,
      }}
    />
  )
}
