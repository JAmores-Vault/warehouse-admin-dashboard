import { Typography, type TableColumnsType } from 'antd'
import { DataTable } from '../components/DataTable'
import { PageTitle } from '../components/PageTitle'
import { SUPPLIERS } from '../data/suppliers'
import type { Supplier } from '../data/types'
import { useShipments } from '../shipments/useShipments'

interface SupplierRow extends Supplier {
  openShipments: number
}

const COLUMNS: TableColumnsType<SupplierRow> = [
  {
    title: 'Supplier',
    dataIndex: 'name',
    rowScope: 'row',
    sorter: (a, b) => a.name.localeCompare(b.name),
  },
  { title: 'Contact', dataIndex: 'contactName' },
  {
    title: 'Email',
    dataIndex: 'email',
    render: (email: string) => <Typography.Link href={`mailto:${email}`}>{email}</Typography.Link>,
  },
  { title: 'Phone', dataIndex: 'phone' },
  {
    title: 'Open shipments',
    dataIndex: 'openShipments',
    align: 'right',
    sorter: (a, b) => a.openShipments - b.openShipments,
  },
]

export function SuppliersPage() {
  const { shipments } = useShipments()
  const open = shipments.filter(({ status }) => status !== 'Received')
  const rows = SUPPLIERS.map((supplier) => ({
    ...supplier,
    openShipments: open.filter(({ supplierId }) => supplierId === supplier.id).length,
  }))
  return (
    <>
      <PageTitle>Suppliers</PageTitle>
      <DataTable label="Suppliers" columns={COLUMNS} rows={rows} getRowKey={({ id }) => id} />
    </>
  )
}
