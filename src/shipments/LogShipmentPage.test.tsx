import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import type { ShipmentDetails } from '../data/types'
import { renderApp } from '../test/renderApp'
import { SHIPMENTS_STORAGE_KEY } from './shipmentStorage'

const details: ShipmentDetails = {
  supplierId: 'summit-tools',
  productId: 'box-cutters',
  quantity: 5,
  status: 'Ordered',
  expectedDate: '2026-03-10',
}

// Ant Design's selects are hard to drive in jsdom, so a stand-in form sends the details.
// It sends them twice, like two fast clicks. The real form is covered by its own tests.
vi.mock('./ShipmentForm', () => ({
  ShipmentForm: ({ onSubmit }: { onSubmit: (details: ShipmentDetails) => void }) => (
    <button
      onClick={() => {
        onSubmit(details)
        onSubmit(details)
      }}
    >
      Submit twice
    </button>
  ),
}))

test('logs one shipment even when the form is submitted twice', async () => {
  localStorage.setItem(SHIPMENTS_STORAGE_KEY, '[]')
  renderApp('/shipments/new')
  await userEvent.click(screen.getByRole('button', { name: 'Submit twice' }))

  expect(await screen.findByRole('heading', { level: 1, name: 'Shipments' })).toBeInTheDocument()
  expect(await screen.findByText('Shipment logged.')).toBeInTheDocument()
  expect(JSON.parse(localStorage.getItem(SHIPMENTS_STORAGE_KEY) ?? 'null')).toEqual([{ ...details, id: 'SHP-1001' }])
})
