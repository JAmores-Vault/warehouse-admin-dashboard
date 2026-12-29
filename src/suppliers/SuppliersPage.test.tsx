import { screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import type { Shipment } from '../data/types'
import { SHIPMENTS_STORAGE_KEY } from '../shipments/shipmentStorage'
import { renderApp } from '../test/renderApp'

const ordered: Shipment = {
  id: 'SHP-1001',
  supplierId: 'summit-tools',
  productId: 'box-cutters',
  quantity: 5,
  status: 'Ordered',
  expectedDate: '2026-03-10',
}
const shipments: Shipment[] = [
  ordered,
  { ...ordered, id: 'SHP-1002', status: 'In transit' },
  { ...ordered, id: 'SHP-1003', status: 'Received', receivedDate: '2026-03-12' },
]

test('shows contact details and counts only shipments that have not arrived', () => {
  localStorage.setItem(SHIPMENTS_STORAGE_KEY, JSON.stringify(shipments))
  renderApp('/suppliers')
  const table = screen.getByRole('table', { name: 'Suppliers' })

  const summit = within(table).getByRole('row', { name: /Summit Tools/ })
  expect(within(summit).getByText('Priya Raman')).toBeInTheDocument()
  expect(within(summit).getByRole('link', { name: 'accounts@summit-tools.example' })).toHaveAttribute(
    'href',
    'mailto:accounts@summit-tools.example',
  )
  expect(within(summit).getByText('2')).toBeInTheDocument()

  const harbor = within(table).getByRole('row', { name: /Harbor Safety/ })
  expect(within(harbor).getByText('0')).toBeInTheDocument()
})
