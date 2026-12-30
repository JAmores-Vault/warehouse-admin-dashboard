import { expect, test } from 'vitest'
import { isIsoDate } from './dates'
import { createSeedMeetings } from './seedMeetings'
import { findSupplier } from './suppliers'
import { isEndAfterStart, isMeetingTime } from './times'
import { MEETING_TITLE_MAX_LENGTH } from './types'

const TODAY = '2026-03-01'

test('gives the same meetings for the same day, each with its own id', () => {
  const meetings = createSeedMeetings(TODAY)
  expect(createSeedMeetings(TODAY)).toEqual(meetings)
  expect(new Set(meetings.map(({ id }) => id)).size).toBe(meetings.length)
})

test('places meetings before, on, and after the given day', () => {
  const dates = createSeedMeetings(TODAY).map(({ date }) => date)
  expect(dates.some((date) => date < TODAY)).toBe(true)
  expect(dates).toContain(TODAY)
  expect(dates.some((date) => date > TODAY)).toBe(true)
})

test('only contains meetings a visitor could have scheduled', () => {
  for (const { title, date, startTime, endTime, supplierId } of createSeedMeetings(TODAY)) {
    expect(title.length).toBeLessThanOrEqual(MEETING_TITLE_MAX_LENGTH)
    expect(isIsoDate(date)).toBe(true)
    expect([startTime, endTime].every(isMeetingTime)).toBe(true)
    expect(isEndAfterStart(startTime, endTime)).toBe(true)
    if (supplierId !== undefined) expect(findSupplier(supplierId)).toBeDefined()
  }
})

test('includes meetings with and without a supplier', () => {
  const suppliers = createSeedMeetings(TODAY).map(({ supplierId }) => supplierId)
  expect(suppliers).toContain(undefined)
  expect(suppliers.some((supplierId) => supplierId !== undefined)).toBe(true)
})
