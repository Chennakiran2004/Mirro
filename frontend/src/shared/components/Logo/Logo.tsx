import { useTheme } from 'styled-components'

import { Mark } from './Logo.styles'

type LogoProps = {
  size?: number
}

export const Logo = (props: LogoProps) => {
  const { size = 28 } = props

  const theme = useTheme()

  const renderBackground = () => <rect width="28" height="28" rx="6" fill={theme.colors.accent} />

  const renderLetter = () => (
    <path
      d="M8 19V9l6 7 6-7v10"
      fill="none"
      stroke={theme.colors.onAccent}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )

  return (
    <Mark width={size} height={size} viewBox="0 0 28 28" role="img" aria-label="Mirro">
      {renderBackground()}
      {renderLetter()}
    </Mark>
  )
}
