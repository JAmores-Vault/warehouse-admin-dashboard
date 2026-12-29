import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router'
import { describe, expect, test, vi } from 'vitest'
import { routes } from './routes'
import { renderApp } from './test/renderApp'
import { ThemeModeProvider } from './theme/ThemeModeProvider'

const PAGES = [
  ['/', 'Dashboard'],
  ['/shipments', 'Shipments'],
  ['/shipments/new', 'Log Shipment'],
  ['/inventory', 'Inventory'],
  ['/suppliers', 'Suppliers'],
  ['/calendar', 'Calendar'],
  ['/faq', 'FAQ'],
] as const

describe('pages', () => {
  test.each(PAGES)('%s shows the %s page', (path, name) => {
    renderApp(path)
    expect(screen.getByRole('heading', { level: 1, name })).toBeInTheDocument()
    expect(screen.getByRole('link', { name })).toHaveAttribute('aria-current', 'page')
    expect(document.title).toBe(`${name} | Warehouse Admin`)
  })

  test('marks only one navigation link as current', () => {
    renderApp('/shipments/new')
    const current = screen.getAllByRole('link').filter((link) => link.hasAttribute('aria-current'))
    expect(current).toHaveLength(1)
  })

  test('shows a not-found page inside the shell for an unknown address', () => {
    renderApp('/nope')
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to dashboard' })).toHaveAttribute('href', '/')
  })
})

describe('when something crashes', () => {
  const Broken = () => {
    throw new Error('secret detail')
  }
  const [shell] = routes
  const [pageGroup] = shell.children ?? []

  function renderRoutes(tree: RouteObject) {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <ThemeModeProvider>
        <RouterProvider router={createMemoryRouter([tree])} />
      </ThemeModeProvider>,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Something went wrong' })).toBeInTheDocument()
    expect(screen.queryByText(/secret detail/)).not.toBeInTheDocument()
  }

  test('a broken page keeps the navigation usable', () => {
    const brokenPages = { ...pageGroup, children: [{ path: '/', element: <Broken /> }] } as RouteObject
    renderRoutes({ ...shell, children: [brokenPages] } as RouteObject)
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
  })

  test('a broken shell still shows a friendly message', () => {
    renderRoutes({ ...shell, element: <Broken /> } as RouteObject)
  })
})
