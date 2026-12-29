import { describe, expect, test } from 'vitest'
import { isShipmentId, nextShipmentId } from './shipmentIds'

describe('isShipmentId', () => {
  test.each(['SHP-1', 'SHP-1001', 'SHP-999999999'])('accepts %s', (id) => {
    expect(isShipmentId(id)).toBe(true)
  })

  test.each(['', 'SHP-', 'ABC-1001', 'SHP-12x', 'SHP-1e+21', 'SHP-1000000000', 1001, null])('rejects %s', (id) => {
    expect(isShipmentId(id)).toBe(false)
  })
})

describe('nextShipmentId', () => {
  test('starts at 1001', () => {
    expect(nextShipmentId([])).toBe('SHP-1001')
  })

  test('follows the highest number, whatever the order', () => {
    expect(nextShipmentId(['SHP-1010', 'SHP-1009'])).toBe('SHP-1011')
  })

  test('uses a free lower number when the highest possible one is taken', () => {
    const id = nextShipmentId(['SHP-999999999', 'SHP-1001'])
    expect(id).toBe('SHP-1002')
    expect(isShipmentId(id)).toBe(true)
  })
})
