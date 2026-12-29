import { Card, Table, type TableColumnsType } from 'antd'

const PAGE_SIZE = 10

interface DataTableProps<Row> {
  /** What the table lists. Read out by screen readers. */
  label: string
  columns: TableColumnsType<Row>
  rows: readonly Row[]
  getRowKey: (row: Row) => string
  emptyText?: string
  isPaged?: boolean
}

/** A table in a card. Wide tables scroll sideways inside the card, never the page. */
export function DataTable<Row extends object>({
  label,
  columns,
  rows,
  getRowKey,
  emptyText,
  isPaged = false,
}: DataTableProps<Row>) {
  return (
    <Card styles={{ body: { padding: 0 } }}>
      <Table<Row>
        aria-label={label}
        columns={columns}
        dataSource={rows}
        rowKey={getRowKey}
        locale={{ emptyText }}
        scroll={{ x: 'max-content' }}
        pagination={isPaged && { pageSize: PAGE_SIZE, showSizeChanger: false, hideOnSinglePage: true }}
      />
    </Card>
  )
}
