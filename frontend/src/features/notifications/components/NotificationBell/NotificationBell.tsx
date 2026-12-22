import { observer } from 'mobx-react-lite'
import { useEffect, useState } from 'react'

import type { AppNotification } from '../../services/notificationsService'
import { NotificationsStore } from '../../store/NotificationsStore'

import {
  BellButton,
  Count,
  Empty,
  Item,
  ItemText,
  ItemTitle,
  Menu,
  MenuHeader,
  TextButton,
  Wrapper,
} from './NotificationBell.styles'

type NotificationBellProps = {
  isSignedIn: boolean
}

export const NotificationBell = observer((props: NotificationBellProps) => {
  const { isSignedIn } = props

  const [store] = useState(() => new NotificationsStore())
  const [isOpen, setIsOpen] = useState(false)

  const { notifications, unreadCount } = store

  useEffect(() => {
    if (!isSignedIn) {
      store.clear()

      return
    }

    store.startPolling()

    return () => {
      store.stopPolling()
    }
  }, [isSignedIn, store])

  const handleToggle = () => {
    setIsOpen((current) => !current)

    void store.load()
  }

  const handleOpenNotification = (notification: AppNotification) => {
    setIsOpen(false)

    void store.markRead(notification.id)
  }

  const renderIcon = () => (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M5 8a5 5 0 0110 0v4l1.5 2.5h-13L5 12z" strokeLinejoin="round" />
      <path d="M8.5 16.5a1.5 1.5 0 003 0" strokeLinecap="round" />
    </svg>
  )

  const renderCount = () => {
    if (unreadCount === 0) {
      return null
    }

    return <Count>{unreadCount > 9 ? '9+' : unreadCount}</Count>
  }

  const renderItem = (notification: AppNotification) => (
    <Item
      key={notification.id}
      to={`/board/${notification.board.id}?panel=comments`}
      $unread={!notification.read}
      onClick={() => handleOpenNotification(notification)}
    >
      <ItemTitle>
        {notification.author.name} mentioned you in {notification.board.name}
      </ItemTitle>
      <ItemText>{notification.text}</ItemText>
    </Item>
  )

  const renderItems = () => {
    if (notifications.length === 0) {
      return <Empty>No notifications yet.</Empty>
    }

    return notifications.map(renderItem)
  }

  const renderMenu = () => {
    if (!isOpen) {
      return null
    }

    return (
      <Menu role="menu">
        <MenuHeader>
          <span>Notifications</span>
          <TextButton type="button" onClick={() => void store.markAllRead()}>
            Mark all read
          </TextButton>
        </MenuHeader>
        {renderItems()}
      </Menu>
    )
  }

  if (!isSignedIn) {
    return null
  }

  return (
    <Wrapper>
      <BellButton
        type="button"
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={isOpen}
        onClick={handleToggle}
      >
        {renderIcon()}
        {renderCount()}
      </BellButton>
      {renderMenu()}
    </Wrapper>
  )
})
