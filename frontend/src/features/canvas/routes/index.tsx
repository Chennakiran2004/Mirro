import type { RouteObject } from 'react-router-dom'

import { BoardRoute } from './BoardRoute'

export const canvasRoutes: RouteObject[] = [
  {
    path: '/board/:boardId',
    element: <BoardRoute />,
  },
]
