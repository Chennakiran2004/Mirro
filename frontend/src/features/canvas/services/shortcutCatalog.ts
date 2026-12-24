import { toolCatalog } from './toolCatalog'

export type ShortcutRow = {
  action: string
  keys: string[]
}

export type ShortcutGroup = {
  title: string
  rows: ShortcutRow[]
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

const command = isMac ? 'Cmd' : 'Ctrl'

export const shortcutGroups: ShortcutGroup[] = [
  {
    title: 'Tools',
    rows: toolCatalog.map((tool) => ({ action: tool.label, keys: [tool.shortcut] })),
  },
  {
    title: 'Editing',
    rows: [
      { action: 'Undo', keys: [command, 'Z'] },
      { action: 'Redo', keys: [command, 'Shift', 'Z'] },
      { action: 'Copy', keys: [command, 'C'] },
      { action: 'Paste', keys: [command, 'V'] },
      { action: 'Duplicate', keys: [command, 'D'] },
      { action: 'Select everything', keys: [command, 'A'] },
      { action: 'Delete', keys: ['Del'] },
      { action: 'Edit the selected item', keys: ['Enter'] },
      { action: 'Bold, italic in a note', keys: [command, 'B / I'] },
    ],
  },
  {
    title: 'Board',
    rows: [
      { action: 'Find on board', keys: [command, 'F'] },
      { action: 'Zoom in or out', keys: [command, 'Scroll'] },
      { action: 'Move the board', keys: ['Space', 'Drag'] },
      { action: 'Add a mind-map child', keys: ['Tab'] },
      { action: 'Add a branch on the left of the main idea', keys: ['Shift', 'Tab'] },
      { action: 'Add a mind-map sibling', keys: ['Enter'] },
      { action: 'Back to Select, close panels', keys: ['Esc'] },
      { action: 'Show this list', keys: ['?'] },
    ],
  },
]
