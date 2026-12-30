import { createContext, useContext } from 'react'
import type { Meeting, MeetingDetails } from '../data/types'

/** Each change returns whether it was saved. The visitor is warned when it was not. */
export interface MeetingsContextValue {
  meetings: readonly Meeting[]
  addMeeting: (details: MeetingDetails) => boolean
  updateMeeting: (id: string, details: MeetingDetails) => boolean
  deleteMeeting: (id: string) => boolean
}

export const MeetingsContext = createContext<MeetingsContextValue | null>(null)

export function useMeetings(): MeetingsContextValue {
  const value = useContext(MeetingsContext)
  if (!value) throw new Error('useMeetings must be used inside MeetingsProvider')
  return value
}
