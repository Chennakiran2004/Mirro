import type { ConnectorRouting } from '@/shared/types/boardObject'

import type { MindLayout } from './mindMap'

type IconPoint = [number, number]

export type MindLayoutOption = {
  value: MindLayout
  label: string
  note?: string
  root: IconPoint
  leaves: IconPoint[]
}

export const mindLayoutOptions: MindLayoutOption[] = [
  {
    value: 'right',
    label: 'Right',
    root: [6, 12],
    leaves: [
      [27, 4],
      [27, 12],
      [27, 20],
    ],
  },
  {
    value: 'both',
    label: 'Both sides',
    root: [17, 12],
    leaves: [
      [29, 5],
      [29, 19],
      [5, 5],
      [5, 19],
    ],
  },
  {
    value: 'down',
    label: 'Top down',
    note: 'org chart',
    root: [17, 5],
    leaves: [
      [6, 19],
      [17, 19],
      [28, 19],
    ],
  },
  {
    value: 'left',
    label: 'Left',
    root: [28, 12],
    leaves: [
      [7, 4],
      [7, 12],
      [7, 20],
    ],
  },
]

export const mindRoutingOptions: Array<{ value: ConnectorRouting; label: string; path: string }> = [
  { value: 'curved', label: 'Curved branches', path: 'M3 16c8 0 6-12 14-12' },
  { value: 'elbow', label: 'Elbow branches', path: 'M3 16h7V4h7' },
  { value: 'straight', label: 'Straight branches', path: 'M3 16L17 4' },
]
