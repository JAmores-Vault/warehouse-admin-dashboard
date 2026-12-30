import { expect, test } from 'vitest'
import type { Meeting } from '../data/types'
import { findMeetingsInMonth, findMeetingsOnDay } from './meetingsByDate'

const at = (id: string, date: string, startTime: string, endTime = '23:45'): Meeting => ({
  id,
  title: id,
  date,
  startTime,
  endTime,
})

const meetings: readonly Meeting[] = [
  at('last day', '2026-03-31', '09:00'),
  at('afternoon', '2026-03-10', '14:00'),
  at('morning, long', '2026-03-10', '09:00', '12:00'),
  at('morning, short', '2026-03-10', '09:00', '09:30'),
  at('first day', '2026-03-01', '16:00'),
  at('next month', '2026-04-01', '08:00'),
  at('same month last year', '2025-03-10', '08:00'),
]

const getIds = (found: readonly Meeting[]) => found.map(({ id }) => id)

test('finds the meetings of one month, sorted by date and then time', () => {
  expect(getIds(findMeetingsInMonth(meetings, '2026-03-15'))).toEqual([
    'first day',
    'morning, short',
    'morning, long',
    'afternoon',
    'last day',
  ])
})

test('finds the meetings of one day, sorted by time', () => {
  expect(getIds(findMeetingsOnDay(meetings, '2026-03-10'))).toEqual(['morning, short', 'morning, long', 'afternoon'])
  expect(findMeetingsOnDay(meetings, '2026-03-11')).toEqual([])
})
