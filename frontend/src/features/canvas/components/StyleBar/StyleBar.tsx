import { observer } from 'mobx-react-lite'
import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'

import type { TextAlign } from '@/shared/types/boardObject'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { worldToScreen } from '../../services/geometry'
import { imageService } from '../../services/imageService'
import { mindLayoutOptions, mindRoutingOptions } from '../../services/mindCatalog'
import {
  alignableTypes,
  arrowOptions,
  defaultAlignFor,
  defaultFontSize,
  fillSwatches,
  fillableTypes,
  fontSizes,
  routingOptions,
  stepFontSize,
  strokableTypes,
  strokeSwatches,
  textAligns,
  textColorSwatches,
  textColorTypes,
  textTypes,
} from '../../services/stylePalette'
import type { Swatch } from '../../services/stylePalette'
import { MindLayoutIcon } from '../MindLayoutIcon'

import {
  Bar,
  BarButton,
  Chip,
  Divider,
  FileInput,
  Group,
  Menu,
  MenuItem,
  MenuNote,
  Palette,
  SizeValue,
  SwatchButton,
} from './StyleBar.styles'

type ColorMenu = 'fill' | 'stroke' | 'color'

const menuLabels: Record<ColorMenu, string> = {
  fill: 'Fill colours',
  stroke: 'Border colours',
  color: 'Text colours',
}

const barHeight = 44

const gapAboveSelection = 14

const mindControlsGap = 46

const edgeMargin = 8

const halfBarWidth = 190

const fallbackTop = 64

const alignPaths: Record<TextAlign, string> = {
  left: 'M3 5h14M3 10h9M3 15h12',
  center: 'M3 5h14M5.5 10h9M4 15h12',
  right: 'M3 5h14M8 10h9M5 15h12',
}

const smallestFontSize = fontSizes[0] ?? defaultFontSize

const largestFontSize = fontSizes[fontSizes.length - 1] ?? defaultFontSize

export const StyleBar = observer(() => {
  const session = useBoardSession()

  const [openMenu, setOpenMenu] = useState<ColorMenu | 'layout' | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const { ui } = session

  const selected = session.selectedObjects
  const first = selected[0]

  if (
    !session.canEdit ||
    !first ||
    ui.editingId !== null ||
    session.isExporting ||
    ui.activeTool !== 'select'
  ) {
    return null
  }

  const hasFill = selected.some((object) => fillableTypes.includes(object.type))
  const hasStroke = selected.some((object) => strokableTypes.includes(object.type))
  const hasText = selected.some((object) => textTypes.includes(object.type))
  const hasTextColor = selected.some((object) => textColorTypes.includes(object.type))
  const hasAlign = selected.some((object) => alignableTypes.includes(object.type))

  const currentFill =
    selected.find((object) => fillableTypes.includes(object.type))?.style.fill ?? '#FFFFFF'
  const currentStroke =
    selected.find((object) => strokableTypes.includes(object.type))?.style.stroke ?? '#111111'
  const currentSize =
    selected.find((object) => textTypes.includes(object.type))?.style.fontSize ?? defaultFontSize
  const currentColor =
    selected.find((object) => textColorTypes.includes(object.type))?.style.color ?? '#111111'
  const connector = selected.find((object) => object.type === 'connector')
  const image = selected.length === 1 && first.type === 'image' ? first : undefined
  const mindNode = session.selectedMindNode
  const hasControlAbove = session.selectedMindControls.some((control) => control.spot === 'top')
  const hasControlBelow = session.selectedMindControls.some((control) => control.spot === 'bottom')
  const alignSource = selected.find((object) => alignableTypes.includes(object.type))
  const currentAlign = alignSource
    ? (alignSource.style.textAlign ?? defaultAlignFor(alignSource.type))
    : 'left'

  const resolvePosition = () => {
    const bounds = session.selectionBounds

    if (!bounds) {
      return { left: ui.viewportWidth / 2, top: fallbackTop }
    }

    const topLeft = worldToScreen({ x: bounds.x, y: bounds.y }, ui.viewport)
    const bottomRight = worldToScreen(
      { x: bounds.x + bounds.w, y: bounds.y + bounds.h },
      ui.viewport,
    )
    const centerX = (topLeft.x + bottomRight.x) / 2
    const above =
      topLeft.y - barHeight - gapAboveSelection - (hasControlAbove ? mindControlsGap : 0)
    const below = bottomRight.y + gapAboveSelection + (hasControlBelow ? mindControlsGap : 0)
    const top = above >= edgeMargin ? above : below
    const maxLeft = Math.max(halfBarWidth, ui.viewportWidth - halfBarWidth)

    return {
      left: Math.min(Math.max(centerX, halfBarWidth), maxLeft),
      top: Math.min(
        Math.max(top, edgeMargin),
        Math.max(edgeMargin, ui.viewportHeight - barHeight - edgeMargin),
      ),
    }
  }

  const toggleMenu = (menu: ColorMenu | 'layout') => {
    setOpenMenu((current) => (current === menu ? null : menu))
  }

  const pickColor = (menu: ColorMenu, value: string) => {
    session.applyStyle({ [menu]: value })
    setOpenMenu(null)
  }

  const renderPalette = (menu: ColorMenu, swatches: Swatch[], current: string) => {
    if (openMenu !== menu) {
      return null
    }

    return (
      <Palette role="group" aria-label={menuLabels[menu]}>
        {swatches.map((swatch) => (
          <SwatchButton
            key={swatch.value}
            type="button"
            $color={swatch.value}
            $active={swatch.value.toLowerCase() === current.toLowerCase()}
            aria-label={swatch.label}
            title={swatch.label}
            onClick={() => pickColor(menu, swatch.value)}
          />
        ))}
      </Palette>
    )
  }

  const renderFill = () => {
    if (!hasFill) {
      return null
    }

    return (
      <Group>
        <BarButton
          type="button"
          aria-label="Fill colour"
          aria-expanded={openMenu === 'fill'}
          onClick={() => toggleMenu('fill')}
        >
          <Chip $color={currentFill} />
          Fill
        </BarButton>
        {renderPalette('fill', fillSwatches, currentFill)}
      </Group>
    )
  }

  const renderStroke = () => {
    if (!hasStroke) {
      return null
    }

    return (
      <Group>
        <BarButton
          type="button"
          aria-label="Border colour"
          aria-expanded={openMenu === 'stroke'}
          onClick={() => toggleMenu('stroke')}
        >
          <Chip $color={currentStroke} $ring />
          Border
        </BarButton>
        {renderPalette('stroke', strokeSwatches, currentStroke)}
      </Group>
    )
  }

  const renderTextColor = () => {
    if (!hasTextColor) {
      return null
    }

    return (
      <Group>
        <BarButton
          type="button"
          aria-label="Text colour"
          aria-expanded={openMenu === 'color'}
          onClick={() => toggleMenu('color')}
        >
          <Chip $color={currentColor} />
          Text
        </BarButton>
        {renderPalette('color', textColorSwatches, currentColor)}
      </Group>
    )
  }

  const renderSize = () => {
    if (!hasText) {
      return null
    }

    return (
      <Group>
        <Divider />
        <BarButton
          type="button"
          aria-label="Smaller text"
          disabled={currentSize <= smallestFontSize}
          onClick={() => session.applyStyle({ fontSize: stepFontSize(currentSize, -1) })}
        >
          A−
        </BarButton>
        <SizeValue aria-label="Text size">{currentSize}</SizeValue>
        <BarButton
          type="button"
          aria-label="Larger text"
          disabled={currentSize >= largestFontSize}
          onClick={() => session.applyStyle({ fontSize: stepFontSize(currentSize, 1) })}
        >
          A+
        </BarButton>
      </Group>
    )
  }

  const renderAlign = () => {
    if (!hasAlign) {
      return null
    }

    return (
      <Group>
        <Divider />
        {textAligns.map((align) => (
          <BarButton
            key={align.value}
            type="button"
            $active={currentAlign === align.value}
            aria-label={align.label}
            aria-pressed={currentAlign === align.value}
            title={align.label}
            onClick={() => session.applyStyle({ textAlign: align.value })}
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d={alignPaths[align.value]} />
            </svg>
          </BarButton>
        ))}
      </Group>
    )
  }

  const renderOptionIcon = (path: string) => (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  )

  const renderConnector = () => {
    if (!connector) {
      return null
    }

    const currentRouting = connector.routing ?? 'straight'
    const currentArrows = connector.arrows ?? 'end'

    return (
      <Group>
        <Divider />
        {routingOptions.map((option) => (
          <BarButton
            key={option.value}
            type="button"
            $active={currentRouting === option.value}
            aria-label={option.label}
            aria-pressed={currentRouting === option.value}
            title={option.label}
            onClick={() => session.applyConnectorOptions({ routing: option.value })}
          >
            {renderOptionIcon(option.path)}
          </BarButton>
        ))}
        <Divider />
        {arrowOptions.map((option) => (
          <BarButton
            key={option.value}
            type="button"
            $active={currentArrows === option.value}
            aria-label={option.label}
            aria-pressed={currentArrows === option.value}
            title={option.label}
            onClick={() => session.applyConnectorOptions({ arrows: option.value })}
          >
            {renderOptionIcon(option.path)}
          </BarButton>
        ))}
      </Group>
    )
  }

  const renderMindLayout = () => {
    const currentLayout = session.mindLayout

    const pickLayout = (layout: (typeof mindLayoutOptions)[number]['value']) => {
      session.setMindLayout(layout)
      setOpenMenu(null)
    }

    const renderMenu = () => {
      if (openMenu !== 'layout') {
        return null
      }

      return (
        <Menu role="menu" aria-label="Mind map layout">
          {mindLayoutOptions.map((option) => (
            <MenuItem
              key={option.value}
              type="button"
              role="menuitemradio"
              aria-checked={currentLayout === option.value}
              $active={currentLayout === option.value}
              onClick={() => pickLayout(option.value)}
            >
              <MindLayoutIcon option={option} />
              {option.label}
              {option.note ? <MenuNote>{option.note}</MenuNote> : null}
            </MenuItem>
          ))}
        </Menu>
      )
    }

    return (
      <Group>
        <Divider />
        <BarButton
          type="button"
          aria-label="Mind map layout"
          aria-expanded={openMenu === 'layout'}
          onClick={() => toggleMenu('layout')}
        >
          Layout
        </BarButton>
        {renderMenu()}
      </Group>
    )
  }

  const renderMindLines = () => (
    <Group>
      <Divider />
      {mindRoutingOptions.map((option) => (
        <BarButton
          key={option.value}
          type="button"
          $active={session.mindRouting === option.value}
          aria-label={option.label}
          aria-pressed={session.mindRouting === option.value}
          title={option.label}
          onClick={() => session.setMindRouting(option.value)}
        >
          {renderOptionIcon(option.path)}
        </BarButton>
      ))}
    </Group>
  )

  const renderMindCollapse = (nodeId: string, isCollapsed: boolean) => {
    if (session.countMindBranches(nodeId) === 0) {
      return null
    }

    return (
      <Group>
        <Divider />
        <BarButton type="button" onClick={() => session.toggleMindCollapse(nodeId)}>
          {isCollapsed ? 'Expand' : 'Collapse'}
        </BarButton>
      </Group>
    )
  }

  const renderMind = () => {
    if (!mindNode) {
      return null
    }

    return (
      <>
        {renderMindLayout()}
        {renderMindLines()}
        {renderMindCollapse(mindNode.id, mindNode.collapsed === true)}
      </>
    )
  }

  const handleReplacement = (event: ChangeEvent<HTMLInputElement>) => {
    const [file] = event.target.files ?? []

    event.target.value = ''

    if (file && image) {
      void session.replaceImage(image.id, file)
    }
  }

  const renderImage = () => {
    if (!image) {
      return null
    }

    return (
      <Group>
        <BarButton type="button" onClick={() => fileInputRef.current?.click()}>
          Replace
        </BarButton>
        <BarButton type="button" onClick={() => ui.openCrop(image.id)}>
          Crop
        </BarButton>
        <BarButton type="button" onClick={() => void session.downloadImage(image.id)}>
          Download
        </BarButton>
        <FileInput
          ref={fileInputRef}
          type="file"
          aria-label="Choose a replacement image"
          accept={imageService.acceptAttribute}
          onChange={handleReplacement}
        />
      </Group>
    )
  }

  const position = resolvePosition()

  return (
    <Bar role="toolbar" aria-label="Style" $left={position.left} $top={position.top}>
      {renderFill()}
      {renderStroke()}
      {renderTextColor()}
      {renderSize()}
      {renderAlign()}
      {renderConnector()}
      {renderMind()}
      {renderImage()}
    </Bar>
  )
})
