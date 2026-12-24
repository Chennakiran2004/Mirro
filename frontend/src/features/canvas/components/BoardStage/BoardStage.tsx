import Konva from 'konva'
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
import { connectDragThresholdPx } from '../../services/connectorHint'
import { appendPoint, strokeTension } from '../../services/penCatalog'
import { placeableTools } from '../../services/toolCatalog'
import { ConnectorDraft } from '../ConnectorDraft'
import { ConnectorHint } from '../ConnectorHint'
import { DraftStrokes } from '../DraftStrokes'
import { FacilitationBar } from '../FacilitationBar'
import { FindBar } from '../FindBar'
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

const touchMouseGapMs = 700

type Press = {
  stage: Konva.Stage | null
  target: unknown
  clientPoint: Point
  shiftKey: boolean
  isTouch: boolean
  isPanGesture: boolean
  prevent: () => void
}

type Pinch = {
  distance: number
  center: Point
}

const measurePinch = (touches: TouchList, container: HTMLElement | null): Pinch => {
  const bounds = container?.getBoundingClientRect()
  const [first, second] = [touches[0], touches[1]]

  if (!first || !second) {
    return { distance: 1, center: { x: 0, y: 0 } }
  }

  return {
    distance: Math.max(
      1,
      Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY),
    ),
    center: {
      x: (first.clientX + second.clientX) / 2 - (bounds?.left ?? 0),
      y: (first.clientY + second.clientY) / 2 - (bounds?.top ?? 0),
    },
  }
}

Konva.hitOnDragEnabled = true

export const BoardStage = observer(() => {
  const theme = useTheme()

  const session = useBoardSession()

  const { ui, objects } = session

  const containerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<Konva.Stage>(null)
  const panOriginRef = useRef<Point | null>(null)
  const connectOriginRef = useRef<Point | null>(null)
  const lastTouchAtRef = useRef(0)
  const pinchRef = useRef<Pinch | null>(null)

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
    session.registerExporter(async (region, format) => {
      await waitForPaint()

      const stage = stageRef.current

      if (stage) {
        await exportStageRegion(stage, region, session.ui.viewport, session.boardName, format)
      }
    })

    return () => {
      session.registerExporter(null)
    }
  }, [session])

  useEffect(() => {
    const isTyping = (target: EventTarget | null) =>
      target instanceof HTMLElement &&
      (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT' || target.isContentEditable)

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

  const findConnectTarget = (stage: Konva.Stage | null) => {
    const pointer = stage?.getPointerPosition()
    const hit = pointer ? stage?.getIntersection(pointer) : null
    const id = hit?.findAncestor(`.${boardObjectName}`, true)?.id()

    return id && session.canConnectTo(id) ? id : null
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

  const beginPress = (press: Press) => {
    const { stage, target, clientPoint, isTouch } = press

    if (press.isPanGesture) {
      panOriginRef.current = clientPoint
      setIsPanning(true)

      return
    }

    const pointer = getWorldPointer(stage)
    const isEmptyArea = target === stage

    if (!pointer) {
      return
    }

    if (ui.activeTool === 'select') {
      if (isEmptyArea && isTouch) {
        ui.clearSelection()
        panOriginRef.current = clientPoint
        setIsPanning(true)

        return
      }

      if (isEmptyArea) {
        setMarquee({ start: pointer, end: pointer, additive: press.shiftKey })
      }

      return
    }

    if (ui.activeTool === 'connector') {
      if (isEmptyArea) {
        ui.setConnectorSource(null)

        return
      }

      if (ui.connectorSourceId) {
        press.prevent()
        connectOriginRef.current = clientPoint
      }

      return
    }

    if (ui.activeTool === 'pen') {
      press.prevent()

      if (ui.penMode === 'eraser') {
        setIsErasing(true)
        eraseUnderPointer(stage)

        return
      }

      setDraftPoints([pointer.x, pointer.y])

      return
    }

    if (ui.activeTool === 'mindmap') {
      press.prevent()
      session.addMindRoot(pointer)

      return
    }

    const objectType = placeableTools[ui.activeTool]

    if (objectType) {
      press.prevent()
      session.addObjectAt(objectType, pointer)
    }
  }

  const movePointer = (stage: Konva.Stage | null, clientPoint: Point) => {
    const panOrigin = panOriginRef.current
    const worldPointer = getWorldPointer(stage)

    session.updateCursor(worldPointer)

    if (panOrigin) {
      ui.panBy(clientPoint.x - panOrigin.x, clientPoint.y - panOrigin.y)
      panOriginRef.current = clientPoint

      return
    }

    const connectOrigin = connectOriginRef.current

    if (connectOrigin && worldPointer) {
      const distance = Math.hypot(clientPoint.x - connectOrigin.x, clientPoint.y - connectOrigin.y)

      if (ui.connectorDraftPoint !== null || distance >= connectDragThresholdPx) {
        ui.setConnectorDraft(worldPointer, findConnectTarget(stage))
      }

      return
    }

    if (isErasing) {
      eraseUnderPointer(stage)

      return
    }

    if (draftPoints && worldPointer) {
      const next = appendPoint(draftPoints, worldPointer, penPointSpacingPx / ui.zoom)

      setDraftPoints(next)
      session.updateDraft(next)

      return
    }

    if (marquee && worldPointer) {
      setMarquee({ ...marquee, end: worldPointer })
    }
  }

  const endPress = () => {
    if (panOriginRef.current) {
      panOriginRef.current = null
      setIsPanning(false)

      return
    }

    if (connectOriginRef.current) {
      connectOriginRef.current = null
      session.finishConnectorDrag()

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

  const cancelPress = (stage: Konva.Stage | null) => {
    panOriginRef.current = null
    connectOriginRef.current = null
    ui.clearConnectorDraft()
    setIsPanning(false)
    setIsErasing(false)
    setDraftPoints(null)
    setMarquee(null)
    session.updateDraft(null)

    stage?.find(`.${boardObjectName}`).forEach((node) => {
      if (node.isDragging()) {
        node.stopDrag()
      }
    })
  }

  const followsTouch = () => Date.now() - lastTouchAtRef.current < touchMouseGapMs

  const handleMouseDown = (event: KonvaEventObject<MouseEvent>) => {
    const isPanGesture = event.evt.button === 1 || isSpaceHeld

    if (followsTouch() || (event.evt.button !== 0 && !isPanGesture)) {
      return
    }

    beginPress({
      stage: event.target.getStage(),
      target: event.target,
      clientPoint: { x: event.evt.clientX, y: event.evt.clientY },
      shiftKey: event.evt.shiftKey,
      isTouch: false,
      isPanGesture,
      prevent: () => event.evt.preventDefault(),
    })
  }

  const handleMouseMove = (event: KonvaEventObject<MouseEvent>) => {
    if (!followsTouch()) {
      movePointer(event.target.getStage(), { x: event.evt.clientX, y: event.evt.clientY })
    }
  }

  const handleMouseUp = () => {
    if (!followsTouch()) {
      endPress()
    }
  }

  const handleMouseLeave = () => {
    session.updateCursor(null)
    handleMouseUp()
  }

  const handleTouchStart = (event: KonvaEventObject<TouchEvent>) => {
    const stage = event.target.getStage()
    const { touches } = event.evt
    const [touch] = touches

    lastTouchAtRef.current = Date.now()

    if (touches.length >= 2) {
      event.evt.preventDefault()
      cancelPress(stage)
      pinchRef.current = measurePinch(touches, containerRef.current)

      return
    }

    if (touch) {
      beginPress({
        stage,
        target: event.target,
        clientPoint: { x: touch.clientX, y: touch.clientY },
        shiftKey: false,
        isTouch: true,
        isPanGesture: false,
        prevent: () => event.evt.preventDefault(),
      })
    }
  }

  const handleTouchMove = (event: KonvaEventObject<TouchEvent>) => {
    const { touches } = event.evt
    const [touch] = touches
    const previous = pinchRef.current

    lastTouchAtRef.current = Date.now()

    if (touches.length >= 2 && previous) {
      const next = measurePinch(touches, containerRef.current)

      event.evt.preventDefault()
      ui.zoomAt(next.center, (ui.zoom * next.distance) / previous.distance)
      ui.panBy(next.center.x - previous.center.x, next.center.y - previous.center.y)
      pinchRef.current = next

      return
    }

    if (touch && !previous) {
      movePointer(event.target.getStage(), { x: touch.clientX, y: touch.clientY })
    }
  }

  const handleTouchEnd = (event: KonvaEventObject<TouchEvent>) => {
    lastTouchAtRef.current = Date.now()

    if (pinchRef.current) {
      if (event.evt.touches.length === 0) {
        pinchRef.current = null
      }

      return
    }

    endPress()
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
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      <Layer>
        {renderObjects()}
        <DraftStrokes />
        <ConnectorDraft />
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
      <ConnectorHint />
      <FacilitationBar />
      <FindBar />
      <NoticeToast />
    </Surface>
  )
})
