import { useEffect, useState } from 'react'
import { Image as KonvaImage, Rect } from 'react-konva'

import { iconLibrary, iconRenderSize } from '../../services/iconLibrary'

type IconNodeProps = {
  name: string
  color: string
  width: number
  height: number
}

export const IconNode = (props: IconNodeProps) => {
  const { name, color, width, height } = props

  const [image, setImage] = useState<HTMLImageElement | null>(null)

  useEffect(() => {
    let isCurrent = true

    iconLibrary
      .getImage(name, color, iconRenderSize)
      .then((loaded) => {
        if (isCurrent) {
          setImage(loaded)
        }
      })
      .catch(() => {
        if (isCurrent) {
          setImage(null)
        }
      })

    return () => {
      isCurrent = false
    }
  }, [name, color])

  const renderImage = () => {
    if (!image) {
      return null
    }

    return <KonvaImage image={image} width={width} height={height} listening={false} />
  }

  return (
    <>
      <Rect width={width} height={height} fill="transparent" />
      {renderImage()}
    </>
  )
}
