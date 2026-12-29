import dayjs from 'dayjs'
import { useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { toIsoDate } from '../data/dates'
import type { Shipment, ShipmentDetails } from '../data/types'
import { loadShipments, saveShipments } from './shipmentStorage'
import { ShipmentsContext } from './useShipments'

const ID_PREFIX = 'SHP-'
const FIRST_NUMBER = 1001

function nextShipmentId(shipments: readonly Shipment[]): string {
  const numbers = shipments.map(({ id }) => Number(id.slice(ID_PREFIX.length)))
  return `${ID_PREFIX}${Math.max(FIRST_NUMBER - 1, ...numbers) + 1}`
}

export function ShipmentsProvider({ children }: { children: ReactNode }) {
  const [shipments, setShipments] = useState(() => loadShipments(toIsoDate(dayjs())))

  // Saves before the change is painted, so what the visitor sees is always kept.
  useLayoutEffect(() => {
    saveShipments(shipments)
  }, [shipments])

  const value = useMemo(
    () => ({
      shipments,
      addShipment: (details: ShipmentDetails) =>
        setShipments((current) => [...current, { ...details, id: nextShipmentId(current) }]),
      updateShipment: (id: string, details: ShipmentDetails) =>
        setShipments((current) =>
          current.map((shipment) => (shipment.id === id ? { ...details, id } : shipment)),
        ),
      deleteShipment: (id: string) =>
        setShipments((current) => current.filter((shipment) => shipment.id !== id)),
    }),
    [shipments],
  )

  return <ShipmentsContext value={value}>{children}</ShipmentsContext>
}
