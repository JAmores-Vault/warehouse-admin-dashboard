import { App } from 'antd'
import dayjs from 'dayjs'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { toIsoDate } from '../data/dates'
import type { Shipment, ShipmentDetails } from '../data/types'
import { nextShipmentId } from './shipmentIds'
import { loadShipments, parseSavedShipments, saveShipments, SHIPMENTS_STORAGE_KEY } from './shipmentStorage'
import { ShipmentsContext } from './useShipments'

const NOT_SAVED_WARNING = {
  // A fixed key replaces the previous warning instead of stacking up.
  key: 'shipments-not-saved',
  content: "Changes can't be saved in this browser. They will be lost when you reload.",
}

function useOtherTabChanges(onChange: (shipments: Shipment[]) => void): void {
  useEffect(() => {
    // The browser sends this event only for changes made in other tabs.
    const handleStorage = ({ key, newValue }: StorageEvent) => {
      if (key !== SHIPMENTS_STORAGE_KEY || newValue === null) return
      const shipments = parseSavedShipments(newValue)
      if (shipments) onChange(shipments)
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [onChange])
}

export function ShipmentsProvider({ children }: { children: ReactNode }) {
  const [shipments, setShipments] = useState<readonly Shipment[]>(() => loadShipments(toIsoDate(dayjs())))
  // The newest list, so changes made before the next render build on each other.
  const latest = useRef(shipments)
  const { message } = App.useApp()

  const show = useCallback((next: readonly Shipment[]) => {
    latest.current = next
    setShipments(next)
  }, [])

  const save = useCallback(
    (next: readonly Shipment[]) => {
      const isSaved = saveShipments(next)
      if (!isSaved) message.warning(NOT_SAVED_WARNING)
      return isSaved
    },
    [message],
  )

  // Keeps the sample shipments from the first visit, so their dates stay put.
  useEffect(() => {
    save(latest.current)
  }, [save])

  useOtherTabChanges(show)

  const value = useMemo(() => {
    const change = (next: readonly Shipment[]) => {
      show(next)
      return save(next)
    }
    return {
      shipments,
      addShipment: (details: ShipmentDetails) =>
        change([...latest.current, { ...details, id: nextShipmentId(latest.current.map(({ id }) => id)) }]),
      updateShipment: (id: string, details: ShipmentDetails) =>
        change(latest.current.map((shipment) => (shipment.id === id ? { ...details, id } : shipment))),
      deleteShipment: (id: string) => change(latest.current.filter((shipment) => shipment.id !== id)),
    }
  }, [shipments, show, save])

  return <ShipmentsContext value={value}>{children}</ShipmentsContext>
}
