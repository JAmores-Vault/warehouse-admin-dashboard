import dayjs from 'dayjs'
import { toIsoDate } from './dates'
import type { Meeting } from './types'

interface SeedMeeting extends Omit<Meeting, 'date'> {
  /** Days from today. Negative numbers are in the past. */
  startsIn: number
}

const SEED: readonly SeedMeeting[] = [
  { id: 'sample-1', startsIn: -5, title: 'Safety gear review', startTime: '10:00', endTime: '10:45', supplierId: 'harbor-safety', notes: 'Agreed to reorder hard hats every quarter.' },
  { id: 'sample-2', startsIn: 0, title: 'Morning stock check', startTime: '08:30', endTime: '09:00' },
  { id: 'sample-3', startsIn: 0, title: 'Late delivery follow-up', startTime: '14:00', endTime: '14:30', supplierId: 'northwind-packaging', notes: 'Ask about the packing tape shipment.' },
  { id: 'sample-4', startsIn: 2, title: 'Tool contract renewal', startTime: '11:00', endTime: '12:00', supplierId: 'summit-tools' },
  { id: 'sample-5', startsIn: 6, title: 'Team planning', startTime: '09:15', endTime: '10:00', notes: 'Bring the schedule for next month.' },
  { id: 'sample-6', startsIn: 12, title: 'Lighting upgrade quote', startTime: '15:30', endTime: '16:15', supplierId: 'brightline-electrical' },
]

/** The sample meetings, dated around the given day so the demo never looks stale. */
export function createSeedMeetings(today: string): Meeting[] {
  return SEED.map(({ startsIn, ...meeting }) => ({
    ...meeting,
    date: toIsoDate(dayjs(today).add(startsIn, 'day')),
  }))
}
