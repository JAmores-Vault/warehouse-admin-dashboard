import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, expect, test, vi } from 'vitest'
import type { Meeting, MeetingDetails } from '../data/types'
import { ThemeModeProvider } from '../theme/ThemeModeProvider'
import { MEETINGS_STORAGE_KEY } from './meetingStorage'
import { MeetingsProvider } from './MeetingsProvider'
import { useMeetings } from './useMeetings'

const details: MeetingDetails = { title: 'Price review', date: '2026-03-10', startTime: '09:00', endTime: '09:30' }
const first: Meeting = { ...details, id: 'first', supplierId: 'summit-tools', notes: 'Bring the contract.' }
const second: Meeting = { ...details, id: 'second' }

function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeModeProvider>
      <MeetingsProvider>{children}</MeetingsProvider>
    </ThemeModeProvider>
  )
}

const renderMeetings = () => renderHook(useMeetings, { wrapper: Providers })
const readSaved = () => JSON.parse(localStorage.getItem(MEETINGS_STORAGE_KEY) ?? 'null')

beforeEach(() => localStorage.setItem(MEETINGS_STORAGE_KEY, JSON.stringify([first, second])))

test('saves the sample meetings on the first visit', () => {
  localStorage.clear()
  const { result } = renderMeetings()
  expect(result.current.meetings.length).toBeGreaterThan(0)
  expect(readSaved()).toEqual(result.current.meetings)
})

test('adds meetings with different ids and saves them', () => {
  const { result } = renderMeetings()
  act(() => {
    result.current.addMeeting(details)
    result.current.addMeeting(details)
  })
  const { meetings } = result.current
  expect(meetings).toHaveLength(4)
  expect(meetings[2]).toEqual({ ...details, id: expect.any(String) })
  expect(new Set(meetings.map(({ id }) => id)).size).toBe(4)
  expect(readSaved()).toEqual(meetings)
})

test('replaces the details of one meeting, including a supplier it no longer has', () => {
  const { result } = renderMeetings()
  act(() => {
    result.current.updateMeeting('first', { ...details, title: 'New title' })
  })
  expect(result.current.meetings).toEqual([{ ...details, id: 'first', title: 'New title' }, second])
  expect(readSaved()).toEqual(result.current.meetings)
})

test('deletes only the chosen meeting', () => {
  const { result } = renderMeetings()
  act(() => {
    result.current.deleteMeeting('first')
  })
  expect(result.current.meetings).toEqual([second])
  expect(readSaved()).toEqual([second])
})

test('reports a clear error when used outside the provider', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(() => renderHook(useMeetings)).toThrow(/MeetingsProvider/)
})
