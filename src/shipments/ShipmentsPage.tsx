import { PlusOutlined } from '@ant-design/icons'
import { Button, Flex } from 'antd'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { DataTable } from '../components/DataTable'
import { FilterSelect } from '../components/FilterSelect'
import { PageTitle } from '../components/PageTitle'
import { useConfirmDelete } from '../components/useConfirmDelete'
import { SHIPMENT_STATUSES, type Shipment, type ShipmentStatus } from '../data/types'
import { buildShipmentColumns } from './buildShipmentColumns'
import { EditShipmentModal } from './EditShipmentModal'
import { useShipments } from './useShipments'

export function ShipmentsPage() {
  const { shipments, deleteShipment } = useShipments()
  const navigate = useNavigate()
  const logButton = useRef<HTMLButtonElement>(null)
  const confirmDelete = useConfirmDelete(() => logButton.current?.focus())
  const [status, setStatus] = useState<ShipmentStatus | null>(null)
  // The shipment stays set while the pop-up closes, so its content does not vanish early.
  const [edited, setEdited] = useState<Shipment | null>(null)
  const [isEditing, setIsEditing] = useState(false)

  const handleEdit = (shipment: Shipment) => {
    setEdited(shipment)
    setIsEditing(true)
  }

  const handleDelete = ({ id }: Shipment) =>
    confirmDelete({
      title: `Delete shipment ${id}?`,
      content: 'Inventory will be updated to match. This cannot be undone.',
      onDelete: () => deleteShipment(id),
      successText: `Shipment ${id} deleted.`,
    })

  return (
    <>
      <Flex justify="space-between" align="start" gap="small" wrap>
        <PageTitle>Shipments</PageTitle>
        <Button
          ref={logButton}
          type="primary"
          icon={<PlusOutlined aria-hidden />}
          onClick={() => navigate('/shipments/new')}
        >
          Log shipment
        </Button>
      </Flex>
      <FilterSelect
        label="Filter by status"
        allLabel="All statuses"
        options={SHIPMENT_STATUSES}
        value={status}
        onChange={setStatus}
      />
      <DataTable
        label="Shipments"
        columns={buildShipmentColumns({ onEdit: handleEdit, onDelete: handleDelete })}
        rows={shipments.filter((shipment) => status === null || shipment.status === status)}
        getRowKey={({ id }) => id}
        emptyText="No shipments to show."
        isPaged
      />
      {edited && <EditShipmentModal shipment={edited} isOpen={isEditing} onClose={() => setIsEditing(false)} />}
    </>
  )
}
