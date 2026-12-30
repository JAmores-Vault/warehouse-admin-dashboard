import dayjs, { type Dayjs } from 'dayjs'

export const ISO_FORMAT = 'YYYY-MM-DD'
const ISO_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const DISPLAY_FORMAT = 'MMM D, YYYY'
const MONTH_FORMAT = 'MMMM YYYY'

export function toIsoDate(date: Dayjs): string {
  return date.format(ISO_FORMAT)
}

/** Dates like February 30 roll over when parsed, so they come back different. */
export function isIsoDate(value: unknown): value is string {
  return typeof value === 'string' && ISO_PATTERN.test(value) && toIsoDate(dayjs(value)) === value
}

export function formatDate(isoDate: string): string {
  return dayjs(isoDate).format(DISPLAY_FORMAT)
}

export function formatMonth(date: Dayjs): string {
  return date.format(MONTH_FORMAT)
}
