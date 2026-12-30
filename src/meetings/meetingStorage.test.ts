import { expect, test, vi } from 'vitest'
import { createSeedMeetings } from '../data/seedMeetings'
import type { Meeting } from '../data/types'
import { MEETINGS_BACKUP_KEY, MEETINGS_STORAGE_KEY, savedMeetings } from './meetingStorage'

const TODAY = '2026-03-01'

const meeting: Meeting = {
  id: 'meeting-1',
  title: 'Price review',
  date: '2026-03-10',
  startTime: '09:00',
  endTime: '09:30',
}
const detailed: Meeting = { ...meeting, id: 'meeting-2', supplierId: 'summit-tools', notes: 'Bring the contract.' }

test('starts with the sample meetings, and all of them can be saved and loaded again', () => {
  const warn = vi.spyOn(console, 'warn')
  const samples = savedMeetings.load(TODAY)
  expect(samples).toEqual(createSeedMeetings(TODAY))
  savedMeetings.save(samples)
  expect(savedMeetings.load(TODAY)).toEqual(samples)
  expect(warn).not.toHaveBeenCalled()
})

test('keeps a title of 79 letters and an emoji, which the form accepts', () => {
  const longest = { ...meeting, title: `${'x'.repeat(79)}📦` }
  savedMeetings.save([longest])
  expect(savedMeetings.load(TODAY)).toEqual([longest])
})

test('uses its own storage key', () => {
  savedMeetings.save([meeting, detailed])
  expect(JSON.parse(localStorage.getItem('warehouse-admin.meetings') ?? 'null')).toEqual([meeting, detailed])
})

test.each([
  ['nothing in it', null],
  ['a blank id', { ...meeting, id: '' }],
  ['a numeric id', { ...meeting, id: 7 }],
  ['no title', { ...meeting, title: undefined }],
  ['a blank title', { ...meeting, title: '  ' }],
  ['a title that is too long', { ...meeting, title: 'x'.repeat(81) }],
  ['an impossible date', { ...meeting, date: '2026-02-30' }],
  ['a start time off the quarter hour', { ...meeting, startTime: '08:50' }],
  ['an impossible end time', { ...meeting, endTime: '25:00' }],
  ['an end that is not after its start', { ...meeting, endTime: '09:00' }],
  ['an unknown supplier', { ...meeting, supplierId: 'nobody' }],
  ['notes that are not text', { ...meeting, notes: 5 }],
])('drops a meeting with %s, keeps the rest, and backs up the original', (_, invalid) => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  const saved = JSON.stringify([detailed, invalid])
  localStorage.setItem(MEETINGS_STORAGE_KEY, saved)
  expect(savedMeetings.load(TODAY)).toEqual([detailed])
  expect(MEETINGS_BACKUP_KEY).toBe('warehouse-admin.meetings.backup')
  expect(localStorage.getItem(MEETINGS_BACKUP_KEY)).toBe(saved)
})
