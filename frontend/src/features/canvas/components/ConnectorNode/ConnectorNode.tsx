import type { KonvaEventObject } from 'konva/lib/Node'
import { observer } from 'mobx-react-lite'
import { Arrow } from 'react-konva'
import { useTheme } from 'styled-components'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { connectorPoints } from '../../services/geometry'

type ConnectorNodeProps = {
  id: string
}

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
  const color = isSelected ? theme.colors.accent : (connector.style.stroke ?? theme.colors.ink)

  const handlePress = (event: KonvaEventObject<MouseEvent>) => {
    session.handleObjectPress(id, event.evt.shiftKey)
  }

  const renderArrow = () => (
    <Arrow
      id={id}
      name="board-object"
      points={connectorPoints(source, target)}
      stroke={color}
      fill={color}
      strokeWidth={isSelected ? 2.5 : 1.5}
      pointerLength={10}
      pointerWidth={9}
      hitStrokeWidth={14}
      onMouseDown={handlePress}
    />
  )

  return renderArrow()
})
