import type { Meeting } from '../data/types'

const MONTH_LENGTH = 'YYYY-MM'.length

// Dates and times are fixed-width text, so joined together they sort in time order.
const getSortKey = ({ date, startTime, endTime }: Meeting) => `${date} ${startTime} ${endTime}`

function sortByTime(meetings: readonly Meeting[]): Meeting[] {
  return meetings.toSorted((a, b) => getSortKey(a).localeCompare(getSortKey(b)))
}

/** The meetings on one day (YYYY-MM-DD), earliest first. */
export function findMeetingsOnDay(meetings: readonly Meeting[], day: string): Meeting[] {
  return sortByTime(meetings.filter(({ date }) => date === day))
}

/** The meetings in the month that contains the given day (YYYY-MM-DD), earliest first. */
export function findMeetingsInMonth(meetings: readonly Meeting[], day: string): Meeting[] {
  const month = day.slice(0, MONTH_LENGTH)
  return sortByTime(meetings.filter(({ date }) => date.startsWith(month)))
}
