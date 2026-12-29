import { act, renderHook, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import type { Shipment, ShipmentDetails } from '../data/types'
import { ThemeModeProvider } from '../theme/ThemeModeProvider'
import { SHIPMENTS_STORAGE_KEY } from './shipmentStorage'
import { ShipmentsProvider } from './ShipmentsProvider'
import { useShipments } from './useShipments'

const details: ShipmentDetails = {
  supplierId: 'summit-tools',
  productId: 'box-cutters',
  quantity: 5,
  status: 'Ordered',
  expectedDate: '2026-03-10',
}
const first: Shipment = { ...details, id: 'SHP-1009' }
const second: Shipment = { ...details, id: 'SHP-1010', status: 'Received', receivedDate: '2026-03-09' }

function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeModeProvider>
      <ShipmentsProvider>{children}</ShipmentsProvider>
    </ThemeModeProvider>
  )
}

const renderShipments = () => renderHook(useShipments, { wrapper: Providers })
const readSaved = () => JSON.parse(localStorage.getItem(SHIPMENTS_STORAGE_KEY) ?? 'null')

beforeEach(() => {
  localStorage.setItem(SHIPMENTS_STORAGE_KEY, JSON.stringify([first, second]))
})

test('saves the sample shipments on the first visit, so their dates stay put', () => {
  localStorage.clear()
  const { result } = renderShipments()
  expect(result.current.shipments.length).toBeGreaterThan(0)
  expect(readSaved()).toEqual(result.current.shipments)
})

test('adds a shipment with the next free number and saves it', () => {
  const { result } = renderShipments()
  const before = result.current.shipments

  act(() => {
    result.current.addShipment(details)
  })

  expect(result.current.shipments).toEqual([first, second, { ...details, id: 'SHP-1011' }])
  expect(before).toEqual([first, second])
  expect(readSaved()).toEqual(result.current.shipments)
})

test('gives two shipments added together different numbers', () => {
  const { result } = renderShipments()
  act(() => {
    result.current.addShipment(details)
    result.current.addShipment(details)
  })
  expect(result.current.shipments.map(({ id }) => id)).toEqual(['SHP-1009', 'SHP-1010', 'SHP-1011', 'SHP-1012'])
})

test('numbers the first shipment after all were deleted', () => {
  localStorage.setItem(SHIPMENTS_STORAGE_KEY, '[]')
  const { result } = renderShipments()
  act(() => {
    result.current.addShipment(details)
  })
  expect(result.current.shipments[0].id).toBe('SHP-1001')
})

test('replaces the details of one shipment, including a received date it no longer has', () => {
  const { result } = renderShipments()
  act(() => {
    result.current.updateShipment('SHP-1010', { ...details, quantity: 8 })
  })
  expect(result.current.shipments).toEqual([first, { ...details, id: 'SHP-1010', quantity: 8 }])
  expect(readSaved()).toEqual(result.current.shipments)
})

test('deletes only the chosen shipment', () => {
  const { result } = renderShipments()
  act(() => {
    result.current.deleteShipment('SHP-1009')
  })
  expect(result.current.shipments).toEqual([second])
  expect(readSaved()).toEqual([second])
})

describe('when another tab changes the shipments', () => {
  const changeInOtherTab = (key: string, newValue: string | null) =>
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key, newValue }))
    })

  test('shows the change without writing it back', () => {
    const { result } = renderShipments()
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    changeInOtherTab(SHIPMENTS_STORAGE_KEY, JSON.stringify([second]))
    expect(result.current.shipments).toEqual([second])
    expect(setItem).not.toHaveBeenCalled()
  })

  test('builds the next change on top of it', () => {
    const { result } = renderShipments()
    changeInOtherTab(SHIPMENTS_STORAGE_KEY, JSON.stringify([second]))
    act(() => {
      result.current.addShipment(details)
    })
    expect(readSaved()).toEqual([second, { ...details, id: 'SHP-1011' }])
  })

  test.each([
    ['another setting', 'warehouse-admin.theme', 'dark'],
    ['unreadable data', SHIPMENTS_STORAGE_KEY, '{oops'],
    ['cleared data', SHIPMENTS_STORAGE_KEY, null],
  ])('ignores %s', (_, key, newValue) => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { result } = renderShipments()
    changeInOtherTab(key, newValue)
    expect(result.current.shipments).toEqual([first, second])
  })

  test('stops listening once it is removed', () => {
    const remove = vi.spyOn(window, 'removeEventListener')
    renderShipments().unmount()
    expect(remove).toHaveBeenCalledWith('storage', expect.any(Function))
  })
})

test('tells the visitor when a change cannot be saved', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  const { result } = renderShipments()
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('blocked')
  })
  let isSaved = true
  act(() => {
    isSaved = result.current.addShipment(details)
  })
  expect(isSaved).toBe(false)
  expect(result.current.shipments).toHaveLength(3)
  expect(await screen.findByText(/Changes can't be saved in this browser/)).toBeInTheDocument()
})

test('reports a clear error when used outside the provider', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(() => renderHook(useShipments)).toThrow(/ShipmentsProvider/)
})
