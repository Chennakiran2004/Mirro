import { Navigate, RouterProvider, createBrowserRouter } from 'react-router-dom'

import { canvasRoutes } from '@/features/canvas'
import { homeRoutes } from '@/features/home'

const router = createBrowserRouter([
  ...homeRoutes,
  ...canvasRoutes,
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])

export const AppRouter = () => <RouterProvider router={router} />
