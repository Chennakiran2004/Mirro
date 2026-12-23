import { observer } from 'mobx-react-lite'

import { Dialog } from '@/shared/components'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { shortcutGroups } from '../../services/shortcutCatalog'
import type { ShortcutGroup, ShortcutRow } from '../../services/shortcutCatalog'

import {
  Action,
  Columns,
  GroupTitle,
  Hint,
  Key,
  Keys,
  Row,
  Section,
} from './ShortcutsDialog.styles'

export const ShortcutsDialog = observer(() => {
  const session = useBoardSession()

  const { isShortcutsOpen, closeShortcuts } = session.ui

  if (!isShortcutsOpen) {
    return null
  }

  const renderRow = (row: ShortcutRow) => (
    <Row key={row.action}>
      <Action>{row.action}</Action>
      <Keys>
        {row.keys.map((key) => (
          <Key key={key}>{key}</Key>
        ))}
      </Keys>
    </Row>
  )

  const renderGroup = (group: ShortcutGroup) => (
    <Section key={group.title}>
      <GroupTitle>{group.title}</GroupTitle>
      {group.rows.map(renderRow)}
    </Section>
  )

  return (
    <Dialog title="Keyboard shortcuts" size="wide" onClose={closeShortcuts}>
      <Hint>Press ? at any time to open this list.</Hint>
      <Columns>{shortcutGroups.map(renderGroup)}</Columns>
    </Dialog>
  )
})
