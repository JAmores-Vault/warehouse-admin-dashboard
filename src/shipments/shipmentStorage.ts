import { isIsoDate } from '../data/dates'
import { findProduct } from '../data/products'
import { createSeedShipments } from '../data/seedShipments'
import { findSupplier } from '../data/suppliers'
import { SHIPMENT_STATUSES, type Shipment } from '../data/types'
import { createSavedList } from '../storage/savedList'
import { isShipmentId } from './shipmentIds'

export const SHIPMENTS_STORAGE_KEY = 'warehouse-admin.shipments'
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

export const savedShipments = createSavedList<Shipment>({
  storageKey: SHIPMENTS_STORAGE_KEY,
  backupKey: SHIPMENTS_BACKUP_KEY,
  itemName: 'shipment',
  isItem: isShipment,
  createSeed: createSeedShipments,
})

export const { load: loadShipments, save: saveShipments } = savedShipments
