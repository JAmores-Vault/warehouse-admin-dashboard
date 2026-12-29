import { describe, expect, test } from 'vitest'
import { PRODUCTS } from './products'
import { createSeedShipments } from './seedShipments'
import { SUPPLIERS } from './suppliers'
import { SHIPMENT_STATUSES } from './types'

const TODAY = '2026-03-01'

const isUnique = (values: readonly string[]) => new Set(values).size === values.length

describe('mock data', () => {
  test('gives every supplier, product, and shipment its own id', () => {
    expect(isUnique(SUPPLIERS.map(({ id }) => id))).toBe(true)
    expect(isUnique(PRODUCTS.map(({ id }) => id))).toBe(true)
    expect(isUnique(createSeedShipments(TODAY).map(({ id }) => id))).toBe(true)
  })

  test('only uses suppliers and products that exist', () => {
    const supplierIds = SUPPLIERS.map(({ id }) => id)
    const productIds = PRODUCTS.map(({ id }) => id)
    for (const { supplierId, productId } of createSeedShipments(TODAY)) {
      expect(supplierIds).toContain(supplierId)
      expect(productIds).toContain(productId)
    }
  })
})

describe('createSeedShipments', () => {
  test('gives the same list for the same day', () => {
    expect(createSeedShipments(TODAY)).toEqual(createSeedShipments(TODAY))
  })

  test('moves the dates along with today', () => {
    const [first] = createSeedShipments('2026-03-01')
    const [nextDay] = createSeedShipments('2026-03-02')
    expect(nextDay.expectedDate > first.expectedDate).toBe(true)
  })

  test('includes every status', () => {
    const statuses = createSeedShipments(TODAY).map(({ status }) => status)
    expect(new Set(statuses)).toEqual(new Set(SHIPMENT_STATUSES))
  })

  test('has a received date, never in the future, only on received shipments', () => {
    for (const { status, receivedDate } of createSeedShipments(TODAY)) {
      expect(receivedDate !== undefined).toBe(status === 'Received')
      if (receivedDate) expect(receivedDate <= TODAY).toBe(true)
    }
  })

  test('includes both on-time and late deliveries', () => {
    const received = createSeedShipments(TODAY).filter(({ receivedDate }) => receivedDate)
    const late = received.filter(({ expectedDate, receivedDate = '' }) => receivedDate > expectedDate)
    expect(late.length).toBeGreaterThan(0)
    expect(late.length).toBeLessThan(received.length)
  })
})
