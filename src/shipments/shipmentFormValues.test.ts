import dayjs from 'dayjs'
import { expect, test } from 'vitest'
import type { ShipmentDetails } from '../data/types'
import { toFormValues, toShipmentDetails } from './shipmentFormValues'

const received: ShipmentDetails = {
  supplierId: 'summit-tools',
  productId: 'box-cutters',
  quantity: 5,
  status: 'Received',
  expectedDate: '2026-03-10',
  receivedDate: '2026-03-12',
}

test('gives back the same details after a round trip through the form', () => {
  expect(toShipmentDetails(toFormValues(received))).toEqual(received)
})

test('leaves the received date out of a shipment that has not arrived', () => {
  const values = { ...toFormValues(received), status: 'In transit' as const, receivedDate: dayjs('2026-03-12') }
  expect(toShipmentDetails(values)).not.toHaveProperty('receivedDate')
})
