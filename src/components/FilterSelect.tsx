import { Flex, Select, theme } from 'antd'
import { useId } from 'react'

const MIN_WIDTH = 160
const ALL = 'all'

interface FilterSelectProps<Value extends string> {
  label: string
  /** The choice that turns the filter off, such as "All statuses". */
  allLabel: string
  options: readonly Value[]
  /** Null when everything is shown. */
  value: Value | null
  onChange: (value: Value | null) => void
}

/** Filters a table. Used instead of Ant Design's column filters, which the keyboard cannot reach. */
export function FilterSelect<Value extends string>({
  label,
  allLabel,
  options,
  value,
  onChange,
}: FilterSelectProps<Value>) {
  const id = useId()
  const { token } = theme.useToken()
  return (
    <Flex align="center" gap="small" wrap style={{ marginBottom: token.margin }}>
      <label htmlFor={id}>{label}</label>
      <Select<Value | typeof ALL>
        id={id}
        value={value ?? ALL}
        onChange={(next) => onChange(options.find((option) => option === next) ?? null)}
        options={[{ value: ALL, label: allLabel }, ...options.map((option) => ({ value: option, label: option }))]}
        style={{ minWidth: MIN_WIDTH }}
      />
    </Flex>
  )
}
