import { useMemo, type ReactNode } from 'react'
import type { ShipmentDetails } from '../data/types'
import { useSavedList } from '../storage/useSavedList'
import { nextShipmentId } from './shipmentIds'
import { savedShipments } from './shipmentStorage'
import { ShipmentsContext } from './useShipments'

export function ShipmentsProvider({ children }: { children: ReactNode }) {
  const { items: shipments, change } = useSavedList(savedShipments)

  const value = useMemo(
    () => ({
      shipments,
      addShipment: (details: ShipmentDetails) =>
        change((current) => [...current, { ...details, id: nextShipmentId(current.map(({ id }) => id)) }]),
      updateShipment: (id: string, details: ShipmentDetails) =>
        change((current) => current.map((shipment) => (shipment.id === id ? { ...details, id } : shipment))),
      deleteShipment: (id: string) => change((current) => current.filter((shipment) => shipment.id !== id)),
    }),
    [shipments, change],
  )

  return <ShipmentsContext value={value}>{children}</ShipmentsContext>
}
