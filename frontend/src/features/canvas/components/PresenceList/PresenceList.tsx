import { observer } from 'mobx-react-lite'
import { useTheme } from 'styled-components'

import { Avatar } from '@/shared/components'

import { useBoardSession } from '../../providers/BoardSessionProvider'

import { List } from './PresenceList.styles'

const maxVisible = 4

export const PresenceList = observer(() => {
  const session = useBoardSession()

  const theme = useTheme()

  const others = session.presence.uniqueUsers.filter((user) => user.id !== session.user.id)
  const visible = others.slice(0, maxVisible)
  const hiddenCount = others.length - visible.length

  const renderSelf = () => <Avatar name={`${session.user.name} (you)`} color={session.user.color} />

  const renderOthers = () =>
    visible.map((user) => <Avatar key={user.id} name={user.name} color={user.color} />)

  const renderOverflow = () => {
    if (hiddenCount <= 0) {
      return null
    }

    return <Avatar name={`+${hiddenCount} more`} color={theme.colors.muted} />
  }

  return (
    <List aria-label="People on this board">
      {renderSelf()}
      {renderOthers()}
      {renderOverflow()}
    </List>
  )
})
