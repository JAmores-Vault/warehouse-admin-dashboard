import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import type { Shipment } from '../data/types'
import { renderApp } from '../test/renderApp'
import { SHIPMENTS_STORAGE_KEY } from './shipmentStorage'

const ordered: Shipment = {
  id: 'SHP-1001',
  supplierId: 'summit-tools',
  productId: 'box-cutters',
  quantity: 5,
  status: 'Ordered',
  expectedDate: '2026-03-10',
}
const received: Shipment = {
  ...ordered,
  id: 'SHP-1002',
  productId: 'cordless-drills',
  status: 'Received',
  receivedDate: '2026-03-12',
}

const save = (shipments: Shipment[]) => localStorage.setItem(SHIPMENTS_STORAGE_KEY, JSON.stringify(shipments))
const getTable = () => screen.getByRole('table', { name: 'Shipments' })
const getRow = (id: string) => within(getTable()).getByRole('row', { name: new RegExp(id) })
const queryRow = (id: string) => within(getTable()).queryByRole('row', { name: new RegExp(id) })

// jsdom never finishes the closing animation, so the test has to. Ant Design listens for
// the prefixed event because jsdom does not support the standard one.
const waitForDialogToClose = () =>
  waitFor(() => {
    const dialog = screen.queryByRole('dialog')
    if (dialog) fireEvent(dialog, new Event('webkitAnimationEnd'))
    expect(dialog).not.toBeInTheDocument()
  })

beforeEach(() => save([ordered, received]))

test('shows the details of each shipment in plain words', () => {
  renderApp('/shipments')
  const row = getRow('SHP-1002')
  for (const text of ['Summit Tools', 'Cordless drills', '5', 'Received', 'Mar 10, 2026', 'Mar 12, 2026']) {
    expect(within(row).getByText(text)).toBeInTheDocument()
  }
})

test('lists the newest shipment first', () => {
  renderApp('/shipments')
  const ids = within(getTable()).getAllByText(/^SHP-/)
  expect(ids.map(({ textContent }) => textContent)).toEqual(['SHP-1002', 'SHP-1001'])
})

test('sorts by a column when its heading is clicked', async () => {
  const user = userEvent.setup()
  renderApp('/shipments')
  await user.click(within(getTable()).getByRole('columnheader', { name: 'Product' }))
  const products = within(getTable()).getAllByText(/^(Box cutters|Cordless drills)$/)
  expect(products.map(({ textContent }) => textContent)).toEqual(['Box cutters', 'Cordless drills'])
})

test('opens the form for a new shipment', async () => {
  const user = userEvent.setup()
  renderApp('/shipments')
  await user.click(screen.getByRole('button', { name: 'Log shipment' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Log Shipment' })).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Shipments' })).toBeInTheDocument()
})

test('edits a shipment in a pop-up', async () => {
  const user = userEvent.setup()
  renderApp('/shipments')
  await user.click(screen.getByRole('button', { name: 'Edit shipment SHP-1001' }))
  const dialog = await screen.findByRole('dialog', { name: 'Edit shipment SHP-1001' })
  const quantity = within(dialog).getByLabelText('Quantity')
  await user.clear(quantity)
  await user.type(quantity, '77')
  await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))

  expect(await screen.findByText('Shipment SHP-1001 updated.')).toBeInTheDocument()
  expect(within(getRow('SHP-1001')).getByText('77')).toBeInTheDocument()
})

test('discards an edit that is cancelled', async () => {
  const user = userEvent.setup()
  renderApp('/shipments')
  await user.click(screen.getByRole('button', { name: 'Edit shipment SHP-1001' }))
  const dialog = await screen.findByRole('dialog')
  await user.type(within(dialog).getByLabelText('Quantity'), '9')
  await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))

  await waitForDialogToClose()
  expect(within(getRow('SHP-1001')).getByText('5')).toBeInTheDocument()
})

test('asks before deleting a shipment', async () => {
  const user = userEvent.setup()
  renderApp('/shipments')

  await user.click(screen.getByRole('button', { name: 'Delete shipment SHP-1001' }))
  await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Cancel' }))
  expect(queryRow('SHP-1001')).toBeInTheDocument()
  await waitForDialogToClose()

  await user.click(screen.getByRole('button', { name: 'Delete shipment SHP-1001' }))
  await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Delete' }))
  await waitFor(() => expect(queryRow('SHP-1001')).not.toBeInTheDocument())
  expect(queryRow('SHP-1002')).toBeInTheDocument()
  expect(await screen.findByText('Shipment SHP-1001 deleted.')).toBeInTheDocument()
})

test('says so when there are no shipments', () => {
  save([])
  renderApp('/shipments')
  expect(screen.getByText('No shipments to show.')).toBeInTheDocument()
})
