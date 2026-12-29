import { App, Card } from 'antd'
import { useRef } from 'react'
import { useNavigate } from 'react-router'
import { PageTitle } from '../components/PageTitle'
import type { ShipmentDetails } from '../data/types'
import { ShipmentForm } from './ShipmentForm'
import { useShipments } from './useShipments'

const FORM_MAX_WIDTH = 640

export function LogShipmentPage() {
  const { addShipment } = useShipments()
  const { message } = App.useApp()
  const navigate = useNavigate()
  // A ref changes at once, so it also stops a second click that lands before the page changes.
  const hasSubmitted = useRef(false)

  const handleSubmit = (details: ShipmentDetails) => {
    if (hasSubmitted.current) return
    hasSubmitted.current = true
    if (addShipment(details)) message.success('Shipment logged.')
    navigate('/shipments')
  }

  return (
    <>
      <PageTitle>Log Shipment</PageTitle>
      <Card style={{ maxWidth: FORM_MAX_WIDTH }}>
        <ShipmentForm
          submitLabel="Log shipment"
          onSubmit={handleSubmit}
          onCancel={() => navigate('/shipments')}
        />
      </Card>
    </>
  )
}
