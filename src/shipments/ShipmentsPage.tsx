import { PlusOutlined } from '@ant-design/icons'
import { App, Button, Flex, Modal } from 'antd'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { DataTable } from '../components/DataTable'
import { PageTitle } from '../components/PageTitle'
import type { Shipment, ShipmentDetails } from '../data/types'
import { buildShipmentColumns } from './buildShipmentColumns'
import { ShipmentForm } from './ShipmentForm'
import { useShipments } from './useShipments'

export function ShipmentsPage() {
  const { shipments, updateShipment, deleteShipment } = useShipments()
  const { message, modal } = App.useApp()
  const navigate = useNavigate()
  // The shipment stays set while the pop-up closes, so its content does not vanish early.
  const [edited, setEdited] = useState<Shipment | null>(null)
  const [isEditing, setIsEditing] = useState(false)

  const handleEdit = (shipment: Shipment) => {
    setEdited(shipment)
    setIsEditing(true)
  }

  const handleSave = (id: string, details: ShipmentDetails) => {
    updateShipment(id, details)
    setIsEditing(false)
    message.success(`Shipment ${id} updated.`)
  }

  const handleDelete = ({ id }: Shipment) => {
    modal.confirm({
      title: `Delete shipment ${id}?`,
      content: 'Inventory will be updated to match. This cannot be undone.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: () => {
        deleteShipment(id)
        message.success(`Shipment ${id} deleted.`)
      },
    })
  }

  return (
    <>
      <Flex justify="space-between" align="start" gap="small" wrap>
        <PageTitle>Shipments</PageTitle>
        <Button type="primary" icon={<PlusOutlined aria-hidden />} onClick={() => navigate('/shipments/new')}>
          Log shipment
        </Button>
      </Flex>
      <DataTable
        label="Shipments"
        columns={buildShipmentColumns({ onEdit: handleEdit, onDelete: handleDelete })}
        rows={shipments}
        getRowKey={({ id }) => id}
        emptyText="No shipments to show."
        isPaged
      />
      {edited && (
        <Modal
          title={`Edit shipment ${edited.id}`}
          open={isEditing}
          onCancel={() => setIsEditing(false)}
          footer={null}
          destroyOnHidden
        >
          <ShipmentForm
            initialDetails={edited}
            submitLabel="Save changes"
            onSubmit={(details) => handleSave(edited.id, details)}
            onCancel={() => setIsEditing(false)}
          />
        </Modal>
      )}
    </>
  )
}
