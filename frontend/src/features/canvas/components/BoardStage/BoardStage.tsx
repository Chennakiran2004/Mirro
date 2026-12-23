import type Konva from 'konva'
import type { KonvaEventObject } from 'konva/lib/Node'
import { observer } from 'mobx-react-lite'
import { useEffect, useRef, useState } from 'react'
import type { DragEvent } from 'react'
import { Layer, Line, Rect, Stage } from 'react-konva'
import { useTheme } from 'styled-components'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { exportStageRegion, waitForPaint } from '../../services/exportImage'
import { normalizeRect, screenToWorld } from '../../services/geometry'
import type { Point } from '../../services/geometry'
import { imageService } from '../../services/imageService'
import { appendPoint, strokeTension } from '../../services/penCatalog'
import { placeableTools } from '../../services/toolCatalog'
import { DraftStrokes } from '../DraftStrokes'
import { FacilitationBar } from '../FacilitationBar'
import { MindControls } from '../MindControls'
import { NoticeToast } from '../NoticeToast'
import { ObjectNode } from '../ObjectNode'
import { RemoteCursors } from '../RemoteCursors'
import { SelectionTransformer } from '../SelectionTransformer'
import { TemplatePicker } from '../TemplatePicker'
import { TextEditor } from '../TextEditor'

import { EmptyHint, Surface } from './BoardStage.styles'

type Marquee = {
  start: Point
  end: Point
  additive: boolean
}

const zoomSensitivity = 0.01

const minimumMarqueeSize = 3

const penPointSpacingPx = 2

const boardObjectName = 'board-object'

export const BoardStage = observer(() => {
  const theme = useTheme()

  const session = useBoardSession()

  const { ui, objects } = session

  const containerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<Konva.Stage>(null)
  const panOriginRef = useRef<Point | null>(null)

  const [marquee, setMarquee] = useState<Marquee | null>(null)
  const [isSpaceHeld, setIsSpaceHeld] = useState(false)
  const [isPanning, setIsPanning] = useState(false)
  const [draftPoints, setDraftPoints] = useState<number[] | null>(null)
  const [isErasing, setIsErasing] = useState(false)

  useEffect(() => {
    const container = containerRef.current

    if (!container) {
      return
    }

    const observer = new ResizeObserver(([entry]) => {
      if (entry) {
        ui.setViewportSize(entry.contentRect.width, entry.contentRect.height)
      }
    })

    observer.observe(container)

    return () => {
      observer.disconnect()
    }
  }, [ui])

  useEffect(() => {
    session.registerExporter(async (region) => {
      await waitForPaint()

      const stage = stageRef.current

      if (stage) {
        await exportStageRegion(stage, region, session.ui.viewport, session.boardName)
      }
    })

    return () => {
      session.registerExporter(null)
    }
  }, [session])

  useEffect(() => {
    const isTyping = (target: EventTarget | null) =>
      target instanceof HTMLElement && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Space' && !isTyping(event.target)) {
        event.preventDefault()
        setIsSpaceHeld(true)
      }
    }

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'Space') {
        setIsSpaceHeld(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  const getWorldPointer = (stage: Konva.Stage | null): Point | null =>
    stage?.getRelativePointerPosition() ?? null

  const eraseUnderPointer = (stage: Konva.Stage | null) => {
    const pointer = stage?.getPointerPosition()
    const hit = pointer ? stage?.getIntersection(pointer) : null
    const group = hit?.findAncestor(`.${boardObjectName}`, true)

    if (group) {
      session.eraseStroke(group.id())
    }
  }

  const handleWheel = (event: KonvaEventObject<WheelEvent>) => {
    event.evt.preventDefault()

    const pointer = event.target.getStage()?.getPointerPosition()

    if ((event.evt.ctrlKey || event.evt.metaKey) && pointer) {
      const factor = Math.exp(-event.evt.deltaY * zoomSensitivity)

      ui.zoomAt(pointer, ui.zoom * factor)

      return
    }

    ui.panBy(-event.evt.deltaX, -event.evt.deltaY)
  }

  const handleMouseDown = (event: KonvaEventObject<MouseEvent>) => {
    const stage = event.target.getStage()
    const isPanGesture = event.evt.button === 1 || isSpaceHeld

    if (isPanGesture) {
      panOriginRef.current = { x: event.evt.clientX, y: event.evt.clientY }
      setIsPanning(true)

      return
    }

    const pointer = getWorldPointer(stage)
    const isEmptyArea = event.target === stage

    if (!pointer || event.evt.button !== 0) {
      return
    }

    if (ui.activeTool === 'select') {
      if (isEmptyArea) {
        setMarquee({ start: pointer, end: pointer, additive: event.evt.shiftKey })
      }

      return
    }

    if (ui.activeTool === 'connector') {
      if (isEmptyArea) {
        ui.setConnectorSource(null)
      }

      return
    }

    if (ui.activeTool === 'pen') {
      event.evt.preventDefault()

      if (ui.penMode === 'eraser') {
        setIsErasing(true)
        eraseUnderPointer(stage)

        return
      }

      setDraftPoints([pointer.x, pointer.y])

      return
    }

    if (ui.activeTool === 'mindmap') {
      event.evt.preventDefault()
      session.addMindRoot(pointer)

      return
    }

    const objectType = placeableTools[ui.activeTool]

    if (objectType) {
      event.evt.preventDefault()
      session.addObjectAt(objectType, pointer)
    }
  }

  const handleMouseMove = (event: KonvaEventObject<MouseEvent>) => {
    const panOrigin = panOriginRef.current
    const worldPointer = getWorldPointer(event.target.getStage())

    session.updateCursor(worldPointer)

    if (panOrigin) {
      ui.panBy(event.evt.clientX - panOrigin.x, event.evt.clientY - panOrigin.y)
      panOriginRef.current = { x: event.evt.clientX, y: event.evt.clientY }

      return
    }

    if (isErasing) {
      eraseUnderPointer(event.target.getStage())

      return
    }

    if (draftPoints && worldPointer) {
      const next = appendPoint(draftPoints, worldPointer, penPointSpacingPx / ui.zoom)

      setDraftPoints(next)
      session.updateDraft(next)

      return
    }

    if (!marquee) {
      return
    }

    if (worldPointer) {
      setMarquee({ ...marquee, end: worldPointer })
    }
  }

  const handleMouseLeave = () => {
    session.updateCursor(null)
    handleMouseUp()
  }

  const handleMouseUp = () => {
    if (panOriginRef.current) {
      panOriginRef.current = null
      setIsPanning(false)

      return
    }

    if (isErasing) {
      setIsErasing(false)

      return
    }

    if (draftPoints) {
      session.addStroke(draftPoints)
      setDraftPoints(null)

      return
    }

    if (!marquee) {
      return
    }

    const rect = normalizeRect(marquee.start, marquee.end)
    const isClick = rect.w < minimumMarqueeSize && rect.h < minimumMarqueeSize

    if (isClick && !marquee.additive) {
      ui.clearSelection()
    }

    if (!isClick) {
      session.selectInRect(rect, marquee.additive)
    }

    setMarquee(null)
  }

  const resolveCursor = () => {
    if (isPanning) {
      return 'grabbing'
    }

    if (isSpaceHeld) {
      return 'grab'
    }

    return ui.activeTool === 'select' ? 'default' : 'crosshair'
  }

  const renderObjects = () => session.visibleIds.map((id) => <ObjectNode key={id} id={id} />)

  const renderMarquee = () => {
    if (!marquee) {
      return null
    }

    const rect = normalizeRect(marquee.start, marquee.end)

    return (
      <Rect
        x={rect.x}
        y={rect.y}
        width={rect.w}
        height={rect.h}
        fill={theme.colors.accent}
        opacity={0.12}
        stroke={theme.colors.accent}
        strokeWidth={1 / ui.zoom}
        listening={false}
      />
    )
  }

  const renderDraft = () => {
    if (!draftPoints) {
      return null
    }

    const { color, width, opacity } = session.penStyle

    return (
      <Line
        points={draftPoints}
        stroke={color}
        strokeWidth={width}
        opacity={opacity}
        tension={strokeTension}
        lineCap="round"
        lineJoin="round"
        listening={false}
      />
    )
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (session.canEdit && event.dataTransfer.types.includes('Files')) {
      event.preventDefault()
    }
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    const image = [...event.dataTransfer.files].find(imageService.isImage)
    const bounds = containerRef.current?.getBoundingClientRect()

    if (!image || !bounds || !session.canEdit) {
      return
    }

    event.preventDefault()

    const point = screenToWorld(
      { x: event.clientX - bounds.left, y: event.clientY - bounds.top },
      ui.viewport,
    )

    void session.addImage(image, point)
  }

  const renderStage = () => (
    <Stage
      ref={stageRef}
      width={ui.viewportWidth}
      height={ui.viewportHeight}
      x={ui.panX}
      y={ui.panY}
      scaleX={ui.zoom}
      scaleY={ui.zoom}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
    >
      <Layer>
        {renderObjects()}
        <DraftStrokes />
        {renderDraft()}
        <SelectionTransformer />
        {renderMarquee()}
      </Layer>
    </Stage>
  )

  const renderEmptyHint = () => {
    if (objects.count > 0) {
      return null
    }

    if (!session.isLoaded) {
      return <EmptyHint>Loading board</EmptyHint>
    }

    if (!session.canEdit) {
      return <EmptyHint>This board is empty.</EmptyHint>
    }

    return <TemplatePicker onPick={session.applyTemplate} onBrowse={ui.openTemplateGallery} />
  }

  const cell = theme.sizes.gridCell * ui.zoom

  return (
    <Surface
      ref={containerRef}
      data-testid="board-stage"
      data-object-count={objects.count}
      $cell={cell}
      $offsetX={ui.panX}
      $offsetY={ui.panY}
      $cursor={resolveCursor()}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {renderStage()}
      {renderEmptyHint()}
      <RemoteCursors />
      <TextEditor />
      <MindControls />
      <FacilitationBar />
      <NoticeToast />
    </Surface>
  )
})
