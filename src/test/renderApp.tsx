import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../routes'
import { ShipmentsProvider } from '../shipments/ShipmentsProvider'
import { ThemeModeProvider } from '../theme/ThemeModeProvider'

export function renderApp(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return render(
    <ThemeModeProvider>
      <ShipmentsProvider>
        <RouterProvider router={router} />
      </ShipmentsProvider>
    </ThemeModeProvider>,
  )
}
