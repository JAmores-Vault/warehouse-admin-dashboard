import { describe, expect, test, vi } from 'vitest'
import { mockDevice } from '../test/matchMedia'
import { resolveInitialMode, saveMode, THEME_STORAGE_KEY } from './themeMode'

describe('resolveInitialMode', () => {
  test('follows a light device setting on the first visit', () => {
    expect(resolveInitialMode()).toBe('light')
  })

  test('follows a dark device setting on the first visit', () => {
    mockDevice({ prefersDark: true })
    expect(resolveInitialMode()).toBe('dark')
  })

  test('prefers the saved choice over the device setting', () => {
    mockDevice({ prefersDark: true })
    localStorage.setItem(THEME_STORAGE_KEY, 'light')
    expect(resolveInitialMode()).toBe('light')
  })

  test('ignores an unrecognised saved value', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'purple')
    expect(resolveInitialMode()).toBe('light')
  })

  test('falls back to the device setting when storage is blocked', () => {
    mockDevice({ prefersDark: true })
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    expect(resolveInitialMode()).toBe('dark')
    expect(warn).toHaveBeenCalledOnce()
  })
})

describe('saveMode', () => {
  test('stores the choice', () => {
    saveMode('dark')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
  })

  test('warns instead of throwing when storage is blocked', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    expect(() => saveMode('dark')).not.toThrow()
    expect(warn).toHaveBeenCalledOnce()
  })
})
