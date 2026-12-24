import { Ring } from './Spinner.styles'

type SpinnerProps = {
  size?: number
}

const defaultSize = 14

export const Spinner = (props: SpinnerProps) => {
  const { size = defaultSize } = props

  return <Ring $size={size} role="presentation" aria-hidden="true" data-testid="spinner" />
}
