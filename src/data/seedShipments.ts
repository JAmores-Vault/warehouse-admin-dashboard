import dayjs from 'dayjs'
import { toIsoDate } from './dates'
import type { Shipment } from './types'

interface SeedShipment extends Omit<Shipment, 'expectedDate' | 'receivedDate'> {
  /** Days from today. Negative numbers are in the past. */
  expectedIn: number
  receivedIn?: number
}

// Received shipments cover about two months, with some on time and some late.
const SEED: readonly SeedShipment[] = [
  { id: 'SHP-1001', supplierId: 'northwind-packaging', productId: 'shipping-boxes', quantity: 200, status: 'Received', expectedIn: -58, receivedIn: -58 },
  { id: 'SHP-1002', supplierId: 'harbor-safety', productId: 'work-gloves', quantity: 60, status: 'Received', expectedIn: -51, receivedIn: -47 },
  { id: 'SHP-1003', supplierId: 'summit-tools', productId: 'cordless-drills', quantity: 12, status: 'Received', expectedIn: -43, receivedIn: -44 },
  { id: 'SHP-1004', supplierId: 'clearwater-cleaning', productId: 'floor-cleaner', quantity: 40, status: 'Received', expectedIn: -36, receivedIn: -36 },
  { id: 'SHP-1005', supplierId: 'brightline-electrical', productId: 'led-bulbs', quantity: 150, status: 'Received', expectedIn: -27, receivedIn: -22 },
  { id: 'SHP-1006', supplierId: 'northwind-packaging', productId: 'bubble-wrap', quantity: 30, status: 'Received', expectedIn: -19, receivedIn: -20 },
  { id: 'SHP-1007', supplierId: 'harbor-safety', productId: 'safety-vests', quantity: 25, status: 'Received', expectedIn: -12, receivedIn: -12 },
  { id: 'SHP-1008', supplierId: 'summit-tools', productId: 'box-cutters', quantity: 50, status: 'Received', expectedIn: -6, receivedIn: -3 },
  { id: 'SHP-1009', supplierId: 'northwind-packaging', productId: 'packing-tape', quantity: 120, status: 'In transit', expectedIn: -1 },
  { id: 'SHP-1010', supplierId: 'harbor-safety', productId: 'hard-hats', quantity: 40, status: 'In transit', expectedIn: 2 },
  { id: 'SHP-1011', supplierId: 'brightline-electrical', productId: 'extension-cords', quantity: 30, status: 'In transit', expectedIn: 5 },
  { id: 'SHP-1012', supplierId: 'clearwater-cleaning', productId: 'paper-towels', quantity: 80, status: 'Ordered', expectedIn: 9 },
  { id: 'SHP-1013', supplierId: 'northwind-packaging', productId: 'shipping-boxes', quantity: 250, status: 'Ordered', expectedIn: 16 },
]

/** The sample shipments, dated around the given day so the demo never looks stale. */
export function createSeedShipments(today: string): Shipment[] {
  const daysFromToday = (days: number) => toIsoDate(dayjs(today).add(days, 'day'))
  return SEED.map(({ expectedIn, receivedIn, ...shipment }) => ({
    ...shipment,
    expectedDate: daysFromToday(expectedIn),
    ...(receivedIn === undefined ? {} : { receivedDate: daysFromToday(receivedIn) }),
  }))
}
