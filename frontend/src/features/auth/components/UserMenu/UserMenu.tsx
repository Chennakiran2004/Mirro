import { observer } from 'mobx-react-lite'
import { useLocation } from 'react-router-dom'

import { Avatar, Button } from '@/shared/components'

import { useAuthStore } from '../../providers/AuthProvider'

import { Menu, NavLink } from './UserMenu.styles'

type UserMenuProps = {
  showBoardsLink?: boolean
}

export const UserMenu = observer((props: UserMenuProps) => {
  const { showBoardsLink = false } = props

  const authStore = useAuthStore()

  const location = useLocation()

  const { status, user, isSignedIn, isGuest, logout } = authStore

  const renderBoardsLink = () => {
    if (!showBoardsLink) {
      return null
    }

    return <NavLink to="/boards">Your boards</NavLink>
  }

  const renderSignedIn = () => {
    if (!user) {
      return null
    }

    return (
      <Menu>
        {renderBoardsLink()}
        <Avatar name={user.name} color={user.cursorColor} />
        <Button variant="outlineOnInk" onClick={logout}>
          Sign out
        </Button>
      </Menu>
    )
  }

  const renderSignedOut = () => (
    <Menu>
      {isGuest ? renderBoardsLink() : null}
      <NavLink to="/login" state={{ from: `${location.pathname}${location.search}` }}>
        Sign in
      </NavLink>
    </Menu>
  )

  if (status === 'loading') {
    return null
  }

  return isSignedIn ? renderSignedIn() : renderSignedOut()
})
