import { createContext, useContext } from 'react'
import type { Shipment, ShipmentDetails } from '../data/types'

/** Each change returns whether it was saved. The visitor is warned when it was not. */
export interface ShipmentsContextValue {
  shipments: readonly Shipment[]
  addShipment: (details: ShipmentDetails) => boolean
  updateShipment: (id: string, details: ShipmentDetails) => boolean
  deleteShipment: (id: string) => boolean
}

export const ShipmentsContext = createContext<ShipmentsContextValue | null>(null)

export function useShipments(): ShipmentsContextValue {
  const value = useContext(ShipmentsContext)
  if (!value) throw new Error('useShipments must be used inside ShipmentsProvider')
  return value
}
