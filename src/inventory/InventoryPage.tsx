import { Tag, type TableColumnsType } from 'antd'
import { useState } from 'react'
import { DataTable } from '../components/DataTable'
import { FilterSelect } from '../components/FilterSelect'
import { PageTitle } from '../components/PageTitle'
import { PRODUCTS } from '../data/products'
import { useShipments } from '../shipments/useShipments'
import { calculateStockLevels, type StockLevel } from './stockLevels'

const CATEGORIES = [...new Set(PRODUCTS.map(({ category }) => category))]

const COLUMNS: TableColumnsType<StockLevel> = [
  {
    title: 'Product',
    dataIndex: ['product', 'name'],
    rowScope: 'row',
    sorter: (a, b) => a.product.name.localeCompare(b.product.name),
  },
  { title: 'Category', dataIndex: ['product', 'category'] },
  { title: 'On hand', dataIndex: 'onHand', align: 'right', sorter: (a, b) => a.onHand - b.onHand },
  { title: 'Incoming', dataIndex: 'incoming', align: 'right', sorter: (a, b) => a.incoming - b.incoming },
  { title: 'Reorder level', dataIndex: ['product', 'reorderLevel'], align: 'right' },
  {
    title: 'Stock level',
    dataIndex: 'isLow',
    render: (isLow: boolean) => (isLow ? <Tag color="warning">Low stock</Tag> : <Tag color="success">In stock</Tag>),
    sorter: (a, b) => Number(b.isLow) - Number(a.isLow),
  },
]

export function InventoryPage() {
  const { shipments } = useShipments()
  const [category, setCategory] = useState<string | null>(null)
  const products = PRODUCTS.filter((product) => category === null || product.category === category)
  return (
    <>
      <PageTitle>Inventory</PageTitle>
      <FilterSelect
        label="Filter by category"
        allLabel="All categories"
        options={CATEGORIES}
        value={category}
        onChange={setCategory}
      />
      <DataTable
        label="Inventory"
        columns={COLUMNS}
        rows={calculateStockLevels(products, shipments)}
        getRowKey={({ product }) => product.id}
      />
    </>
  )
}
