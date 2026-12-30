import dayjs, { type Dayjs } from 'dayjs'
import { toIsoDate } from '../data/dates'
import type { MeetingDetails } from '../data/types'

export const TIME_FORMAT = 'HH:mm'
// Any day without a clock change will do.
const TIME_DAY = '2000-01-01'
/** Stands for "No supplier", so the choice can be made and undone from the list itself. */
export const NO_SUPPLIER = ''

/** The same details, with dates and times in the form Ant Design's pickers use. */
export interface MeetingFormValues {
  title: string
  date: Dayjs
  startTime: Dayjs
  endTime: Dayjs
  supplierId?: string
  notes?: string
}

export function toTimeText(time: Dayjs): string {
  return time.format(TIME_FORMAT)
}

/** Not on the meeting's own day, where a clock change can skip an hour. */
function toTimeValue(time: string): Dayjs {
  return dayjs(`${TIME_DAY}T${time}`)
}

export function toFormValues({ date, startTime, endTime, ...rest }: MeetingDetails): MeetingFormValues {
  return {
    supplierId: NO_SUPPLIER,
    ...rest,
    date: dayjs(date),
    startTime: toTimeValue(startTime),
    endTime: toTimeValue(endTime),
  }
}

export function toMeetingDetails(values: MeetingFormValues): MeetingDetails {
  const notes = values.notes?.trim()
  return {
    title: values.title.trim(),
    date: toIsoDate(values.date),
    startTime: toTimeText(values.startTime),
    endTime: toTimeText(values.endTime),
    ...(values.supplierId ? { supplierId: values.supplierId } : {}),
    ...(notes ? { notes } : {}),
  }
}
