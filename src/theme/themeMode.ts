export type ThemeMode = 'light' | 'dark'

// index.html reads the same key before the app loads. Keep the two in sync.
export const THEME_STORAGE_KEY = 'warehouse-admin.theme'

const DARK_QUERY = '(prefers-color-scheme: dark)'

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark'
}

function readSavedMode(): ThemeMode | null {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    return isThemeMode(saved) ? saved : null
  } catch (error) {
    console.warn('Could not read the saved theme.', error)
    return null
  }
}

export function resolveInitialMode(): ThemeMode {
  return readSavedMode() ?? (window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light')
}

export function saveMode(mode: ThemeMode): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode)
  } catch (error) {
    console.warn('Could not save the theme. It will reset on reload.', error)
  }
}
