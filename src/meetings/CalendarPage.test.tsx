import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import type { Meeting } from '../data/types'
import { mockDevice, TABLET_WIDTH } from '../test/matchMedia'
import { renderApp } from '../test/renderApp'
import { MEETINGS_STORAGE_KEY } from './meetingStorage'

const review: Meeting = {
  id: 'review',
  title: 'Price review',
  date: '2026-03-10',
  startTime: '09:00',
  endTime: '09:30',
  supplierId: 'summit-tools',
  notes: 'Bring the contract.',
}
const planning: Meeting = { id: 'planning', title: 'Planning', date: '2026-03-10', startTime: '08:00', endTime: '08:45' }
const april: Meeting = { ...planning, id: 'april', title: 'April kickoff', date: '2026-04-02' }

const EDIT_REVIEW = 'Edit Price review, Mar 10, 2026 at 09:00'
const DELETE_REVIEW = 'Delete Price review, Mar 10, 2026 at 09:00'

const save = (meetings: Meeting[]) => localStorage.setItem(MEETINGS_STORAGE_KEY, JSON.stringify(meetings))
const readSaved = (): Meeting[] => JSON.parse(localStorage.getItem(MEETINGS_STORAGE_KEY) ?? 'null')
const getScheduleButton = () => screen.getByRole('button', { name: 'Schedule meeting' })
const getList = (month: string) => screen.getByRole('region', { name: `Meetings in ${month}` })
const getTitles = (month: string) =>
  within(getList(month))
    .queryAllByRole('heading', { level: 3 })
    .map(({ textContent }) => textContent)
// Ant Design gives each day its date as a title.
const getDay = (date: string) => screen.getByTitle(date)

const clickButton = (user: UserEvent, name: string) => user.click(screen.getByRole('button', { name }))

async function openForm(user: UserEvent, button: string, title: string) {
  await clickButton(user, button)
  return within(await screen.findByRole('dialog', { name: title }))
}

async function fillIn(user: UserEvent, dialog: ReturnType<typeof within>, title: string) {
  await user.type(dialog.getByLabelText('Title'), title)
  await user.type(dialog.getByLabelText('Start time'), '13:00{Enter}')
  await user.type(dialog.getByLabelText('End time'), '13:30{Enter}')
}

const deleteInOtherTab = (remaining: Meeting[]) =>
  act(() => {
    const newValue = JSON.stringify(remaining)
    window.dispatchEvent(new StorageEvent('storage', { key: MEETINGS_STORAGE_KEY, newValue }))
  })

const blockSaving = () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('blocked')
  })
}

// jsdom never finishes the closing animation, so the test has to. Ant Design listens for
// the prefixed event because jsdom does not support the standard one.
const waitForDialogToClose = () =>
  waitFor(() => {
    const dialog = screen.queryByRole('dialog')
    if (dialog) fireEvent(dialog, new Event('webkitAnimationEnd'))
    expect(dialog).not.toBeInTheDocument()
  })

beforeEach(() => {
  // Only the date is fixed. Timers still run, because Ant Design needs them.
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 2, 5) })
  save([review, april, planning])
})

afterEach(() => {
  vi.useRealTimers()
})

describe('the calendar', () => {
  test("shows each meeting's time and title on its day", () => {
    renderApp('/calendar')
    const items = within(getDay('2026-03-10')).getAllByRole('listitem')
    expect(items.map(({ textContent }) => textContent)).toEqual(['08:00 Planning', '09:00 Price review'])
    expect(within(getDay('2026-03-11')).queryByRole('listitem')).not.toBeInTheDocument()
  })

  test('counts the meetings that do not fit on a day', () => {
    save(['08:00', '09:00', '10:00', '11:00'].map((startTime) => ({ ...planning, id: startTime, startTime, endTime: '12:00' })))
    renderApp('/calendar')
    const items = within(getDay('2026-03-10')).getAllByRole('listitem')
    expect(items.map(({ textContent }) => textContent)).toEqual(['08:00 Planning', '09:00 Planning', '2 more'])
  })

  test('shows only a count on a tablet', () => {
    mockDevice({ width: TABLET_WIDTH })
    renderApp('/calendar')
    expect(within(getDay('2026-03-10')).getByRole('listitem')).toHaveTextContent(/^2 meetings$/)
    expect(within(getDay('2026-04-02')).getByRole('listitem')).toHaveTextContent(/^1 meeting$/)
  })
})

test('names the calendar after the month it shows', async () => {
  const user = userEvent.setup()
  renderApp('/calendar')
  expect(within(screen.getByRole('region', { name: 'Calendar, March 2026' })).getByRole('table')).toBeInTheDocument()
  await clickButton(user, 'Next month')
  expect(screen.getByRole('region', { name: 'Calendar, April 2026' })).toBeInTheDocument()
})

describe('the list', () => {
  test('shows the details of the meetings in this month, sorted by date and time', () => {
    renderApp('/calendar')
    expect(getTitles('March 2026')).toEqual(['Planning', 'Price review'])
    const [, item] = within(getList('March 2026')).getAllByRole('listitem')
    for (const text of ['Mar 10, 2026', '09:00 to 09:30', 'Summit Tools', 'Bring the contract.']) {
      expect(within(item).getByText(text)).toBeInTheDocument()
    }
  })

  test('follows the month shown in the calendar, with a message for an empty one', async () => {
    const user = userEvent.setup()
    renderApp('/calendar')
    await clickButton(user, 'Next month')
    expect(getTitles('April 2026')).toEqual(['April kickoff'])
    await clickButton(user, 'Next month')
    expect(within(getList('May 2026')).getByText('No meetings in May 2026.')).toBeInTheDocument()
    await clickButton(user, 'Previous month')
    expect(getTitles('April 2026')).toEqual(['April kickoff'])
    await clickButton(user, 'Today')
    expect(getTitles('March 2026')).toEqual(['Planning', 'Price review'])
  })

  test('follows a click on a day of the next month', async () => {
    const user = userEvent.setup()
    renderApp('/calendar')
    await user.click(getDay('2026-04-02'))
    expect(getTitles('April 2026')).toEqual(['April kickoff'])
  })
})

describe('scheduling', () => {
  test('starts on today, or on the day that was clicked', async () => {
    const user = userEvent.setup()
    renderApp('/calendar')
    const today = await openForm(user, 'Schedule meeting', 'Schedule meeting')
    expect(today.getByLabelText('Date')).toHaveValue('2026-03-05')
    await user.click(today.getByRole('button', { name: 'Cancel' }))
    await waitForDialogToClose()

    await user.click(getDay('2026-03-18'))
    const clicked = await openForm(user, 'Schedule meeting', 'Schedule meeting')
    expect(clicked.getByLabelText('Date')).toHaveValue('2026-03-18')
  })

  test('adds the meeting to the calendar, the list, and storage', async () => {
    const user = userEvent.setup()
    renderApp('/calendar')
    await user.click(getDay('2026-03-18'))
    await fillIn(user, await openForm(user, 'Schedule meeting', 'Schedule meeting'), 'Dock tour')
    // Both clicks land before the pop-up has closed.
    const submit = screen.getByRole('button', { name: 'Save meeting' })
    fireEvent.click(submit)
    fireEvent.click(submit)

    expect(await screen.findByText('Meeting scheduled.')).toBeInTheDocument()
    expect(getTitles('March 2026')).toEqual(['Planning', 'Price review', 'Dock tour'])
    expect(within(getDay('2026-03-18')).getByText('13:00 Dock tour')).toBeInTheDocument()
    expect(readSaved().filter(({ title }) => title === 'Dock tour')).toEqual([
      { id: expect.any(String), title: 'Dock tour', date: '2026-03-18', startTime: '13:00', endTime: '13:30' },
    ])
  })

  test('can schedule a second meeting straight after the first, from an empty form', async () => {
    const user = userEvent.setup()
    renderApp('/calendar')
    for (const title of ['First', 'Second']) {
      const dialog = await openForm(user, 'Schedule meeting', 'Schedule meeting')
      expect(dialog.getByLabelText('Title')).toHaveValue('')
      await fillIn(user, dialog, title)
      await user.click(dialog.getByRole('button', { name: 'Save meeting' }))
      await waitFor(() => expect(getTitles('March 2026')).toContain(title))
    }
  })

  test('shows the month of the new meeting', async () => {
    const user = userEvent.setup()
    renderApp('/calendar')
    const dialog = await openForm(user, 'Schedule meeting', 'Schedule meeting')
    await user.clear(dialog.getByLabelText('Date'))
    await user.type(dialog.getByLabelText('Date'), '2026-05-20{Enter}')
    await fillIn(user, dialog, 'Dock tour')
    await user.click(dialog.getByRole('button', { name: 'Save meeting' }))
    await waitFor(() => expect(getTitles('May 2026')).toEqual(['Dock tour']))
  })

  test('does not claim success when saving fails', async () => {
    const user = userEvent.setup()
    renderApp('/calendar')
    const dialog = await openForm(user, 'Schedule meeting', 'Schedule meeting')
    await fillIn(user, dialog, 'Dock tour')
    blockSaving()
    await user.click(dialog.getByRole('button', { name: 'Save meeting' }))
    expect(await screen.findByText(/Changes can't be saved/)).toBeInTheDocument()
    expect(screen.queryByText('Meeting scheduled.')).not.toBeInTheDocument()
  })
})

describe('editing', () => {
  test('changes the meeting', async () => {
    const user = userEvent.setup()
    renderApp('/calendar')
    const dialog = await openForm(user, EDIT_REVIEW, 'Edit meeting')
    await user.type(dialog.getByLabelText('Title'), ' and lunch')
    await user.click(dialog.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('Meeting updated.')).toBeInTheDocument()
    expect(getTitles('March 2026')).toEqual(['Planning', 'Price review and lunch'])
    expect(readSaved()).toEqual([{ ...review, title: 'Price review and lunch' }, april, planning])
  })

  test('discards an edit that is cancelled', async () => {
    const user = userEvent.setup()
    renderApp('/calendar')
    const dialog = await openForm(user, EDIT_REVIEW, 'Edit meeting')
    await user.type(dialog.getByLabelText('Title'), ' and lunch')
    await user.click(dialog.getByRole('button', { name: 'Cancel' }))
    await waitForDialogToClose()
    expect(getTitles('March 2026')).toEqual(['Planning', 'Price review'])
    const reopened = await openForm(user, EDIT_REVIEW, 'Edit meeting')
    expect(reopened.getByLabelText('Title')).toHaveValue('Price review')
  })

  test('explains when the meeting was deleted in another tab, and keeps focus on the page', async () => {
    const user = userEvent.setup()
    renderApp('/calendar')
    const dialog = await openForm(user, EDIT_REVIEW, 'Edit meeting')
    deleteInOtherTab([planning])
    await user.click(dialog.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('This meeting was deleted in another tab.')).toBeInTheDocument()
    expect(screen.queryByText('Meeting updated.')).not.toBeInTheDocument()
    expect(getTitles('March 2026')).toEqual(['Planning'])
    await waitForDialogToClose()
    await waitFor(() => expect(getScheduleButton()).toHaveFocus())
  })
})

describe('deleting', () => {
  test('starts on Cancel, so pressing Enter twice deletes nothing', async () => {
    const user = userEvent.setup()
    renderApp('/calendar')
    const dialog = await openForm(user, DELETE_REVIEW, 'Delete Price review?')
    await waitFor(() => expect(dialog.getByRole('button', { name: 'Cancel' })).toHaveFocus())
  })

  test('asks first, and keeps the meeting when cancelled', async () => {
    const user = userEvent.setup()
    renderApp('/calendar')
    const dialog = await openForm(user, DELETE_REVIEW, 'Delete Price review?')
    await user.click(dialog.getByRole('button', { name: 'Cancel' }))
    await waitForDialogToClose()
    expect(getTitles('March 2026')).toEqual(['Planning', 'Price review'])
  })

  test('removes only the chosen meeting and moves focus to a button that remains', async () => {
    const user = userEvent.setup()
    renderApp('/calendar')
    const dialog = await openForm(user, DELETE_REVIEW, 'Delete Price review?')
    await user.click(dialog.getByRole('button', { name: 'Delete' }))
    expect(await screen.findByText('Meeting deleted.')).toBeInTheDocument()
    expect(getTitles('March 2026')).toEqual(['Planning'])
    expect(readSaved()).toEqual([april, planning])
    await waitForDialogToClose()
    await waitFor(() => expect(getScheduleButton()).toHaveFocus())
  })

  test('does not claim success when saving fails', async () => {
    const user = userEvent.setup()
    renderApp('/calendar')
    blockSaving()
    const dialog = await openForm(user, DELETE_REVIEW, 'Delete Price review?')
    await user.click(dialog.getByRole('button', { name: 'Delete' }))
    expect(await screen.findByText(/Changes can't be saved/)).toBeInTheDocument()
    expect(screen.queryByText('Meeting deleted.')).not.toBeInTheDocument()
  })
})
