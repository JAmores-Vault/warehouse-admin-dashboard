import { isIsoDate } from '../data/dates'
import { isMeetingTitle } from '../data/meetingTitle'
import { createSeedMeetings } from '../data/seedMeetings'
import { findSupplier } from '../data/suppliers'
import { isEndAfterStart, isMeetingTime } from '../data/times'
import type { Meeting } from '../data/types'
import { createSavedList } from '../storage/savedList'

export const MEETINGS_STORAGE_KEY = 'warehouse-admin.meetings'
export const MEETINGS_BACKUP_KEY = 'warehouse-admin.meetings.backup'

function isMeeting(value: unknown): value is Meeting {
  if (typeof value !== 'object' || value === null) return false
  const entry = value as Partial<Record<keyof Meeting, unknown>>
  return (
    typeof entry.id === 'string' &&
    entry.id !== '' &&
    isMeetingTitle(entry.title) &&
    isIsoDate(entry.date) &&
    isMeetingTime(entry.startTime) &&
    isMeetingTime(entry.endTime) &&
    isEndAfterStart(entry.startTime, entry.endTime) &&
    (entry.supplierId === undefined || findSupplier(entry.supplierId) !== undefined) &&
    (entry.notes === undefined || typeof entry.notes === 'string')
  )
}

export const savedMeetings = createSavedList<Meeting>({
  storageKey: MEETINGS_STORAGE_KEY,
  backupKey: MEETINGS_BACKUP_KEY,
  itemName: 'meeting',
  isItem: isMeeting,
  createSeed: createSeedMeetings,
})
