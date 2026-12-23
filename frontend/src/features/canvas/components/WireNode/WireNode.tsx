import type { ReactNode } from 'react'
import { Circle, Line, Path, Rect, Text } from 'react-konva'
import { useTheme } from 'styled-components'

import type { WireKind } from '@/shared/types/boardObject'

import { splitItems } from '../../services/wireCatalog'

type WireNodeProps = {
  kind: WireKind
  text: string
  width: number
  height: number
  stroke: string
  fontSize: number
  isEditing: boolean
}

const placeholderFill = '#D9D9D9'

const softFill = '#F1F1F1'

const lineWidth = 1.5

const controlPadding = 12

const browserBarHeight = 34

const phoneRadius = 28

export const WireNode = (props: WireNodeProps) => {
  const { kind, text, width, height, stroke, fontSize, isEditing } = props

  const theme = useTheme()

  const label = isEditing ? '' : text

  const renderText = (
    content: string,
    box: { x: number; y: number; w: number; h: number },
    options: { align?: 'left' | 'center' | 'right'; fill?: string; bold?: boolean } = {},
  ) => (
    <Text
      x={box.x}
      y={box.y}
      width={Math.max(0, box.w)}
      height={box.h}
      text={content}
      align={options.align ?? 'left'}
      verticalAlign="middle"
      wrap="none"
      ellipsis
      fontFamily={theme.fonts.body}
      fontSize={fontSize}
      fontStyle={options.bold ? 'bold' : 'normal'}
      fill={options.fill ?? theme.colors.ink}
      listening={false}
    />
  )

  const renderBar = (x: number, y: number, w: number, h = 8, fill = placeholderFill) => (
    <Rect x={x} y={y} width={Math.max(0, w)} height={h} fill={fill} listening={false} />
  )

  const renderButton = () => (
    <>
      <Rect width={width} height={height} fill={stroke} cornerRadius={6} />
      {renderText(
        label,
        { x: 0, y: 0, w: width, h: height },
        { align: 'center', fill: theme.colors.paper, bold: true },
      )}
    </>
  )

  const renderInput = () => (
    <>
      <Rect
        width={width}
        height={height}
        fill={theme.colors.paper}
        stroke={stroke}
        strokeWidth={lineWidth}
        cornerRadius={4}
      />
      {renderText(
        label,
        { x: controlPadding, y: 0, w: width - controlPadding * 2, h: height },
        { fill: theme.colors.muted },
      )}
    </>
  )

  const renderCheckbox = () => {
    const box = Math.min(height, 20)
    const top = (height - box) / 2

    return (
      <>
        <Rect width={width} height={height} fill="transparent" />
        <Rect
          y={top}
          width={box}
          height={box}
          fill={theme.colors.paper}
          stroke={stroke}
          strokeWidth={lineWidth}
          cornerRadius={3}
        />
        {renderText(label, { x: box + 10, y: 0, w: width - box - 10, h: height })}
      </>
    )
  }

  const renderToggle = () => {
    const trackHeight = Math.min(height, 22)
    const trackWidth = trackHeight * 1.8
    const top = (height - trackHeight) / 2

    return (
      <>
        <Rect width={width} height={height} fill="transparent" />
        <Rect
          y={top}
          width={trackWidth}
          height={trackHeight}
          fill={stroke}
          cornerRadius={trackHeight / 2}
        />
        <Circle
          x={trackWidth - trackHeight / 2}
          y={height / 2}
          radius={trackHeight / 2 - 3}
          fill={theme.colors.paper}
        />
        {renderText(label, { x: trackWidth + 10, y: 0, w: width - trackWidth - 10, h: height })}
      </>
    )
  }

  const renderDropdown = () => (
    <>
      <Rect
        width={width}
        height={height}
        fill={theme.colors.paper}
        stroke={stroke}
        strokeWidth={lineWidth}
        cornerRadius={4}
      />
      {renderText(label, {
        x: controlPadding,
        y: 0,
        w: width - controlPadding * 2 - 20,
        h: height,
      })}
      <Line
        points={[
          width - 26,
          height / 2 - 3,
          width - 20,
          height / 2 + 3,
          width - 14,
          height / 2 - 3,
        ]}
        stroke={stroke}
        strokeWidth={lineWidth}
        lineCap="round"
        lineJoin="round"
      />
    </>
  )

  const renderTabs = () => {
    const items = splitItems(label)
    const tabWidth = items.length > 0 ? width / items.length : width

    return (
      <>
        <Rect width={width} height={height} fill="transparent" />
        <Line points={[0, height, width, height]} stroke={stroke} strokeWidth={lineWidth} />
        <Rect y={height - 3} width={tabWidth} height={3} fill={stroke} />
        {items.map((item, index) => (
          <Text
            key={`${item}-${index}`}
            x={index * tabWidth}
            width={tabWidth}
            height={height - 4}
            text={item}
            align="center"
            verticalAlign="middle"
            wrap="none"
            ellipsis
            fontFamily={theme.fonts.body}
            fontSize={fontSize}
            fontStyle={index === 0 ? 'bold' : 'normal'}
            fill={index === 0 ? theme.colors.ink : theme.colors.muted}
            listening={false}
          />
        ))}
      </>
    )
  }

  const renderCard = () => (
    <>
      <Rect
        width={width}
        height={height}
        fill={theme.colors.paper}
        stroke={stroke}
        strokeWidth={lineWidth}
        cornerRadius={8}
      />
      {renderText(
        label,
        { x: controlPadding + 4, y: controlPadding, w: width - controlPadding * 2 - 8, h: 28 },
        { bold: true },
      )}
      {renderBar(controlPadding + 4, 56, width - controlPadding * 2 - 8)}
      {renderBar(controlPadding + 4, 74, (width - controlPadding * 2 - 8) * 0.8)}
      {renderBar(controlPadding + 4, 92, (width - controlPadding * 2 - 8) * 0.6)}
    </>
  )

  const renderNavbar = () => {
    const items = splitItems(label)
    const logo = Math.min(28, height - 16)
    const itemWidth = 96
    const linksStart = Math.max(logo + 40, width - controlPadding - items.length * itemWidth)

    return (
      <>
        <Rect
          width={width}
          height={height}
          fill={theme.colors.paper}
          stroke={stroke}
          strokeWidth={lineWidth}
        />
        <Rect
          x={controlPadding + 4}
          y={(height - logo) / 2}
          width={logo}
          height={logo}
          fill={stroke}
          cornerRadius={4}
        />
        {items.map((item, index) => (
          <Text
            key={`${item}-${index}`}
            x={linksStart + index * itemWidth}
            width={itemWidth}
            height={height}
            text={item}
            align="center"
            verticalAlign="middle"
            wrap="none"
            ellipsis
            fontFamily={theme.fonts.body}
            fontSize={fontSize}
            fill={theme.colors.ink}
            listening={false}
          />
        ))}
      </>
    )
  }

  const renderImage = () => (
    <>
      <Rect width={width} height={height} fill={softFill} stroke={stroke} strokeWidth={lineWidth} />
      <Line points={[0, 0, width, height]} stroke={stroke} strokeWidth={1} listening={false} />
      <Line points={[width, 0, 0, height]} stroke={stroke} strokeWidth={1} listening={false} />
    </>
  )

  const renderAvatar = () => {
    const radius = Math.min(width, height) / 2

    return (
      <>
        <Circle
          x={width / 2}
          y={height / 2}
          radius={radius}
          fill={softFill}
          stroke={stroke}
          strokeWidth={lineWidth}
        />
        <Circle x={width / 2} y={height / 2 - radius * 0.22} radius={radius * 0.3} fill={stroke} />
        <Path
          x={width / 2}
          y={height / 2}
          data={`M${-radius * 0.58} ${radius * 0.72}C${-radius * 0.5} ${radius * 0.1} ${radius * 0.5} ${radius * 0.1} ${radius * 0.58} ${radius * 0.72}Z`}
          fill={stroke}
        />
      </>
    )
  }

  const renderBrowser = () => (
    <>
      <Rect
        width={width}
        height={height}
        stroke={stroke}
        strokeWidth={lineWidth}
        cornerRadius={8}
        fillEnabled={false}
        hitStrokeWidth={14}
      />
      <Rect
        width={width}
        height={browserBarHeight}
        fill={softFill}
        stroke={stroke}
        strokeWidth={lineWidth}
        cornerRadius={[8, 8, 0, 0]}
      />
      {[0, 1, 2].map((dot) => (
        <Circle
          key={dot}
          x={18 + dot * 16}
          y={browserBarHeight / 2}
          radius={4.5}
          stroke={stroke}
          strokeWidth={lineWidth}
          listening={false}
        />
      ))}
      <Rect
        x={72}
        y={8}
        width={Math.max(0, width - 92)}
        height={browserBarHeight - 16}
        fill={theme.colors.paper}
        stroke={stroke}
        strokeWidth={1}
        cornerRadius={9}
        listening={false}
      />
      <Text
        x={84}
        y={8}
        width={Math.max(0, width - 116)}
        height={browserBarHeight - 16}
        text={label}
        verticalAlign="middle"
        wrap="none"
        ellipsis
        fontFamily={theme.fonts.body}
        fontSize={12}
        fill={theme.colors.muted}
        listening={false}
      />
    </>
  )

  const renderPhone = () => (
    <>
      <Rect
        width={width}
        height={height}
        stroke={stroke}
        strokeWidth={lineWidth * 1.5}
        cornerRadius={phoneRadius}
        fillEnabled={false}
        hitStrokeWidth={16}
      />
      <Rect x={width / 2 - 36} y={12} width={72} height={6} fill={stroke} cornerRadius={3} />
      <Rect
        x={width / 2 - 48}
        y={height - 16}
        width={96}
        height={4}
        fill={placeholderFill}
        cornerRadius={2}
        listening={false}
      />
    </>
  )

  const renderers: Record<WireKind, () => ReactNode> = {
    button: renderButton,
    input: renderInput,
    checkbox: renderCheckbox,
    toggle: renderToggle,
    dropdown: renderDropdown,
    tabs: renderTabs,
    card: renderCard,
    navbar: renderNavbar,
    image: renderImage,
    avatar: renderAvatar,
    browser: renderBrowser,
    phone: renderPhone,
  }

  return <>{renderers[kind]()}</>
}
