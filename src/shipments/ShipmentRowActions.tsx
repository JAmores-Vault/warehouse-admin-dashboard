import { DeleteOutlined, EditOutlined } from '@ant-design/icons'
import { Button, Flex } from 'antd'
import type { Shipment } from '../data/types'

export interface ShipmentActions {
  onEdit: (shipment: Shipment) => void
  onDelete: (shipment: Shipment) => void
}

interface ShipmentRowActionsProps extends ShipmentActions {
  shipment: Shipment
}

export function ShipmentRowActions({ shipment, onEdit, onDelete }: ShipmentRowActionsProps) {
  return (
    <Flex gap="small">
      <Button
        icon={<EditOutlined />}
        aria-label={`Edit shipment ${shipment.id}`}
        onClick={() => onEdit(shipment)}
      />
      <Button
        danger
        icon={<DeleteOutlined />}
        aria-label={`Delete shipment ${shipment.id}`}
        onClick={() => onDelete(shipment)}
      />
    </Flex>
  )
}
