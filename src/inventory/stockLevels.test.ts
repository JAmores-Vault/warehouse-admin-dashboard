import { describe, expect, test } from 'vitest'
import type { Product, Shipment } from '../data/types'
import { calculateStockLevels } from './stockLevels'

const tape: Product = { id: 'tape', name: 'Tape', category: 'Packaging', startingStock: 10, reorderLevel: 10 }
const gloves: Product = { id: 'gloves', name: 'Gloves', category: 'Safety', startingStock: 50, reorderLevel: 20 }

const ordered: Shipment = {
  id: 'SHP-1',
  supplierId: 'any',
  productId: 'tape',
  quantity: 5,
  status: 'Ordered',
  expectedDate: '2026-03-10',
}
const inTransit: Shipment = { ...ordered, id: 'SHP-2', quantity: 7, status: 'In transit' }
const received: Shipment = { ...ordered, id: 'SHP-3', quantity: 20, status: 'Received', receivedDate: '2026-03-09' }

describe('calculateStockLevels', () => {
  test('starts from the starting stock when there are no shipments', () => {
    expect(calculateStockLevels([gloves], [])).toEqual([
      { product: gloves, onHand: 50, incoming: 0, isLow: false },
    ])
  })

  test('counts shipments that have not arrived as incoming only', () => {
    const [level] = calculateStockLevels([tape], [ordered, inTransit])
    expect(level).toMatchObject({ onHand: 10, incoming: 12 })
  })

  test('adds a shipment to stock on hand once it is received', () => {
    const [level] = calculateStockLevels([tape], [ordered, received])
    expect(level).toMatchObject({ onHand: 30, incoming: 5 })
  })

  test('keeps products separate and in their original order', () => {
    const levels = calculateStockLevels([gloves, tape], [received])
    expect(levels.map(({ product, onHand }) => [product.id, onHand])).toEqual([
      ['gloves', 50],
      ['tape', 30],
    ])
  })

  test('flags stock at or below the reorder level as low, whatever is incoming', () => {
    const atLevel = calculateStockLevels([tape], [ordered])[0]
    const aboveLevel = calculateStockLevels([{ ...tape, startingStock: 11 }], [])[0]
    expect(atLevel.isLow).toBe(true)
    expect(aboveLevel.isLow).toBe(false)
  })
})
