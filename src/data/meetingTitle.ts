export const MEETING_TITLE_MAX_LENGTH = 80

/** Counts characters as a reader does, so most emoji count as one. Spaces around the title are ignored. */
export function isMeetingTitle(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const length = [...value.trim()].length
  return length > 0 && length <= MEETING_TITLE_MAX_LENGTH
}
