import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { ThemeSwitch } from '../components/ThemeSwitch'
import { mockDevice } from '../test/matchMedia'
import { ThemeModeProvider } from './ThemeModeProvider'
import { THEME_STORAGE_KEY } from './themeMode'

const renderSwitch = () =>
  render(
    <ThemeModeProvider>
      <ThemeSwitch />
    </ThemeModeProvider>,
  )

test('switches to dark mode and back', async () => {
  const user = userEvent.setup()
  renderSwitch()
  const toggle = screen.getByRole('switch', { name: 'Dark mode' })
  expect(toggle).not.toBeChecked()

  await user.click(toggle)
  expect(toggle).toBeChecked()
  expect(document.documentElement.dataset.theme).toBe('dark')

  await user.click(toggle)
  expect(document.documentElement.dataset.theme).toBe('light')
})

test('keeps the choice after a reload', async () => {
  const user = userEvent.setup()
  const { unmount } = renderSwitch()
  await user.click(screen.getByRole('switch', { name: 'Dark mode' }))
  unmount()

  renderSwitch()
  expect(screen.getByRole('switch', { name: 'Dark mode' })).toBeChecked()
})

test('does not save a choice the visitor never made', () => {
  mockDevice({ prefersDark: true })
  renderSwitch()
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull()
})

test('reports a clear error when used outside the provider', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(() => render(<ThemeSwitch />)).toThrow(/ThemeModeProvider/)
})
