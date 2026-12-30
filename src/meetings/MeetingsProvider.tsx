import { useMemo, type ReactNode } from 'react'
import type { MeetingDetails } from '../data/types'
import { useSavedList } from '../storage/useSavedList'
import { savedMeetings } from './meetingStorage'
import { MeetingsContext } from './useMeetings'

export function MeetingsProvider({ children }: { children: ReactNode }) {
  const { items: meetings, change } = useSavedList(savedMeetings)

  const value = useMemo(
    () => ({
      meetings,
      addMeeting: (details: MeetingDetails) =>
        change((current) => [...current, { ...details, id: crypto.randomUUID() }]),
      updateMeeting: (id: string, details: MeetingDetails) =>
        change((current) => current.map((meeting) => (meeting.id === id ? { ...details, id } : meeting))),
      deleteMeeting: (id: string) => change((current) => current.filter((meeting) => meeting.id !== id)),
    }),
    [meetings, change],
  )

  return <MeetingsContext value={value}>{children}</MeetingsContext>
}
