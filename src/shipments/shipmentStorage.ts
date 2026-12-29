import { isIsoDate } from '../data/dates'
import { findProduct } from '../data/products'
import { createSeedShipments } from '../data/seedShipments'
import { findSupplier } from '../data/suppliers'
import { SHIPMENT_STATUSES, type Shipment } from '../data/types'
import { isShipmentId } from './shipmentIds'

export const SHIPMENTS_STORAGE_KEY = 'warehouse-admin.shipments'
/** Holds the last damaged data exactly as it was found, because saving replaces the original. */
export const SHIPMENTS_BACKUP_KEY = 'warehouse-admin.shipments.backup'

const MIN_QUANTITY = 1

function isShipment(value: unknown): value is Shipment {
  if (typeof value !== 'object' || value === null) return false
  const entry = value as Partial<Record<keyof Shipment, unknown>>
  const hasValidReceivedDate =
    entry.status === 'Received' ? isIsoDate(entry.receivedDate) : entry.receivedDate === undefined
  return (
    isShipmentId(entry.id) &&
    findSupplier(entry.supplierId) !== undefined &&
    findProduct(entry.productId) !== undefined &&
    Number.isInteger(entry.quantity) &&
    Number(entry.quantity) >= MIN_QUANTITY &&
    SHIPMENT_STATUSES.some((status) => status === entry.status) &&
    isIsoDate(entry.expectedDate) &&
    hasValidReceivedDate
  )
}

function backUp(saved: string): void {
  try {
    localStorage.setItem(SHIPMENTS_BACKUP_KEY, saved)
  } catch (error) {
    console.warn('Could not back up the damaged shipments.', error)
  }
}

/** Returns the usable shipments, or null when there are none. Keeps a copy of damaged data. */
export function parseSavedShipments(saved: string): Shipment[] | null {
  try {
    const entries: unknown = JSON.parse(saved)
    if (!Array.isArray(entries)) throw new Error('The saved shipments are not a list.')

    const shipments = entries
      .filter(isShipment)
      .filter(({ id }, index, valid) => valid.findIndex((other) => other.id === id) === index)
    if (entries.length > 0 && shipments.length === 0) throw new Error('No saved shipment is usable.')

    const droppedCount = entries.length - shipments.length
    if (droppedCount > 0) {
      console.warn(`Ignored ${droppedCount} saved shipment(s) that were not valid.`)
      backUp(saved)
    }
    return shipments
  } catch (error) {
    console.warn('The saved shipments are damaged and were not used.', error)
    backUp(saved)
    return null
  }
}

function readSaved(): string | null {
  try {
    return localStorage.getItem(SHIPMENTS_STORAGE_KEY)
  } catch (error) {
    console.warn('Could not read the saved shipments. Showing the sample ones.', error)
    return null
  }
}

/** Returns the saved shipments, or the sample ones when nothing usable is saved. */
export function loadShipments(today: string): Shipment[] {
  const saved = readSaved()
  const shipments = saved === null ? null : parseSavedShipments(saved)
  return shipments ?? createSeedShipments(today)
}

/** Returns whether the shipments were saved. */
export function saveShipments(shipments: readonly Shipment[]): boolean {
  try {
    localStorage.setItem(SHIPMENTS_STORAGE_KEY, JSON.stringify(shipments))
    return true
  } catch (error) {
    console.warn('Could not save the shipments. Changes will be lost on reload.', error)
    return false
  }
}
