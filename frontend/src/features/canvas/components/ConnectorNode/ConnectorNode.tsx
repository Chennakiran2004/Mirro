import type { KonvaEventObject } from 'konva/lib/Node'
import { observer } from 'mobx-react-lite'
import { Arrow, Group, Label, Tag, Text } from 'react-konva'
import { useTheme } from 'styled-components'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { routeConnector } from '../../services/connectorRoute'

type ConnectorNodeProps = {
  id: string
}

const labelFontSize = 13

const labelPadding = 5

export const ConnectorNode = observer((props: ConnectorNodeProps) => {
  const { id } = props

  const theme = useTheme()

  const session = useBoardSession()

  const connector = session.objects.get(id)
  const source = connector?.from ? session.objects.get(connector.from.objectId) : undefined
  const target = connector?.to ? session.objects.get(connector.to.objectId) : undefined

  if (!connector || !source || !target) {
    return null
  }

  const isSelected = session.ui.isSelected(id)
  const isEditing = session.ui.editingId === id
  const color = isSelected ? theme.colors.accent : (connector.style.stroke ?? theme.colors.ink)
  const arrows = connector.arrows ?? 'end'
  const route = routeConnector(source, target, connector.routing)

  const handlePress = (event: KonvaEventObject<MouseEvent>) => {
    session.handleObjectPress(id, event.evt.shiftKey)
  }

  const handleTouch = () => {
    session.handleObjectPress(id, false)
  }

  const handleDoubleClick = () => {
    session.startEditing(id)
  }

  const renderLine = () => (
    <Arrow
      id={id}
      name="board-object"
      points={route.points}
      bezier={route.isCurved}
      stroke={color}
      fill={color}
      strokeWidth={isSelected ? 2.5 : 1.5}
      lineJoin="round"
      pointerLength={10}
      pointerWidth={9}
      pointerAtBeginning={arrows === 'start' || arrows === 'both'}
      pointerAtEnding={arrows === 'end' || arrows === 'both'}
      hitStrokeWidth={14}
      onMouseDown={handlePress}
      onTouchStart={handleTouch}
      onDblClick={handleDoubleClick}
      onDblTap={handleDoubleClick}
    />
  )

  const renderLabel = () => {
    if (connector.text.length === 0 || isEditing) {
      return null
    }

    return (
      <Label
        x={route.labelPoint.x}
        y={route.labelPoint.y}
        ref={(node) => {
          node?.offsetX(node.width() / 2)
          node?.offsetY(node.height() / 2)
        }}
        onMouseDown={handlePress}
        onTouchStart={handleTouch}
        onDblClick={handleDoubleClick}
        onDblTap={handleDoubleClick}
      >
        <Tag fill={theme.colors.paper} cornerRadius={3} />
        <Text
          text={connector.text}
          padding={labelPadding}
          fontFamily={theme.fonts.body}
          fontSize={labelFontSize}
          fontStyle="500"
          fill={color}
        />
      </Label>
    )
  }

  return (
    <Group>
      {renderLine()}
      {renderLabel()}
    </Group>
  )
})
