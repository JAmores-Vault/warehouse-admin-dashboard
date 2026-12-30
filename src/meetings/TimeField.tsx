import { Form, TimePicker, type FormRule } from 'antd'
import type { Dayjs } from 'dayjs'
import { useTypedText } from '../components/useTypedText'
import { isMeetingTime, MINUTE_STEP } from '../data/times'
import { TIME_FORMAT, toTimeText } from './meetingFormValues'

const FULL_WIDTH = { width: '100%' }

/** The time list only offers quarter hours, but any time can be typed. */
const QUARTER_HOUR_RULE: FormRule = {
  validator: async (_, time?: Dayjs) => {
    if (time && !isMeetingTime(toTimeText(time))) throw new Error('Use a quarter hour, such as 09:15.')
  },
}

interface TimeFieldProps {
  name: 'startTime' | 'endTime'
  label: string
  /** Shown when no time is chosen. */
  message: string
  extraRules?: readonly FormRule[]
  /** Fields that make this one check itself again when they change. */
  dependencies?: string[]
}

/** A required time in the meeting form. */
export function TimeField({ name, label, message, extraRules = [], dependencies }: TimeFieldProps) {
  const { rule, pickerProps } = useTypedText({ name, format: TIME_FORMAT, message: 'Type the time like 09:15.' })
  return (
    <Form.Item
      name={name}
      label={label}
      rules={[rule, { required: true, message }, QUARTER_HOUR_RULE, ...extraRules]}
      validateFirst
      dependencies={dependencies}
      style={{ flex: 1 }}
    >
      <TimePicker
        {...pickerProps}
        format={TIME_FORMAT}
        minuteStep={MINUTE_STEP}
        needConfirm={false}
        showNow={false}
        style={FULL_WIDTH}
      />
    </Form.Item>
  )
}
