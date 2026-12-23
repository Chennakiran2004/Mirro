import { observer } from 'mobx-react-lite'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { penColors, penModes, penWidths } from '../../services/penCatalog'

import {
  ColorButton,
  Heading,
  ModeButton,
  Popover,
  Row,
  WidthButton,
  WidthLine,
} from './PenPicker.styles'

export const PenPicker = observer(() => {
  const session = useBoardSession()

  const { penColor, penWidth, penMode, setPenColor, setPenWidth, setPenMode } = session.ui

  const renderColors = () =>
    penColors.map((color) => (
      <ColorButton
        key={color.value}
        type="button"
        $color={color.value}
        $active={color.value === penColor && penMode !== 'eraser'}
        aria-label={color.label}
        aria-pressed={color.value === penColor}
        title={color.label}
        onClick={() => setPenColor(color.value)}
      />
    ))

  const renderWidths = () =>
    penWidths.map((width) => (
      <WidthButton
        key={width.value}
        type="button"
        $active={width.value === penWidth}
        aria-label={width.label}
        aria-pressed={width.value === penWidth}
        title={width.label}
        onClick={() => setPenWidth(width.value)}
      >
        <WidthLine $height={width.value} />
      </WidthButton>
    ))

  const renderModes = () =>
    penModes.map((mode) => (
      <ModeButton
        key={mode.value}
        type="button"
        $active={mode.value === penMode}
        aria-pressed={mode.value === penMode}
        onClick={() => setPenMode(mode.value)}
      >
        {mode.label}
      </ModeButton>
    ))

  return (
    <Popover role="group" aria-label="Pen options">
      <Heading>Pen colour</Heading>
      <Row>{renderColors()}</Row>
      <Heading>Thickness</Heading>
      <Row>{renderWidths()}</Row>
      <Row>{renderModes()}</Row>
    </Popover>
  )
})
