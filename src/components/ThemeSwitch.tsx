import { MoonOutlined, SunOutlined } from '@ant-design/icons'
import { Switch } from 'antd'
import { useThemeMode } from '../theme/useThemeMode'

export function ThemeSwitch() {
  const { mode, setMode } = useThemeMode()
  return (
    <Switch
      aria-label="Dark mode"
      checked={mode === 'dark'}
      checkedChildren={<MoonOutlined aria-hidden />}
      unCheckedChildren={<SunOutlined aria-hidden />}
      onChange={(isDark) => setMode(isDark ? 'dark' : 'light')}
    />
  )
}
