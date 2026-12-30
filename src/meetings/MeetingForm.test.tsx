import { render, screen, waitFor } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import type { MeetingDetails } from '../data/types'
import { MeetingForm } from './MeetingForm'

const DAY = '2026-03-10'
const meeting: MeetingDetails = {
  title: 'Price review',
  date: DAY,
  startTime: '09:00',
  endTime: '09:30',
  supplierId: 'summit-tools',
  notes: 'Bring the contract.',
}

function renderForm(initialDetails: MeetingDetails | { date: string }) {
  const onSubmit = vi.fn()
  const onCancel = vi.fn()
  render(<MeetingForm initialDetails={initialDetails} submitLabel="Save" onSubmit={onSubmit} onCancel={onCancel} />)
  return { onSubmit, onCancel, user: userEvent.setup() }
}

const save = (user: UserEvent) => user.click(screen.getByRole('button', { name: 'Save' }))

async function retype(user: UserEvent, label: string, text: string) {
  const field = screen.getByLabelText(label)
  await user.clear(field)
  await user.type(field, text)
  return field
}

test('labels every field and fills in the given date', () => {
  renderForm({ date: DAY })
  for (const label of ['Title', 'Start time', 'End time', 'Supplier (optional)', 'Notes (optional)']) {
    expect(screen.getByLabelText(label)).toBeInTheDocument()
  }
  expect(screen.getByLabelText('Date')).toHaveValue(DAY)
})

test('explains what is missing, and moves to the first field that needs attention', async () => {
  const { onSubmit, user } = renderForm({ date: DAY })
  await save(user)
  expect(await screen.findByText('Enter a title.')).toBeInTheDocument()
  expect(screen.getByText('Choose a start time.')).toBeInTheDocument()
  expect(screen.getByText('Choose an end time.')).toBeInTheDocument()
  await waitFor(() => expect(screen.getByLabelText('Title')).toHaveFocus())
  expect(onSubmit).not.toHaveBeenCalled()
})

test.each([
  ['only spaces', '   ', 'Enter a title.'],
  ['81 characters', 'x'.repeat(81), 'Use 80 characters or fewer.'],
])('rejects a title of %s', async (_, title, message) => {
  const { onSubmit, user } = renderForm(meeting)
  await retype(user, 'Title', title)
  await save(user)
  expect(await screen.findByText(message)).toBeInTheDocument()
  expect(onSubmit).not.toHaveBeenCalled()
})

test.each([
  ['80 letters', 'x'.repeat(80)],
  ['79 letters and an emoji', `${'x'.repeat(79)}📦`],
])('accepts a title of %s', async (_, title) => {
  const { onSubmit, user } = renderForm(meeting)
  await retype(user, 'Title', title)
  await save(user)
  await waitFor(() => expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ ...meeting, title }))
})

test.each(['09:00', '08:45'])('rejects an end time of %s for a meeting that starts at 09:00', async (endTime) => {
  const { onSubmit, user } = renderForm({ ...meeting, endTime })
  await save(user)
  expect(await screen.findByText('Choose an end time after the start time.')).toBeInTheDocument()
  expect(onSubmit).not.toHaveBeenCalled()
})

test.each([
  ['Date', '2026-03-12', { date: '2026-03-12' }],
  ['Start time', '08:15', { startTime: '08:15' }],
  ['End time', '10:45', { endTime: '10:45' }],
])('keeps a typed %s without saving when Enter is pressed', async (label, text, changed) => {
  const { onSubmit, user } = renderForm(meeting)
  const field = await retype(user, label, `${text}{Enter}`)
  expect(field).toHaveValue(text)
  expect(onSubmit).not.toHaveBeenCalled()

  await save(user)
  await waitFor(() => expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ ...meeting, ...changed }))
})

test('keeps a typed time when the visitor moves on with Tab', async () => {
  const { onSubmit, user } = renderForm(meeting)
  await retype(user, 'End time', '11:00')
  await user.tab()
  await save(user)
  await waitFor(() => expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ ...meeting, endTime: '11:00' }))
})

test('rejects a typed time that is off the quarter hour', async () => {
  const { onSubmit, user } = renderForm(meeting)
  await retype(user, 'End time', '10:07{Enter}')
  await save(user)
  expect(await screen.findByText('Use a quarter hour, such as 09:15.')).toBeInTheDocument()
  expect(onSubmit).not.toHaveBeenCalled()
})

test.each([
  ['End time', '9:15', 'Type the time like 09:15.'],
  ['Start time', '0930', 'Type the time like 09:15.'],
  ['End time', 'garbage', 'Type the time like 09:15.'],
  ['Date', '1/15/2027', 'Type the date like 2027-01-15.'],
])('does not save the old value when %s cannot be read as typed: %s', async (label, text, message) => {
  const { onSubmit, user } = renderForm(meeting)
  const field = await retype(user, label, text)
  await save(user)
  expect(await screen.findByText(message)).toBeInTheDocument()
  expect(field).toHaveValue(text)
  expect(onSubmit).not.toHaveBeenCalled()
})

test('asks once, about the format, when a first time cannot be read', async () => {
  const { user } = renderForm({ date: DAY })
  await user.type(screen.getByLabelText('Start time'), '9:15')
  await save(user)
  expect(await screen.findByText('Type the time like 09:15.')).toBeInTheDocument()
  expect(screen.queryByText('Choose a start time.')).not.toBeInTheDocument()
})

test('takes the message away and saves once the time is corrected, even back to what it was', async () => {
  const { onSubmit, user } = renderForm(meeting)
  await retype(user, 'End time', 'garbage')
  await user.tab()
  expect(await screen.findByText('Type the time like 09:15.')).toBeInTheDocument()

  await retype(user, 'End time', '09:30')
  await user.tab()
  await waitFor(() => expect(screen.getByLabelText('End time')).not.toHaveAccessibleDescription(/Type the time/))
  await save(user)
  await waitFor(() => expect(onSubmit).toHaveBeenCalledExactlyOnceWith(meeting))
})

test('accepts a day picked from the list after typing one that cannot be read', async () => {
  const { onSubmit, user } = renderForm(meeting)
  await retype(user, 'Date', 'garbage')
  await user.click(screen.getByTitle('2026-03-12'))
  await save(user)
  await waitFor(() => expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ ...meeting, date: '2026-03-12' }))
})

test('can remove the supplier', async () => {
  const { onSubmit, user } = renderForm(meeting)
  await user.click(screen.getByLabelText('Supplier (optional)'))
  await user.click(screen.getByTitle('No supplier'))
  await save(user)
  const { supplierId: _, ...withoutSupplier } = meeting
  await waitFor(() => expect(onSubmit).toHaveBeenCalledExactlyOnceWith(withoutSupplier))
})

test('can be cancelled without saving', async () => {
  const { onSubmit, onCancel, user } = renderForm(meeting)
  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(onCancel).toHaveBeenCalledOnce()
  expect(onSubmit).not.toHaveBeenCalled()
})
