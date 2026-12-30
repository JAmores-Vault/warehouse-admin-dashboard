/** Meetings start and end on a quarter hour. */
export const MINUTE_STEP = 15

const TIME_PATTERN = /^(?:[01]\d|2[0-3]):([0-5]\d)$/

/** Accepts 24-hour HH:mm text on a quarter hour, such as 09:15. */
export function isMeetingTime(value: unknown): value is string {
  const match = typeof value === 'string' ? TIME_PATTERN.exec(value) : null
  return match !== null && Number(match[1]) % MINUTE_STEP === 0
}

/** Both times are HH:mm, so they compare correctly as text. */
export function isEndAfterStart(startTime: string, endTime: string): boolean {
  return endTime > startTime
}
