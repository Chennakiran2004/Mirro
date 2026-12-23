import { useLocation } from 'react-router-dom'

import { Notice, RegisterLink } from './GuestNotice.styles'

type GuestNoticeProps = {
  text: string
  actionLabel: string
}

export const GuestNotice = (props: GuestNoticeProps) => {
  const { text, actionLabel } = props

  const location = useLocation()

  const returnState = { from: `${location.pathname}${location.search}` }

  return (
    <Notice role="status">
      {text}
      <RegisterLink to="/register" state={returnState}>
        {actionLabel}
      </RegisterLink>
    </Notice>
  )
}
