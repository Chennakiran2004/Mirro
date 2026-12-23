import type { WireKind } from '@/shared/types/boardObject'

import { wireCatalog } from '../../services/wireCatalog'
import type { WireDefinition } from '../../services/wireCatalog'

import { Grid, Hint, Heading, PieceButton, Popover, Preview } from './WirePicker.styles'

type WirePickerProps = {
  activeKind: WireKind
  onPick: (kind: WireKind) => void
}

export const WirePicker = (props: WirePickerProps) => {
  const { activeKind, onPick } = props

  const renderPiece = (wire: WireDefinition) => (
    <PieceButton
      key={wire.kind}
      type="button"
      $active={wire.kind === activeKind}
      aria-pressed={wire.kind === activeKind}
      onClick={() => onPick(wire.kind)}
    >
      <Preview width="30" height="24" viewBox="0 0 24 20" aria-hidden="true">
        <path d={wire.preview} />
      </Preview>
      {wire.label}
    </PieceButton>
  )

  return (
    <Popover role="group" aria-label="Wireframe kit">
      <Heading>Wireframe kit</Heading>
      <Grid>{wireCatalog.map(renderPiece)}</Grid>
      <Hint>Pick a piece, then click the board to place it.</Hint>
    </Popover>
  )
}
