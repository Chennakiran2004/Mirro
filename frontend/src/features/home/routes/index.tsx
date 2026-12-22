import type { RouteObject } from 'react-router-dom'

import { HealthStoreProvider } from '../providers/HealthStoreProvider'

import { HomePage } from './HomePage'

export const homeRoutes: RouteObject[] = [
  {
    path: '/',
    element: (
      <HealthStoreProvider>
        <HomePage />
      </HealthStoreProvider>
    ),
  },
]
