import type { RouteObject } from 'react-router'
import { RouteError } from './components/RouteError'
import { AppShell } from './layout/AppShell'
import { NotFoundPage } from './pages/NotFoundPage'
import { PAGES } from './pages/pages'

export const routes: RouteObject[] = [
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      {
        // A page crash is caught here, so the navigation stays usable.
        errorElement: <RouteError />,
        children: [
          ...PAGES.map(({ path, element }) => ({ path, element })),
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]
