const ID_PREFIX = 'SHP-'
// Nine digits is far below the size where JavaScript stops writing numbers out in full.
const ID_PATTERN = /^SHP-\d{1,9}$/
const FIRST_NUMBER = 1001
const LAST_NUMBER = 999_999_999

const toId = (number: number) => `${ID_PREFIX}${number}`

export function isShipmentId(value: unknown): value is string {
  return typeof value === 'string' && ID_PATTERN.test(value)
}

function findFreeNumber(used: ReadonlySet<number>): number {
  let candidate = FIRST_NUMBER
  while (used.has(candidate)) candidate += 1
  return candidate
}

/** One more than the highest number in use, or the first free one when that is too long. */
export function nextShipmentId(usedIds: readonly string[]): string {
  const numbers = usedIds.map((id) => Number(id.slice(ID_PREFIX.length)))
  const next = Math.max(FIRST_NUMBER - 1, ...numbers) + 1
  return toId(next <= LAST_NUMBER ? next : findFreeNumber(new Set(numbers)))
}
