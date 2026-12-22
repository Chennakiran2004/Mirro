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

  const renderRect = () => <rect x="3.5" y="5" width="13" height="10" rx="1.5" />

  const renderEllipse = () => <ellipse cx="10" cy="10" rx="6.5" ry="5" />

  const renderText = () => <path d="M5 5h10M10 5v10" />

  const renderConnector = () => <path d="M4 15L15 5M10 5h5v5" />

  const renderFrame = () => <path d="M6 3v14M14 3v14M3 6h14M3 14h14" />

  const renderers: Record<ToolId, () => ReactNode> = {
    select: renderSelect,
    sticky: renderSticky,
    rect: renderRect,
    ellipse: renderEllipse,
    text: renderText,
    connector: renderConnector,
    frame: renderFrame,
  }

  const renderShape = () => renderers[tool]()

  return (
    <IconSvg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      {renderShape()}
    </IconSvg>
  )
}
