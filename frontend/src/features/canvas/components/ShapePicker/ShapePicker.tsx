import type { ShapeKind } from '@/shared/types/boardObject'

import { shapeCatalog } from '../../services/shapeCatalog'
import type { ShapeDefinition } from '../../services/shapeCatalog'

import { Popover, Preview, ShapeButton } from './ShapePicker.styles'

type ShapePickerProps = {
  activeKind: ShapeKind
  onPick: (kind: ShapeKind) => void
}

const previewWidth = 24

const previewHeight = 18

const previewMargin = 2

export const ShapePicker = (props: ShapePickerProps) => {
  const { activeKind, onPick } = props

  const renderShape = (shape: ShapeDefinition) => (
    <ShapeButton
      key={shape.kind}
      type="button"
      $active={shape.kind === activeKind}
      aria-label={shape.label}
      aria-pressed={shape.kind === activeKind}
      title={shape.label}
      onClick={() => onPick(shape.kind)}
    >
      <Preview
        width={previewWidth + previewMargin * 2}
        height={previewHeight + previewMargin * 2}
        viewBox={`${-previewMargin} ${-previewMargin} ${previewWidth + previewMargin * 2} ${previewHeight + previewMargin * 2}`}
        aria-hidden="true"
      >
        <path d={shape.outline(previewWidth, previewHeight)} />
      </Preview>
    </ShapeButton>
  )

  return (
    <Popover role="group" aria-label="Shapes">
      {shapeCatalog.map(renderShape)}
    </Popover>
  )
}
