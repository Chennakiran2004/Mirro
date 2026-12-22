import { Circle } from './Avatar.styles'

type AvatarProps = {
  name: string
  color: string
  size?: number
}

export const Avatar = (props: AvatarProps) => {
  const { name, color, size = 32 } = props

  const renderInitial = () => name.trim().charAt(0) || '?'

  return (
    <Circle $color={color} $size={size} title={name} aria-label={name}>
      {renderInitial()}
    </Circle>
  )
}
