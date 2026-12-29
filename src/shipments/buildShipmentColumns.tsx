import { Tag, type TableColumnsType } from 'antd'
import { formatDate } from '../data/dates'
import { findProduct } from '../data/products'
import { findSupplier } from '../data/suppliers'
import type { Shipment, ShipmentStatus } from '../data/types'
import { ShipmentRowActions, type ShipmentActions } from './ShipmentRowActions'

const STATUS_COLORS: Record<ShipmentStatus, string> = {
  Ordered: 'default',
  'In transit': 'processing',
  Received: 'success',
}

const getSupplierName = ({ supplierId }: Shipment) => findSupplier(supplierId)?.name ?? supplierId
const getProductName = ({ productId }: Shipment) => findProduct(productId)?.name ?? productId

export function buildShipmentColumns({ onEdit, onDelete }: ShipmentActions): TableColumnsType<Shipment> {
  return [
    {
      title: 'Shipment',
      dataIndex: 'id',
      rowScope: 'row',
      // Stays in view while the table scrolls, so it is clear which shipment the buttons act on.
      fixed: 'start',
      // Newest first, so a shipment that was just logged is at the top.
      defaultSortOrder: 'descend',
      sorter: (a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }),
    },
    {
      title: 'Supplier',
      key: 'supplier',
      render: (_, shipment) => getSupplierName(shipment),
      sorter: (a, b) => getSupplierName(a).localeCompare(getSupplierName(b)),
    },
    {
      title: 'Product',
      key: 'product',
      render: (_, shipment) => getProductName(shipment),
      sorter: (a, b) => getProductName(a).localeCompare(getProductName(b)),
    },
    { title: 'Quantity', dataIndex: 'quantity', align: 'right', sorter: (a, b) => a.quantity - b.quantity },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (status: ShipmentStatus) => <Tag color={STATUS_COLORS[status]}>{status}</Tag>,
    },
    {
      title: 'Expected',
      dataIndex: 'expectedDate',
      render: formatDate,
      sorter: (a, b) => a.expectedDate.localeCompare(b.expectedDate),
    },
    {
      title: 'Received',
      dataIndex: 'receivedDate',
      render: (date?: string) => (date ? formatDate(date) : '—'),
      sorter: (a, b) => (a.receivedDate ?? '').localeCompare(b.receivedDate ?? ''),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, shipment) => <ShipmentRowActions shipment={shipment} onEdit={onEdit} onDelete={onDelete} />,
    },
  ]
}
