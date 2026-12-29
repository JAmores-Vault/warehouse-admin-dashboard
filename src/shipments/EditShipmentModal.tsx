import { App, Modal } from 'antd'
import type { Shipment, ShipmentDetails } from '../data/types'
import { ShipmentForm } from './ShipmentForm'
import { useShipments } from './useShipments'

interface EditShipmentModalProps {
  shipment: Shipment
  isOpen: boolean
  onClose: () => void
}

export function EditShipmentModal({ shipment, isOpen, onClose }: EditShipmentModalProps) {
  const { shipments, updateShipment } = useShipments()
  const { message } = App.useApp()
  const { id } = shipment

  const handleSubmit = (details: ShipmentDetails) => {
    onClose()
    if (!shipments.some((current) => current.id === id)) {
      message.error(`Shipment ${id} was deleted in another tab.`)
      return
    }
    if (updateShipment(id, details)) message.success(`Shipment ${id} updated.`)
  }

  return (
    <Modal title={`Edit shipment ${id}`} open={isOpen} onCancel={onClose} footer={null} destroyOnHidden>
      <ShipmentForm
        key={id}
        initialDetails={shipment}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
        onCancel={onClose}
      />
    </Modal>
  )
}
