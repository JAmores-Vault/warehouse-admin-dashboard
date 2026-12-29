import { createContext, useContext } from 'react'
import type { Shipment, ShipmentDetails } from '../data/types'

export interface ShipmentsContextValue {
  shipments: readonly Shipment[]
  addShipment: (details: ShipmentDetails) => void
  updateShipment: (id: string, details: ShipmentDetails) => void
  deleteShipment: (id: string) => void
}

export const ShipmentsContext = createContext<ShipmentsContextValue | null>(null)

export function useShipments(): ShipmentsContextValue {
  const value = useContext(ShipmentsContext)
  if (!value) throw new Error('useShipments must be used inside ShipmentsProvider')
  return value
}
