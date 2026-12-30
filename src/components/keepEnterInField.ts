import type { KeyboardEvent } from 'react'

/** Enter confirms a typed date or time. Without this, the browser would submit the form as well. */
export function keepEnterInField(event: KeyboardEvent): void {
  if (event.key === 'Enter') event.preventDefault()
}
