import { screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import { findProduct, PRODUCTS } from '../data/products'
import type { Shipment } from '../data/types'
import { SHIPMENTS_STORAGE_KEY } from '../shipments/shipmentStorage'
import { renderApp } from '../test/renderApp'

const incoming: Shipment = {
  id: 'SHP-1001',
  supplierId: 'northwind-packaging',
  productId: 'packing-tape',
  quantity: 33,
  status: 'In transit',
  expectedDate: '2026-03-10',
}
const received: Shipment = { ...incoming, id: 'SHP-1002', quantity: 500, status: 'Received', receivedDate: '2026-03-12' }
const startingStock = findProduct('packing-tape')?.startingStock ?? 0

function renderInventory(shipments: Shipment[]) {
  localStorage.setItem(SHIPMENTS_STORAGE_KEY, JSON.stringify(shipments))
  renderApp('/inventory')
  const table = screen.getByRole('table', { name: 'Inventory' })
  return { table, tape: within(table).getByRole('row', { name: /Packing tape/ }) }
}

test('lists every product', () => {
  const { table } = renderInventory([])
  for (const { name } of PRODUCTS) expect(within(table).getByText(name)).toBeInTheDocument()
})

test('shows a shipment on its way as incoming and warns about low stock', () => {
  const { tape } = renderInventory([incoming])
  expect(within(tape).getByText(String(startingStock))).toBeInTheDocument()
  expect(within(tape).getByText('33')).toBeInTheDocument()
  expect(within(tape).getByText('Low stock')).toBeInTheDocument()
})

test('adds a received shipment to stock on hand', () => {
  const { tape } = renderInventory([received])
  expect(within(tape).getByText(String(startingStock + 500))).toBeInTheDocument()
  expect(within(tape).getByText('In stock')).toBeInTheDocument()
})
