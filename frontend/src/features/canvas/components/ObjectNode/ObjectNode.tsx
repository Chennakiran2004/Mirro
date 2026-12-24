import type { KonvaEventObject } from 'konva/lib/Node'
import { observer } from 'mobx-react-lite'
import { Circle, Ellipse, Group, Line, Path, Rect, Text } from 'react-konva'
import { useTheme } from 'styled-components'

import type { BoardObject } from '@/shared/types/boardObject'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { defaultIconName } from '../../services/iconLibrary'
import { strokeTension, toLinePoints } from '../../services/penCatalog'
import { hasRichMarkup } from '../../services/richText'
import { getShape } from '../../services/shapeCatalog'
import { ConnectorNode } from '../ConnectorNode'
import { IconNode } from '../IconNode'
import { ImageNode } from '../ImageNode'
import { RichLabel } from '../RichLabel'
import { WireNode } from '../WireNode'

type ObjectNodeProps = {
  id: string
}

const textPadding = 12

const frameLabelOffset = 22

const strokeHitWidth = 18

const voteBadgeRadius = 15

const findRingGap = 6

const dimmedOpacity = 0.25

export const ObjectNode = observer((props: ObjectNodeProps) => {
  const { id } = props

  const theme = useTheme()

  const session = useBoardSession()

  const object = session.objects.get(id)

  if (!object) {
    return null
  }

  if (object.type === 'connector') {
    return <ConnectorNode id={id} />
  }

  const shapeType = object.type

  const { ui } = session

  const isEditing = ui.editingId === id
  const isConnectorSource = ui.connectorSourceId === id || ui.connectorTargetId === id
  const isDraggable = session.canEdit && ui.activeTool === 'select' && !isEditing

  const stroke = isConnectorSource ? theme.colors.accent : (object.style.stroke ?? theme.colors.ink)
  const strokeWidth = isConnectorSource ? 3 : 1.5
  const fontSize = object.style.fontSize ?? 16

  const handlePress = (event: KonvaEventObject<MouseEvent>) => {
    session.handleObjectPress(id, event.evt.shiftKey)
  }

  const handleTouch = () => {
    session.handleObjectPress(id, false)
  }

  const handleDoubleClick = () => {
    session.startEditing(id)
  }

  const handleDragStart = () => {
    session.beginDrag(id)
  }

  const handleDragMove = (event: KonvaEventObject<DragEvent>) => {
    session.dragTo({ x: event.target.x(), y: event.target.y() })
  }

  const handleDragEnd = () => {
    session.endDrag()
  }

  const handleTransformEnd = (event: KonvaEventObject<Event>) => {
    const node = event.target
    const w = object.w * node.scaleX()
    const h = object.h * node.scaleY()

    node.scale({ x: 1, y: 1 })

    session.resizeObject(id, { x: node.x(), y: node.y(), w, h })
  }

  const renderLabel = (
    current: BoardObject,
    defaultAlign: 'left' | 'center',
    verticalAlign: 'top' | 'middle',
    fitHeight = true,
  ) => {
    if (isEditing) {
      return null
    }

    return (
      <Text
        text={current.text}
        width={current.w}
        height={fitHeight ? current.h : undefined}
        padding={textPadding}
        align={current.style.textAlign ?? defaultAlign}
        verticalAlign={verticalAlign}
        fontFamily={theme.fonts.body}
        fontSize={fontSize}
        lineHeight={1.3}
        fill={current.style.color ?? theme.colors.ink}
        listening={false}
      />
    )
  }

  const handleVote = (event: KonvaEventObject<Event>) => {
    event.cancelBubble = true
    session.toggleVote(id)
  }

  const keepSelection = (event: KonvaEventObject<Event>) => {
    event.cancelBubble = true
  }

  const renderVotes = () => {
    const { facilitation } = session
    const count = facilitation.countFor(id)

    if (!facilitation.isVoting && count === 0) {
      return null
    }

    const isMine = session.hasVotedFor(id)
    const canVote = facilitation.isVoting && session.canEdit

    return (
      <Group
        x={object.w - 4}
        y={object.h - 4}
        name="vote-badge"
        listening={canVote}
        onMouseDown={keepSelection}
        onTouchStart={keepSelection}
        onClick={handleVote}
        onTap={handleVote}
      >
        <Circle
          radius={voteBadgeRadius}
          fill={isMine ? theme.colors.accent : theme.colors.paper}
          stroke={theme.colors.ink}
          strokeWidth={1.5}
        />
        <Text
          x={-voteBadgeRadius}
          y={-voteBadgeRadius}
          width={voteBadgeRadius * 2}
          height={voteBadgeRadius * 2}
          text={String(count)}
          align="center"
          verticalAlign="middle"
          fontFamily={theme.fonts.body}
          fontSize={14}
          fontStyle="bold"
          fill={theme.colors.ink}
          listening={false}
        />
      </Group>
    )
  }

  const renderStickyText = () => {
    if (isEditing) {
      return null
    }

    if (!hasRichMarkup(object.text)) {
      return renderLabel(object, 'left', 'top')
    }

    return (
      <RichLabel
        text={object.text}
        width={object.w}
        height={object.h}
        fontSize={fontSize}
        color={object.style.color ?? theme.colors.ink}
        align={object.style.textAlign ?? 'left'}
        canToggle={session.canEdit && ui.activeTool === 'select'}
        onToggle={(lineIndex) => session.toggleCheck(id, lineIndex)}
      />
    )
  }

  const renderSticky = () => (
    <>
      <Rect
        x={3}
        y={3}
        width={object.w}
        height={object.h}
        fill={theme.colors.ink}
        cornerRadius={2}
      />
      <Rect
        width={object.w}
        height={object.h}
        fill={object.style.fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        cornerRadius={2}
      />
      {renderStickyText()}
      {renderVotes()}
    </>
  )

  const renderRect = () => (
    <>
      <Rect
        width={object.w}
        height={object.h}
        fill={object.style.fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        cornerRadius={4}
      />
      {renderLabel(object, 'center', 'middle')}
    </>
  )

  const renderEllipse = () => (
    <>
      <Ellipse
        x={object.w / 2}
        y={object.h / 2}
        radiusX={object.w / 2}
        radiusY={object.h / 2}
        fill={object.style.fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
      {renderLabel(object, 'center', 'middle')}
    </>
  )

  const renderShape = () => {
    const shape = getShape(object.shape)
    const insetX = object.w * shape.textInset.x
    const insetY = object.h * shape.textInset.y

    return (
      <>
        <Path
          data={shape.outline(object.w, object.h)}
          fill={object.style.fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          lineJoin="round"
        />
        <Group x={insetX} y={insetY}>
          {renderLabel(
            { ...object, w: object.w - insetX * 2, h: object.h - insetY * 2 },
            'center',
            'middle',
          )}
        </Group>
      </>
    )
  }

  const renderIcon = () => (
    <IconNode
      name={object.icon ?? defaultIconName}
      color={object.style.stroke ?? theme.colors.ink}
      width={object.w}
      height={object.h}
    />
  )

  const renderImage = () => (
    <ImageNode src={object.src} crop={object.crop} width={object.w} height={object.h} />
  )

  const renderStroke = () => {
    const width = object.style.strokeWidth ?? 4

    return (
      <Line
        points={toLinePoints(object.points ?? [], object.w, object.h)}
        stroke={stroke}
        strokeWidth={width}
        opacity={object.style.opacity ?? 1}
        tension={strokeTension}
        lineCap="round"
        lineJoin="round"
        hitStrokeWidth={Math.max(strokeHitWidth, width)}
      />
    )
  }

  const renderWire = () => (
    <WireNode
      kind={object.wire ?? 'button'}
      text={object.text}
      width={object.w}
      height={object.h}
      stroke={stroke}
      fontSize={fontSize}
      isEditing={isEditing}
    />
  )

  const renderText = () => (
    <>
      <Rect width={object.w} height={object.h} fill="transparent" />
      {renderLabel(object, 'left', 'top', false)}
    </>
  )

  const renderFrame = () => (
    <>
      <Rect
        width={object.w}
        height={object.h}
        stroke={stroke}
        strokeWidth={strokeWidth}
        dash={[6, 4]}
        cornerRadius={4}
        fillEnabled={false}
        hitStrokeWidth={14}
      />
      <Text
        y={-frameLabelOffset}
        text={isEditing ? '' : object.text}
        fontFamily={theme.fonts.body}
        fontSize={fontSize}
        fontStyle="600"
        fill={object.style.color ?? theme.colors.muted}
      />
    </>
  )

  const renderers = {
    sticky: renderSticky,
    rect: renderRect,
    ellipse: renderEllipse,
    shape: renderShape,
    icon: renderIcon,
    image: renderImage,
    stroke: renderStroke,
    wire: renderWire,
    text: renderText,
    frame: renderFrame,
  }

  const renderBody = () => renderers[shapeType]()

  const renderFindRing = () => {
    if (session.findActiveId !== id) {
      return null
    }

    return (
      <Rect
        x={-findRingGap}
        y={-findRingGap}
        width={object.w + findRingGap * 2}
        height={object.h + findRingGap * 2}
        stroke={theme.colors.accent}
        strokeWidth={4}
        cornerRadius={4}
        listening={false}
      />
    )
  }

  return (
    <Group
      id={id}
      name="board-object"
      x={object.x}
      y={object.y}
      opacity={session.isDimmedByFind(id) ? dimmedOpacity : 1}
      draggable={isDraggable}
      onMouseDown={handlePress}
      onTouchStart={handleTouch}
      onDblClick={handleDoubleClick}
      onDblTap={handleDoubleClick}
      onDragStart={handleDragStart}
      onDragMove={handleDragMove}
      onDragEnd={handleDragEnd}
      onTransformEnd={handleTransformEnd}
    >
      {renderBody()}
      {renderFindRing()}
    </Group>
  )
})
