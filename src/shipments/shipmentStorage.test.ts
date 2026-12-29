import { describe, expect, test, vi } from 'vitest'
import { createSeedShipments } from '../data/seedShipments'
import type { Shipment } from '../data/types'
import { loadShipments, saveShipments, SHIPMENTS_BACKUP_KEY, SHIPMENTS_STORAGE_KEY } from './shipmentStorage'

const TODAY = '2026-03-01'
const SEED = createSeedShipments(TODAY)

const ordered: Shipment = {
  id: 'SHP-2001',
  supplierId: SEED[0].supplierId,
  productId: SEED[0].productId,
  quantity: 5,
  status: 'Ordered',
  expectedDate: '2026-03-10',
}
const received: Shipment = { ...ordered, id: 'SHP-2002', status: 'Received', receivedDate: '2026-03-09' }

const store = (value: unknown) => localStorage.setItem(SHIPMENTS_STORAGE_KEY, JSON.stringify(value))
const silenceWarnings = () => vi.spyOn(console, 'warn').mockImplementation(() => {})

describe('loadShipments', () => {
  test('starts with the sample shipments on the first visit, without a warning', () => {
    const warn = silenceWarnings()
    expect(loadShipments(TODAY)).toEqual(SEED)
    expect(warn).not.toHaveBeenCalled()
  })

  test('returns what was saved', () => {
    saveShipments([ordered, received])
    expect(loadShipments(TODAY)).toEqual([ordered, received])
  })

  test('keeps an empty list when every shipment was deleted', () => {
    saveShipments([])
    expect(loadShipments(TODAY)).toEqual([])
  })

  test.each([
    ['is not JSON', '{oops'],
    ['is not a list', '{"id":"SHP-2001"}'],
    ['has no usable entries', '[{"id":"SHP-2001"}, null]'],
  ])('falls back to the sample shipments when the saved data %s', (_, saved) => {
    const warn = silenceWarnings()
    localStorage.setItem(SHIPMENTS_STORAGE_KEY, saved)
    expect(loadShipments(TODAY)).toEqual(SEED)
    expect(warn).toHaveBeenCalledOnce()
  })

  test.each([
    ['nothing in it', null],
    ['a blank id', { ...ordered, id: '' }],
    ['an id in another format', { ...ordered, id: 'ABC' }],
    ['an oversized number in its id', { ...ordered, id: `SHP-${'9'.repeat(22)}` }],
    ['an unknown supplier', { ...ordered, supplierId: 'nobody' }],
    ['an unknown product', { ...ordered, productId: 'nothing' }],
    ['a quantity of zero', { ...ordered, quantity: 0 }],
    ['a fractional quantity', { ...ordered, quantity: 1.5 }],
    ['a quantity saved as text', { ...ordered, quantity: '5' }],
    ['an unknown status', { ...ordered, status: 'Lost' }],
    ['an impossible expected date', { ...ordered, expectedDate: '2026-02-30' }],
    ['a received status without a received date', { ...ordered, status: 'Received' }],
    ['a received date before it is received', { ...ordered, receivedDate: '2026-03-09' }],
    ['an id that is already used', { ...received }],
  ])('drops an entry with %s and keeps the rest', (_, invalid) => {
    const warn = silenceWarnings()
    store([received, invalid])
    expect(loadShipments(TODAY)).toEqual([received])
    expect(warn).toHaveBeenCalledOnce()
  })

  test('falls back to the sample shipments when storage is blocked', () => {
    const warn = silenceWarnings()
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    expect(loadShipments(TODAY)).toEqual(SEED)
    expect(warn).toHaveBeenCalledOnce()
  })
})

describe('the backup of damaged data', () => {
  const partlyValid = JSON.stringify([received, { ...ordered, quantity: 0 }])

  test.each([
    ['unreadable', '{oops'],
    ['partly invalid', partlyValid],
  ])('keeps the original text when it is %s', (_, saved) => {
    silenceWarnings()
    localStorage.setItem(SHIPMENTS_STORAGE_KEY, saved)
    loadShipments(TODAY)
    expect(localStorage.getItem(SHIPMENTS_BACKUP_KEY)).toBe(saved)
  })

  test('is not made on a first visit or for valid data', () => {
    loadShipments(TODAY)
    saveShipments([ordered])
    loadShipments(TODAY)
    expect(localStorage.getItem(SHIPMENTS_BACKUP_KEY)).toBeNull()
  })

  test('does not stop the app when it cannot be made', () => {
    silenceWarnings()
    localStorage.setItem(SHIPMENTS_STORAGE_KEY, partlyValid)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full')
    })
    expect(loadShipments(TODAY)).toEqual([received])
  })
})

test('reports that shipments were saved', () => {
  expect(saveShipments([ordered])).toBe(true)
})

test('warns and reports failure instead of throwing when shipments cannot be saved', () => {
  const warn = silenceWarnings()
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('blocked')
  })
  expect(saveShipments([ordered])).toBe(false)
  expect(warn).toHaveBeenCalledOnce()
})
