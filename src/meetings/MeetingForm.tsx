import { Button, DatePicker, Flex, Form, Input, Select, TimePicker, type FormRule } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import { keepEnterInField } from '../components/keepEnterInField'
import { SUPPLIERS } from '../data/suppliers'
import { isEndAfterStart, isMeetingTime, MINUTE_STEP } from '../data/times'
import { MEETING_TITLE_MAX_LENGTH, type MeetingDetails } from '../data/types'
import {
  NO_SUPPLIER,
  TIME_FORMAT,
  toFormValues,
  toMeetingDetails,
  toTimeText,
  type MeetingFormValues,
} from './meetingFormValues'

const FULL_WIDTH = { width: '100%' }
const NOTES_ROWS = 3

const SUPPLIER_OPTIONS = [
  { value: NO_SUPPLIER, label: 'No supplier' },
  ...SUPPLIERS.map(({ id, name }) => ({ value: id, label: name })),
]

const trim = (value?: string) => value?.trim()

const TITLE_RULES: FormRule[] = [
  { required: true, transform: trim, message: 'Enter a title.' },
  {
    max: MEETING_TITLE_MAX_LENGTH,
    transform: trim,
    message: `Use ${MEETING_TITLE_MAX_LENGTH} characters or fewer.`,
  },
]

/** The time list only offers quarter hours, but any time can be typed. */
const QUARTER_HOUR_RULE: FormRule = {
  validator: async (_, time?: Dayjs) => {
    if (time && !isMeetingTime(toTimeText(time))) throw new Error('Use a quarter hour, such as 09:15.')
  },
}

const END_AFTER_START_RULE: FormRule = ({ getFieldValue }) => ({
  validator: async (_, endTime?: Dayjs) => {
    const startTime: Dayjs | undefined = getFieldValue('startTime')
    if (startTime && endTime && !isEndAfterStart(toTimeText(startTime), toTimeText(endTime))) {
      throw new Error('Choose an end time after the start time.')
    }
  },
})

interface TimeFieldProps {
  name: 'startTime' | 'endTime'
  label: string
  /** Shown when no time is chosen. */
  message: string
  extraRule?: FormRule
  /** Fields that make this one check itself again when they change. */
  dependencies?: string[]
}

function TimeField({ name, label, message, extraRule, dependencies }: TimeFieldProps) {
  const rules = [{ required: true, message }, QUARTER_HOUR_RULE, ...(extraRule ? [extraRule] : [])]
  return (
    <Form.Item name={name} label={label} rules={rules} dependencies={dependencies} style={{ flex: 1 }}>
      <TimePicker
        format={TIME_FORMAT}
        minuteStep={MINUTE_STEP}
        needConfirm={false}
        showNow={false}
        onKeyDown={keepEnterInField}
        style={FULL_WIDTH}
      />
    </Form.Item>
  )
}

interface MeetingFormProps {
  /** The meeting being edited, or only a date for a new one. */
  initialDetails: MeetingDetails | Pick<MeetingDetails, 'date'>
  submitLabel: string
  onSubmit: (details: MeetingDetails) => void
  onCancel: () => void
}

function toInitialValues(details: MeetingFormProps['initialDetails']): Partial<MeetingFormValues> {
  return 'title' in details ? toFormValues(details) : { date: dayjs(details.date), supplierId: NO_SUPPLIER }
}

export function MeetingForm({ initialDetails, submitLabel, onSubmit, onCancel }: MeetingFormProps) {
  return (
    <Form<MeetingFormValues>
      name="meeting"
      layout="vertical"
      initialValues={toInitialValues(initialDetails)}
      onFinish={(values) => onSubmit(toMeetingDetails(values))}
      scrollToFirstError={{ focus: true }}
    >
      <Form.Item name="title" label="Title" rules={TITLE_RULES}>
        <Input autoComplete="off" />
      </Form.Item>
      <Form.Item name="date" label="Date" rules={[{ required: true, message: 'Choose a date.' }]}>
        <DatePicker onKeyDown={keepEnterInField} style={FULL_WIDTH} />
      </Form.Item>
      <Flex gap="middle">
        <TimeField name="startTime" label="Start time" message="Choose a start time." />
        <TimeField
          name="endTime"
          label="End time"
          message="Choose an end time."
          extraRule={END_AFTER_START_RULE}
          dependencies={['startTime']}
        />
      </Flex>
      <Form.Item name="supplierId" label="Supplier (optional)">
        <Select options={SUPPLIER_OPTIONS} />
      </Form.Item>
      <Form.Item name="notes" label="Notes (optional)">
        <Input.TextArea rows={NOTES_ROWS} />
      </Form.Item>
      <Flex gap="small" justify="end">
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="primary" htmlType="submit">
          {submitLabel}
        </Button>
      </Flex>
    </Form>
  )
}
