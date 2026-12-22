import { Navigate, RouterProvider, createBrowserRouter } from 'react-router-dom'

import { authRoutes } from '@/features/auth'
import { canvasRoutes } from '@/features/canvas'
import { homeRoutes } from '@/features/home'

import { boardsRoutes } from './boardsRoutes'

const router = createBrowserRouter([
  ...homeRoutes,
  ...authRoutes,
  ...boardsRoutes,
  ...canvasRoutes,
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])

export const AppRouter = () => <RouterProvider router={router} />
