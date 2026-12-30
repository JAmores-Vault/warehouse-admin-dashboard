import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import type { ShipmentDetails } from '../data/types'
import { ShipmentForm } from './ShipmentForm'

const ordered: ShipmentDetails = {
  supplierId: 'summit-tools',
  productId: 'box-cutters',
  quantity: 5,
  status: 'Ordered',
  expectedDate: '2026-03-10',
}
const received: ShipmentDetails = { ...ordered, status: 'Received', receivedDate: '2026-03-12' }

function renderForm(initialDetails?: ShipmentDetails) {
  const onSubmit = vi.fn()
  const onCancel = vi.fn()
  render(
    <ShipmentForm initialDetails={initialDetails} submitLabel="Save" onSubmit={onSubmit} onCancel={onCancel} />,
  )
  return { onSubmit, onCancel, user: userEvent.setup() }
}

test('labels every field', () => {
  renderForm(received)
  for (const label of ['Supplier', 'Product', 'Quantity', 'Status', 'Expected date', 'Received date']) {
    expect(screen.getByLabelText(label)).toBeInTheDocument()
  }
})

test('asks for a received date only when the shipment is received', () => {
  renderForm(ordered)
  expect(screen.queryByLabelText('Received date')).not.toBeInTheDocument()
})

test('explains what is missing instead of saving an empty form', async () => {
  const { onSubmit, user } = renderForm()
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(await screen.findByText('Choose a supplier.')).toBeInTheDocument()
  expect(screen.getByText('Choose a product.')).toBeInTheDocument()
  expect(screen.getByText('Enter a whole number of 1 or more.')).toBeInTheDocument()
  expect(screen.getByText('Choose the expected date.')).toBeInTheDocument()
  expect(onSubmit).not.toHaveBeenCalled()
})

test('requires a received date for a received shipment', async () => {
  const { onSubmit, user } = renderForm({ ...ordered, status: 'Received' })
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(await screen.findByText('Choose the received date.')).toBeInTheDocument()
  expect(onSubmit).not.toHaveBeenCalled()
})

test.each(['0', '-3', '2.5'])('rejects a quantity of %s', async (quantity) => {
  const { onSubmit, user } = renderForm(ordered)
  const field = screen.getByLabelText('Quantity')
  await user.clear(field)
  await user.type(field, quantity)
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(await screen.findByText('Enter a whole number of 1 or more.')).toBeInTheDocument()
  expect(onSubmit).not.toHaveBeenCalled()
})

test('hands over the changed details when saved', async () => {
  const { onSubmit, user } = renderForm(received)
  const field = screen.getByLabelText('Quantity')
  await user.clear(field)
  await user.type(field, '42')
  await user.click(screen.getByRole('button', { name: 'Save' }))
  await waitFor(() => expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ ...received, quantity: 42 }))
})

test('moves to the first field that needs attention', async () => {
  const { user } = renderForm()
  await user.click(screen.getByRole('button', { name: 'Save' }))
  await waitFor(() => expect(screen.getByLabelText('Supplier')).toHaveFocus())
})

test.each(['Expected date', 'Received date'])('keeps a typed date without saving when Enter is pressed in %s', async (label) => {
  const { onSubmit, user } = renderForm(received)
  const field = screen.getByLabelText(label)
  await user.clear(field)
  await user.type(field, '2026-03-05{Enter}')
  expect(field).toHaveValue('2026-03-05')
  expect(onSubmit).not.toHaveBeenCalled()

  await user.click(screen.getByRole('button', { name: 'Save' }))
  const changed = label === 'Expected date' ? { expectedDate: '2026-03-05' } : { receivedDate: '2026-03-05' }
  await waitFor(() => expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ ...received, ...changed }))
})

test.each([
  ['Expected date', '1/15/2027', /^Type the date like 2027-01-15\.$/],
  ['Received date', 'garbage', /^Type the date like 2027-01-15, no later than /],
  ['Received date', '2999-01-01', /^Type the date like 2027-01-15, no later than /],
])('does not save the old value when %s cannot be used as typed: %s', async (label, text, message) => {
  const { onSubmit, user } = renderForm(received)
  const field = screen.getByLabelText(label)
  await user.clear(field)
  await user.type(field, text)
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(await screen.findByText(message)).toBeInTheDocument()
  expect(onSubmit).not.toHaveBeenCalled()
})

test('can be cancelled without saving', async () => {
  const { onSubmit, onCancel, user } = renderForm(ordered)
  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(onCancel).toHaveBeenCalledOnce()
  expect(onSubmit).not.toHaveBeenCalled()
})
