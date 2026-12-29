import { App, Card } from 'antd'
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

  const handleSubmit = (details: ShipmentDetails) => {
    addShipment(details)
    message.success('Shipment logged.')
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
