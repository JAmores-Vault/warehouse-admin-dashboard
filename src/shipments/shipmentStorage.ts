import { isIsoDate } from '../data/dates'
import { findProduct } from '../data/products'
import { createSeedShipments } from '../data/seedShipments'
import { findSupplier } from '../data/suppliers'
import { SHIPMENT_STATUSES, type Shipment } from '../data/types'

export const SHIPMENTS_STORAGE_KEY = 'warehouse-admin.shipments'

const ID_PATTERN = /^SHP-\d+$/
const MIN_QUANTITY = 1

function isShipment(value: unknown): value is Shipment {
  if (typeof value !== 'object' || value === null) return false
  const entry = value as Partial<Record<keyof Shipment, unknown>>
  const hasValidReceivedDate =
    entry.status === 'Received' ? isIsoDate(entry.receivedDate) : entry.receivedDate === undefined
  return (
    typeof entry.id === 'string' &&
    ID_PATTERN.test(entry.id) &&
    findSupplier(entry.supplierId) !== undefined &&
    findProduct(entry.productId) !== undefined &&
    Number.isInteger(entry.quantity) &&
    Number(entry.quantity) >= MIN_QUANTITY &&
    SHIPMENT_STATUSES.some((status) => status === entry.status) &&
    isIsoDate(entry.expectedDate) &&
    hasValidReceivedDate
  )
}

function parseShipments(saved: string): Shipment[] {
  const entries: unknown = JSON.parse(saved)
  if (!Array.isArray(entries)) throw new Error('The saved shipments are not a list.')

  const shipments = entries
    .filter(isShipment)
    .filter(({ id }, index, valid) => valid.findIndex((other) => other.id === id) === index)
  if (entries.length > 0 && shipments.length === 0) throw new Error('No saved shipment is usable.')

  const droppedCount = entries.length - shipments.length
  if (droppedCount > 0) console.warn(`Ignored ${droppedCount} saved shipment(s) that were not valid.`)
  return shipments
}

/** Returns the saved shipments, or the sample ones when nothing usable is saved. */
export function loadShipments(today: string): Shipment[] {
  try {
    const saved = localStorage.getItem(SHIPMENTS_STORAGE_KEY)
    return saved === null ? createSeedShipments(today) : parseShipments(saved)
  } catch (error) {
    console.warn('Could not read the saved shipments. Showing the sample ones.', error)
    return createSeedShipments(today)
  }
}

export function saveShipments(shipments: readonly Shipment[]): void {
  try {
    localStorage.setItem(SHIPMENTS_STORAGE_KEY, JSON.stringify(shipments))
  } catch (error) {
    console.warn('Could not save the shipments. Changes will be lost on reload.', error)
  }
}
