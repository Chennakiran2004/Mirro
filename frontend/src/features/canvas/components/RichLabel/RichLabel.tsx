import type { KonvaEventObject } from 'konva/lib/Node'
import { Fragment } from 'react'
import { Circle, Group, Label, Line, Rect, Tag, Text } from 'react-konva'
import { useTheme } from 'styled-components'

import type { TextAlign } from '@/shared/types/boardObject'

import { getChecklistProgress, layoutRichText } from '../../services/richText'
import type { PlacedRow } from '../../services/richText'
import { measureRun, toFontStyle } from '../../services/textMeasure'

type RichLabelProps = {
  text: string
  width: number
  height: number
  fontSize: number
  color: string
  align: TextAlign
  canToggle: boolean
  onToggle: (lineIndex: number) => void
}

const padding = 12

const badgeOffset = 11

const badgeWidth = 54

export const RichLabel = (props: RichLabelProps) => {
  const { text, width, height, fontSize, color, align, canToggle, onToggle } = props

  const theme = useTheme()

  const layout = layoutRichText(text, {
    width: width - padding * 2,
    fontSize,
    align,
    measure: measureRun,
  })

  const progress = getChecklistProgress(text)
  const boxSize = fontSize * 0.82
  const boxTop = (layout.lineHeight - boxSize) / 2

  const handleToggle = (event: KonvaEventObject<Event>, lineIndex: number) => {
    event.cancelBubble = true
    onToggle(lineIndex)
  }

  const renderBullet = (row: PlacedRow) => (
    <Circle
      x={row.markerX + fontSize * 0.4}
      y={row.y + layout.lineHeight / 2}
      radius={fontSize * 0.16}
      fill={color}
      listening={false}
    />
  )

  const renderTick = (row: PlacedRow) => {
    if (!row.checked) {
      return null
    }

    const left = row.markerX
    const top = row.y + boxTop

    return (
      <Line
        points={[
          left + boxSize * 0.2,
          top + boxSize * 0.52,
          left + boxSize * 0.42,
          top + boxSize * 0.74,
          left + boxSize * 0.8,
          top + boxSize * 0.26,
        ]}
        stroke={theme.colors.paper}
        strokeWidth={Math.max(1.5, fontSize * 0.12)}
        lineCap="round"
        lineJoin="round"
        listening={false}
      />
    )
  }

  const renderCheckbox = (row: PlacedRow) => (
    <>
      <Rect
        name="checkbox"
        x={row.markerX}
        y={row.y + boxTop}
        width={boxSize}
        height={boxSize}
        cornerRadius={2}
        fill={row.checked ? theme.colors.ink : theme.colors.paper}
        stroke={theme.colors.ink}
        strokeWidth={1.5}
        hitStrokeWidth={8}
        listening={canToggle}
        onClick={(event) => handleToggle(event, row.sourceLine)}
        onTap={(event) => handleToggle(event, row.sourceLine)}
      />
      {renderTick(row)}
    </>
  )

  const renderMarker = (row: PlacedRow) => {
    if (row.marker === 'bullet') {
      return renderBullet(row)
    }

    return row.marker === 'todo' ? renderCheckbox(row) : null
  }

  const renderRow = (row: PlacedRow, rowIndex: number) => (
    <Fragment key={rowIndex}>
      {renderMarker(row)}
      {row.runs.map((run, runIndex) => (
        <Text
          key={runIndex}
          x={run.x}
          y={row.y}
          text={run.text}
          height={layout.lineHeight}
          verticalAlign="middle"
          fontFamily={theme.fonts.body}
          fontSize={fontSize}
          fontStyle={toFontStyle(run)}
          textDecoration={run.strike ? 'line-through' : ''}
          fill={color}
          opacity={run.strike ? 0.6 : 1}
          listening={false}
        />
      ))}
    </Fragment>
  )

  const renderProgress = () => {
    if (!progress) {
      return null
    }

    return (
      <Label x={width - badgeWidth - padding / 2} y={-badgeOffset} listening={false}>
        <Tag fill={theme.colors.ink} cornerRadius={10} />
        <Text
          text={`${progress.done} of ${progress.total}`}
          width={badgeWidth}
          padding={5}
          align="center"
          fontFamily={theme.fonts.body}
          fontSize={11}
          fontStyle="bold"
          fill={theme.colors.onInk}
        />
      </Label>
    )
  }

  const clipText = (context: { rect: (x: number, y: number, w: number, h: number) => void }) => {
    context.rect(0, 0, width, height)
  }

  return (
    <>
      <Group clipFunc={clipText}>
        <Group x={padding} y={padding}>
          {layout.rows.map(renderRow)}
        </Group>
      </Group>
      {renderProgress()}
    </>
  )
}
