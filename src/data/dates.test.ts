import dayjs from 'dayjs'
import { describe, expect, test } from 'vitest'
import { formatDate, formatMonth, isIsoDate } from './dates'

describe('isIsoDate', () => {
  test('accepts a real calendar date', () => {
    expect(isIsoDate('2028-02-29')).toBe(true)
  })

  test.each(['2026-02-30', '2026-13-01', '29/12/2026', '2026-12-29T10:00:00Z', 'Invalid Date', '', 20261229, null])(
    'rejects %s',
    (value) => {
      expect(isIsoDate(value)).toBe(false)
    },
  )
})

test('formats a date for reading', () => {
  expect(formatDate('2026-12-05')).toBe('Dec 5, 2026')
})

test('formats a month for reading', () => {
  expect(formatMonth(dayjs('2026-12-05'))).toBe('December 2026')
})
