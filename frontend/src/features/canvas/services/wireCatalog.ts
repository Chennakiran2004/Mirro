import type { BoardObject, WireKind } from '@/shared/types/boardObject'

export type WireDefinition = {
  kind: WireKind
  label: string
  w: number
  h: number
  text: string
  isContainer: boolean
  preview: string
}

export const wireCatalog: WireDefinition[] = [
  {
    kind: 'button',
    label: 'Button',
    w: 140,
    h: 44,
    text: 'Button',
    isContainer: false,
    preview: 'M3 6h18v8H3z',
  },
  {
    kind: 'input',
    label: 'Input',
    w: 240,
    h: 44,
    text: 'Email',
    isContainer: false,
    preview: 'M2 5h20v10H2zM5 8v4',
  },
  {
    kind: 'checkbox',
    label: 'Checkbox',
    w: 170,
    h: 28,
    text: 'Remember me',
    isContainer: false,
    preview: 'M3 5h10v10H3zM5.5 10l2 2 3.5-4M16 10h6',
  },
  {
    kind: 'toggle',
    label: 'Toggle',
    w: 170,
    h: 28,
    text: 'Dark mode',
    isContainer: false,
    preview: 'M7 5h10a5 5 0 0 1 0 10H7A5 5 0 0 1 7 5zM17 7.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5z',
  },
  {
    kind: 'dropdown',
    label: 'Dropdown',
    w: 220,
    h: 44,
    text: 'Choose one',
    isContainer: false,
    preview: 'M2 5h20v10H2zM15 9l2 2 2-2',
  },
  {
    kind: 'tabs',
    label: 'Tabs',
    w: 340,
    h: 40,
    text: 'Overview, Activity, Settings',
    isContainer: false,
    preview: 'M2 15h20M3 15V7h6v8M11 10h4M17 10h4',
  },
  {
    kind: 'card',
    label: 'Card',
    w: 240,
    h: 160,
    text: 'Card title',
    isContainer: false,
    preview: 'M3 3h18v14H3zM6 7h8M6 11h12M6 14h9',
  },
  {
    kind: 'navbar',
    label: 'Navbar',
    w: 560,
    h: 56,
    text: 'Home, Features, Pricing',
    isContainer: false,
    preview: 'M2 6h20v8H2zM4 8.5h3v3H4zM12 10h3M17 10h3',
  },
  {
    kind: 'image',
    label: 'Image',
    w: 240,
    h: 160,
    text: '',
    isContainer: false,
    preview: 'M3 3h18v14H3zM3 3l18 14M21 3L3 17',
  },
  {
    kind: 'avatar',
    label: 'Avatar',
    w: 64,
    h: 64,
    text: '',
    isContainer: false,
    preview:
      'M12 2a8 8 0 1 0 0 16a8 8 0 0 0 0-16zM12 6a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5zM7 15c1-3 9-3 10 0',
  },
  {
    kind: 'browser',
    label: 'Browser',
    w: 640,
    h: 420,
    text: 'mirro.app',
    isContainer: true,
    preview: 'M2 3h20v14H2zM2 7h20M4 5h.5M6 5h.5',
  },
  {
    kind: 'phone',
    label: 'Phone',
    w: 300,
    h: 600,
    text: '',
    isContainer: true,
    preview:
      'M7 2h10a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM10 4h4M10 16h4',
  },
]

export const defaultWireKind: WireKind = 'button'

export const getWire = (kind: WireKind | undefined) =>
  wireCatalog.find((wire) => wire.kind === kind) ?? (wireCatalog[0] as WireDefinition)

export const isContainerObject = (object: Pick<BoardObject, 'type' | 'wire'>) =>
  object.type === 'frame' || (object.type === 'wire' && getWire(object.wire).isContainer)

export const splitItems = (text: string) =>
  text
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
