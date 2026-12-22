import { DemoButton } from './WatchDemoButton.styles'

type WatchDemoButtonProps = {
  onClick: () => void
}

export const WatchDemoButton = (props: WatchDemoButtonProps) => {
  const { onClick } = props

  const renderIcon = () => (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14">
      <path d="M2 1l11 6-11 6z" fill="currentColor" />
    </svg>
  )

  return (
    <DemoButton type="button" onClick={onClick}>
      {renderIcon()}
      Watch the demo
    </DemoButton>
  )
}
