import type Konva from 'konva'
import type { Box } from 'konva/lib/shapes/Transformer'
import { observer } from 'mobx-react-lite'
import { useEffect, useRef } from 'react'
import { Transformer } from 'react-konva'
import { useTheme } from 'styled-components'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { minObjectSize } from '../../services/objectDefaults'

export const SelectionTransformer = observer(() => {
  const theme = useTheme()

  const session = useBoardSession()

  const transformerRef = useRef<Konva.Transformer>(null)

  const { selectedIds, editingId, activeTool } = session.ui

  const resizableIds = selectedIds.filter((id) => session.objects.get(id)?.type !== 'connector')
  const selectionKey = resizableIds.join('|')
  const isVisible = activeTool === 'select' && editingId === null

  useEffect(() => {
    const transformer = transformerRef.current
    const stage = transformer?.getStage()

    if (!transformer || !stage) {
      return
    }

    const ids = isVisible && selectionKey ? selectionKey.split('|') : []

    const nodes = ids
      .map((id) => stage.findOne((node: Konva.Node) => node.id() === id))
      .filter((node): node is Konva.Node => node !== undefined)

    transformer.nodes(nodes)
    transformer.getLayer()?.batchDraw()
  }, [selectionKey, isVisible])

  const limitSize = (oldBox: Box, newBox: Box) => {
    const tooSmall =
      Math.abs(newBox.width) < minObjectSize || Math.abs(newBox.height) < minObjectSize

    return tooSmall ? oldBox : newBox
  }

  const renderTransformer = () => (
    <Transformer
      ref={transformerRef}
      rotateEnabled={false}
      flipEnabled={false}
      keepRatio={false}
      resizeEnabled={session.canEdit}
      ignoreStroke
      padding={4}
      borderStroke={theme.colors.accent}
      borderStrokeWidth={2}
      anchorStroke={theme.colors.ink}
      anchorFill={theme.colors.paper}
      anchorSize={9}
      anchorCornerRadius={1}
      boundBoxFunc={limitSize}
    />
  )

  return renderTransformer()
})
