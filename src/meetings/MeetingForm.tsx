import { Button, Flex, Form, Input, Select, type FormRule, type InputRef } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import type { Ref } from 'react'
import { DateField } from '../components/DateField'
import { isMeetingTitle, MEETING_TITLE_MAX_LENGTH } from '../data/meetingTitle'
import { SUPPLIERS } from '../data/suppliers'
import { isEndAfterStart } from '../data/times'
import type { MeetingDetails } from '../data/types'
import {
  NO_SUPPLIER,
  toFormValues,
  toMeetingDetails,
  toTimeText,
  type MeetingFormValues,
} from './meetingFormValues'
import { TimeField } from './TimeField'

const NOTES_ROWS = 3

const SUPPLIER_OPTIONS = [
  { value: NO_SUPPLIER, label: 'No supplier' },
  ...SUPPLIERS.map(({ id, name }) => ({ value: id, label: name })),
]

const TITLE_RULES: FormRule[] = [
  { required: true, whitespace: true, message: 'Enter a title.' },
  {
    validator: async (_, title?: string) => {
      if (!isMeetingTitle(title)) throw new Error(`Use ${MEETING_TITLE_MAX_LENGTH} characters or fewer.`)
    },
  },
]

const END_AFTER_START_RULE: FormRule = ({ getFieldValue }) => ({
  validator: async (_, endTime?: Dayjs) => {
    const startTime: Dayjs | undefined = getFieldValue('startTime')
    if (startTime && endTime && !isEndAfterStart(toTimeText(startTime), toTimeText(endTime))) {
      throw new Error('Choose an end time after the start time.')
    }
  },
})

interface MeetingFormProps {
  /** The meeting being edited, or only a date for a new one. */
  initialDetails: MeetingDetails | Pick<MeetingDetails, 'date'>
  submitLabel: string
  onSubmit: (details: MeetingDetails) => void
  onCancel: () => void
  /** Lets the pop-up move focus to the first field. */
  titleRef?: Ref<InputRef>
}

function toInitialValues(details: MeetingFormProps['initialDetails']): Partial<MeetingFormValues> {
  return 'title' in details ? toFormValues(details) : { date: dayjs(details.date), supplierId: NO_SUPPLIER }
}

export function MeetingForm({ initialDetails, submitLabel, onSubmit, onCancel, titleRef }: MeetingFormProps) {
  return (
    <Form<MeetingFormValues>
      name="meeting"
      layout="vertical"
      initialValues={toInitialValues(initialDetails)}
      onFinish={(values) => onSubmit(toMeetingDetails(values))}
      scrollToFirstError={{ focus: true }}
    >
      <Form.Item name="title" label="Title" rules={TITLE_RULES} validateFirst>
        <Input ref={titleRef} autoComplete="off" />
      </Form.Item>
      <DateField name="date" label="Date" message="Choose a date." />
      <Flex gap="middle">
        <TimeField name="startTime" label="Start time" message="Choose a start time." />
        <TimeField
          name="endTime"
          label="End time"
          message="Choose an end time."
          extraRules={[END_AFTER_START_RULE]}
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
