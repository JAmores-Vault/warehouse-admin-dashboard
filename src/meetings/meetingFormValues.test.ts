import dayjs from 'dayjs'
import { afterEach, expect, test, vi } from 'vitest'
import type { MeetingDetails } from '../data/types'
import { toFormValues, toMeetingDetails } from './meetingFormValues'

const required: MeetingDetails = { title: 'Price review', date: '2026-03-10', startTime: '09:00', endTime: '14:45' }

test.each([
  ['only the required details', required],
  ['every detail', { ...required, supplierId: 'summit-tools', notes: 'Bring the contract.' }],
])('keeps %s the same through the form', (_, details) => {
  expect(toMeetingDetails(toFormValues(details))).toEqual(details)
})

afterEach(() => vi.unstubAllEnvs())

test('keeps a time inside the hour that a clock change skips', () => {
  vi.stubEnv('TZ', 'America/New_York')
  // Proves the time zone is in use: this time does not exist on that day.
  expect(dayjs('2026-03-08T02:30').format('HH:mm')).toBe('03:30')

  const details = { ...required, date: '2026-03-08', startTime: '02:30', endTime: '02:45' }
  expect(toMeetingDetails(toFormValues(details))).toEqual(details)
})

test('trims text and leaves out a supplier and notes that were not filled in', () => {
  const values = { ...toFormValues(required), title: '  Price review ', supplierId: '', notes: '   ' }
  expect(toMeetingDetails(values)).toEqual(required)
})

test('accepts a new meeting whose optional fields were never touched', () => {
  const at = (time: string) => dayjs(`2026-01-01T${time}`)
  expect(
    toMeetingDetails({ title: 'Price review', date: dayjs('2026-03-10'), startTime: at('09:00'), endTime: at('14:45') }),
  ).toEqual(required)
})
