import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import type { MeetingDetails } from '../data/types'
import { renderApp } from '../test/renderApp'
import { MEETINGS_STORAGE_KEY } from './meetingStorage'

const details: MeetingDetails = { title: 'Dock tour', date: '2026-03-10', startTime: '09:00', endTime: '09:30' }

// The real form merges two submits that arrive together, which would hide a missing guard.
// This stand-in sends the details twice, like a second click that lands just after the first.
vi.mock('./MeetingForm', () => ({
  MeetingForm: ({ onSubmit }: { onSubmit: (details: MeetingDetails) => void }) => (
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

const readSaved = () => JSON.parse(localStorage.getItem(MEETINGS_STORAGE_KEY) ?? 'null')

test('schedules one meeting each time the pop-up is opened, even when the form is submitted twice', async () => {
  localStorage.setItem(MEETINGS_STORAGE_KEY, '[]')
  const user = userEvent.setup()
  renderApp('/calendar')

  await user.click(screen.getByRole('button', { name: 'Schedule meeting' }))
  await user.click(await screen.findByRole('button', { name: 'Submit twice' }))
  expect(await screen.findByText('Meeting scheduled.')).toBeInTheDocument()
  expect(readSaved()).toEqual([{ ...details, id: expect.any(String) }])

  await user.click(screen.getByRole('button', { name: 'Schedule meeting' }))
  await user.click(await screen.findByRole('button', { name: 'Submit twice' }))
  expect(readSaved()).toHaveLength(2)
})
