import { DatePicker, Form } from 'antd'
import type { Dayjs } from 'dayjs'
import { ISO_FORMAT, toIsoDate } from '../data/dates'
import { useTypedText } from './useTypedText'

const FULL_WIDTH = { width: '100%' }
const FORMAT_HINT = 'Type the date like 2027-01-15'

interface DateFieldProps {
  name: string
  label: string
  /** Shown when no date is chosen. */
  message: string
  maxDate?: Dayjs
}

/** A required date in a form. */
export function DateField({ name, label, message, maxDate }: DateFieldProps) {
  const { rule, pickerProps } = useTypedText({
    name,
    format: ISO_FORMAT,
    message: maxDate ? `${FORMAT_HINT}, no later than ${toIsoDate(maxDate)}.` : `${FORMAT_HINT}.`,
  })
  return (
    <Form.Item name={name} label={label} rules={[rule, { required: true, message }]} validateFirst>
      <DatePicker {...pickerProps} format={ISO_FORMAT} maxDate={maxDate} style={FULL_WIDTH} />
    </Form.Item>
  )
}
