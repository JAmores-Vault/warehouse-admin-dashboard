import { describe, expect, test } from 'vitest'
import { isEndAfterStart, isMeetingTime } from './times'

describe('isMeetingTime', () => {
  test.each(['00:00', '09:15', '19:30', '23:45'])('accepts %s', (value) => {
    expect(isMeetingTime(value)).toBe(true)
  })

  test.each(['09:07', '24:00', '9:00', '09:60', '09:00:00', 'Invalid Date', '', 900, null, undefined])(
    'rejects %s',
    (value) => {
      expect(isMeetingTime(value)).toBe(false)
    },
  )
})

describe('isEndAfterStart', () => {
  test('accepts an end later the same day', () => {
    expect(isEndAfterStart('09:45', '10:00')).toBe(true)
  })

  test.each(['10:00', '09:45'])('rejects an end of %s for a start of 10:00', (end) => {
    expect(isEndAfterStart('10:00', end)).toBe(false)
  })
})
