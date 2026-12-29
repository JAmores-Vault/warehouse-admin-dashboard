import { ConfigProvider, theme } from 'antd'
import { useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { resolveInitialMode, saveMode, type ThemeMode } from './themeMode'
import { ThemeModeContext } from './useThemeMode'

const ALGORITHMS = {
  light: theme.defaultAlgorithm,
  dark: theme.darkAlgorithm,
} as const

export function ThemeModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(resolveInitialMode)

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = mode
  }, [mode])

  const value = useMemo(
    () => ({
      mode,
      setMode: (next: ThemeMode) => {
        setModeState(next)
        saveMode(next)
      },
    }),
    [mode],
  )

  return (
    <ThemeModeContext value={value}>
      <ConfigProvider theme={{ algorithm: ALGORITHMS[mode] }}>{children}</ConfigProvider>
    </ThemeModeContext>
  )
}
