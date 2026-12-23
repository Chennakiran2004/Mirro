import { useMemo } from 'react'

import type { TemplateObject } from '@/shared/types/templateObject'

import { buildPreview } from '../../services/templatePreview'
import type { PreviewLine, PreviewShape } from '../../services/templatePreview'

import { Frame, Line, Shape } from './TemplatePreview.styles'

type TemplatePreviewProps = {
  objects: TemplateObject[]
}

const padding = 0.08

export const TemplatePreview = (props: TemplatePreviewProps) => {
  const { objects } = props

  const preview = useMemo(() => buildPreview(objects), [objects])

  const margin = Math.max(preview.width, preview.height) * padding
  const strokeWidth = Math.max(preview.width, preview.height) / 160

  const renderLine = (line: PreviewLine, index: number) => (
    <Line key={index} {...line} strokeWidth={strokeWidth} />
  )

  const renderShape = (shape: PreviewShape, index: number) => (
    <Shape
      key={index}
      x={shape.x}
      y={shape.y}
      width={shape.w}
      height={shape.h}
      rx={shape.radius}
      fill={shape.fill}
      strokeWidth={strokeWidth}
      strokeDasharray={shape.isDashed ? `${strokeWidth * 4} ${strokeWidth * 3}` : undefined}
    />
  )

  return (
    <Frame
      viewBox={`${-margin} ${-margin} ${preview.width + margin * 2} ${preview.height + margin * 2}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      {preview.lines.map(renderLine)}
      {preview.shapes.map(renderShape)}
    </Frame>
  )
}
