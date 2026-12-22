import type { RouteObject } from 'react-router-dom'

import { CanvasUiStoreProvider } from '../providers/CanvasUiStoreProvider'

import { BoardPage } from './BoardPage'

export const canvasRoutes: RouteObject[] = [
  {
    path: '/board/:boardId',
    element: (
      <CanvasUiStoreProvider>
        <BoardPage />
      </CanvasUiStoreProvider>
    ),
  },
]
