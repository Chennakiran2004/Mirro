import { observer } from 'mobx-react-lite'

import { Avatar, Button } from '@/shared/components'

import { useAuthStore } from '../../providers/AuthProvider'

import { Menu, NavLink } from './UserMenu.styles'

type UserMenuProps = {
  showBoardsLink?: boolean
}

export const UserMenu = observer((props: UserMenuProps) => {
  const { showBoardsLink = false } = props

  const authStore = useAuthStore()

  const { status, user, logout } = authStore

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
      <NavLink to="/login">Sign in</NavLink>
    </Menu>
  )

  if (status === 'loading') {
    return null
  }

  return status === 'signedIn' ? renderSignedIn() : renderSignedOut()
})
