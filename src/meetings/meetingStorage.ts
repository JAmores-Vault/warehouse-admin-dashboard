import { isIsoDate } from '../data/dates'
import { createSeedMeetings } from '../data/seedMeetings'
import { findSupplier } from '../data/suppliers'
import { isEndAfterStart, isMeetingTime } from '../data/times'
import { MEETING_TITLE_MAX_LENGTH, type Meeting } from '../data/types'
import { createSavedList } from '../storage/savedList'

export const MEETINGS_STORAGE_KEY = 'warehouse-admin.meetings'
export const MEETINGS_BACKUP_KEY = 'warehouse-admin.meetings.backup'

const isFilledText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''

function isMeeting(value: unknown): value is Meeting {
  if (typeof value !== 'object' || value === null) return false
  const entry = value as Partial<Record<keyof Meeting, unknown>>
  return (
    isFilledText(entry.id) &&
    isFilledText(entry.title) &&
    entry.title.length <= MEETING_TITLE_MAX_LENGTH &&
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
