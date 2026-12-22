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

  const renderers: Record<ToolId, () => ReactNode> = {
    select: renderSelect,
    sticky: renderSticky,
    shape: renderShape,
    icon: renderIconTool,
    text: renderText,
    connector: renderConnector,
    frame: renderFrame,
  }

  const renderIcon = () => renderers[tool]()

  return (
    <IconSvg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      {renderIcon()}
    </IconSvg>
  )
}
