import type { ReactNode } from 'react'

import type { ToolId } from '../../services/toolCatalog'

import { IconSvg } from './ToolIcon.styles'

type ToolIconProps = {
  tool: ToolId
  size?: number
}

export const ToolIcon = (props: ToolIconProps) => {
  const { tool, size = 20 } = props

  const renderSelect = () => <path d="M5 3l11 6-5 1.5L9 16z" />

  const renderSticky = () => <path d="M4 4h12v8l-4 4H4zM12 16v-4h4" />

  const renderShape = () => (
    <>
      <rect x="3" y="3" width="9" height="9" rx="1.5" />
      <circle cx="13" cy="13" r="4.5" />
    </>
  )

  const renderIconTool = () => (
    <path d="M10 3l2.1 4.4 4.9.7-3.5 3.4.8 4.8L10 14l-4.3 2.3.8-4.8L3 8.1l4.9-.7z" />
  )

  const renderText = () => <path d="M5 5h10M10 5v10" />

  const renderConnector = () => <path d="M4 15L15 5M10 5h5v5" />

  const renderFrame = () => <path d="M6 3v14M14 3v14M3 6h14M3 14h14" />

  const renderPen = () => <path d="M3 17l1-4L14 3l3 3L7 16z" />

  const renderImage = () => (
    <>
      <rect x="3" y="4" width="14" height="12" rx="1" />
      <path d="M3 13l4-4 4 4 2-2 4 4" />
      <circle cx="13.5" cy="7.5" r="1.2" />
    </>
  )

  const renderWire = () => (
    <>
      <rect x="3" y="3" width="14" height="14" rx="1" />
      <path d="M3 7h14M8 7v10" />
    </>
  )

  const renderMindMap = () => (
    <>
      <circle cx="4.5" cy="10" r="2" />
      <path d="M6.5 10H9c3 0 2-5 5-5M9 10c3 0 2 5 5 5" />
      <circle cx="15.5" cy="5" r="1.5" />
      <circle cx="15.5" cy="15" r="1.5" />
    </>
  )

  const renderers: Record<ToolId, () => ReactNode> = {
    select: renderSelect,
    sticky: renderSticky,
    shape: renderShape,
    icon: renderIconTool,
    text: renderText,
    connector: renderConnector,
    frame: renderFrame,
    pen: renderPen,
    image: renderImage,
    wire: renderWire,
    mindmap: renderMindMap,
  }

  const renderIcon = () => renderers[tool]()

  return (
    <IconSvg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      {renderIcon()}
    </IconSvg>
  )
}
