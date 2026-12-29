import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { TABLET_WIDTH, mockDevice } from '../test/matchMedia'
import { renderApp } from '../test/renderApp'

test('shows the sidebar expanded on desktop', () => {
  renderApp()
  expect(screen.getByRole('button', { name: 'Collapse navigation' })).toHaveAttribute('aria-expanded', 'true')
})

test('collapses the sidebar at tablet width and lets the visitor expand it', async () => {
  mockDevice({ width: TABLET_WIDTH })
  const user = userEvent.setup()
  renderApp()
  const toggle = screen.getByRole('button', { name: 'Expand navigation' })
  expect(toggle).toHaveAttribute('aria-expanded', 'false')

  await user.click(toggle)
  expect(screen.getByRole('button', { name: 'Collapse navigation' })).toHaveAttribute('aria-expanded', 'true')
})

test('has a theme switch in the header', () => {
  renderApp()
  const header = screen.getByRole('banner')
  expect(within(header).getByRole('switch', { name: 'Dark mode' })).toBeInTheDocument()
})

test('moves between pages from the navigation', async () => {
  const user = userEvent.setup()
  renderApp()
  const nav = screen.getByRole('navigation', { name: 'Main' })
  await user.click(within(nav).getByRole('link', { name: 'Inventory' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Inventory' })).toBeInTheDocument()
  expect(within(nav).getByRole('link', { name: 'Inventory' })).toHaveAttribute('aria-current', 'page')
})

test('gives the navigation a single tab stop', () => {
  renderApp()
  const nav = screen.getByRole('navigation', { name: 'Main' })
  for (const link of within(nav).getAllByRole('link')) expect(link).toHaveAttribute('tabindex', '-1')
})

test.each(['/shipments/', '/Shipments'])('highlights the current page for the address %s', (path) => {
  renderApp(path)
  const item = screen.getByRole('menuitem', { name: 'Shipments' })
  expect(item).toHaveClass('ant-menu-item-selected')
  expect(within(item).getByRole('link')).toHaveAttribute('aria-current', 'page')
})
