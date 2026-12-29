import { vi } from 'vitest'

export const DESKTOP_WIDTH = 1280
export const TABLET_WIDTH = 820

interface Device {
  width: number
  prefersDark: boolean
}

function matches(query: string, { width, prefersDark }: Device): boolean {
  if (query.includes('prefers-color-scheme: dark')) return prefersDark
  const max = /max-width:\s*([\d.]+)px/.exec(query)
  const min = /min-width:\s*([\d.]+)px/.exec(query)
  if (!max && !min) return false
  return (!max || width <= Number(max[1])) && (!min || width >= Number(min[1]))
}

/** jsdom has no matchMedia, so tests describe the device they run on. */
export function mockDevice(device: Partial<Device> = {}): void {
  const resolved: Device = { width: DESKTOP_WIDTH, prefersDark: false, ...device }
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: matches(query, resolved),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }))
}
