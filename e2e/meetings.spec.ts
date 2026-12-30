import { expect, test, type Locator, type Page, type TestInfo } from '@playwright/test'
import { choose } from './support.ts'

const TITLE = 'Dock safety walk'
const EDITED_TITLE = 'Dock safety review'
const SUPPLIER = 'Summit Tools'
const MAX_TAB_PRESSES = 60
// Days from today that have a sample meeting. See src/data/seedMeetings.ts.
const SAMPLE_OFFSETS = [-5, 0, 2, 6, 12]

const pad = (value: number) => String(value).padStart(2, '0')
const toIsoDate = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

/** A day in the current month with no sample meetings, so every check can be exact. */
function findFreeDay(): Date {
  const today = new Date()
  const inThisMonth = (day: number) => new Date(today.getFullYear(), today.getMonth(), day)
  const taken = SAMPLE_OFFSETS.map((offset) => toIsoDate(inThisMonth(today.getDate() + offset)))
  const free = [10, 11, 12, 13, 14, 15].map(inThisMonth).find((date) => !taken.includes(toIsoDate(date)))
  if (!free) throw new Error('No free day found')
  return free
}

const FREE_DAY = findFreeDay()
const DAY = toIsoDate(FREE_DAY)
const DAY_TEXT = FREE_DAY.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const MONTH_TEXT = FREE_DAY.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

// Ant Design gives each day its date as a title.
const getDayItems = (page: Page) => page.locator(`td[title="${DAY}"]`).getByRole('listitem')
const getList = (page: Page) => page.getByRole('region', { name: `Meetings in ${MONTH_TEXT}` })
const getListItem = (page: Page, title: string) =>
  getList(page)
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { level: 3, name: title, exact: true }) })

/**
 * The room left in a line of a day after its visible text. Negative when the text is cut off.
 * Measures the text itself, because scrollWidth is rounded and misses a cut of under a pixel.
 */
function getSpareWidth(line: Element): number {
  const text = document.createRange()
  if (line.firstChild) text.selectNode(line.firstChild)
  const { paddingLeft, paddingRight } = getComputedStyle(line)
  const room = line.getBoundingClientRect().width - parseFloat(paddingLeft) - parseFloat(paddingRight)
  return room - text.getBoundingClientRect().width
}

async function typeInPicker(form: Locator, label: string, text: string) {
  const field = form.getByLabel(label, { exact: true })
  await field.fill(text)
  await field.press('Enter')
  await expect(field).toHaveValue(text)
}

async function openScheduleForm(page: Page): Promise<Locator> {
  await page.getByRole('button', { name: 'Schedule meeting' }).click()
  return page.getByRole('dialog', { name: 'Schedule meeting' })
}

interface ExpectedMeeting {
  title: string
  startTime: string
  texts: string[]
}

/** Refreshes the page, so every check reads what was saved. */
async function expectAfterRefresh(page: Page, testInfo: TestInfo, { title, startTime, texts }: ExpectedMeeting) {
  await page.reload()
  const dayText = testInfo.project.name === 'tablet' ? '1 meeting' : `${startTime} ${title}`
  await expect(getDayItems(page)).toHaveText([dayText])
  await expect(getListItem(page, title)).toHaveCount(1)
  for (const text of [DAY_TEXT, ...texts]) {
    await expect(getListItem(page, title).getByText(text, { exact: true })).toBeVisible()
  }
}

test('a meeting can be scheduled, edited, and deleted', async ({ page }, testInfo) => {
  await page.goto('./calendar')
  await expect(getDayItems(page)).toHaveCount(0)

  await test.step('schedule', async () => {
    await page.locator(`td[title="${DAY}"]`).click()
    const dialog = await openScheduleForm(page)
    await expect(dialog.getByLabel('Date', { exact: true })).toHaveValue(DAY)
    await dialog.getByLabel('Title').fill(TITLE)
    await typeInPicker(dialog, 'Start time', '16:00')
    await typeInPicker(dialog, 'End time', '16:45')
    await choose(dialog, 'Supplier (optional)', SUPPLIER)
    await dialog.getByLabel('Notes (optional)').fill('Meet at dock 4.')
    await dialog.getByRole('button', { name: 'Save meeting' }).click()
    await expect(page.getByText('Meeting scheduled.')).toBeVisible()
    await expectAfterRefresh(page, testInfo, {
      title: TITLE,
      startTime: '16:00',
      texts: ['16:00 to 16:45', SUPPLIER, 'Meet at dock 4.'],
    })
  })

  await test.step('edit', async () => {
    await page.getByRole('button', { name: `Edit ${TITLE}, ${DAY_TEXT} at 16:00` }).click()
    const dialog = page.getByRole('dialog', { name: 'Edit meeting' })
    await dialog.getByLabel('Title').fill(EDITED_TITLE)
    await typeInPicker(dialog, 'Start time', '15:15')
    await dialog.getByRole('button', { name: 'Save changes' }).click()
    await expect(page.getByText('Meeting updated.')).toBeVisible()
    await expectAfterRefresh(page, testInfo, {
      title: EDITED_TITLE,
      startTime: '15:15',
      texts: ['15:15 to 16:45', SUPPLIER, 'Meet at dock 4.'],
    })
    await expect(getListItem(page, TITLE)).toHaveCount(0)
  })

  await test.step('delete', async () => {
    await page.getByRole('button', { name: `Delete ${EDITED_TITLE}, ${DAY_TEXT} at 15:15` }).click()
    const dialog = page.getByRole('dialog', { name: `Delete ${EDITED_TITLE}?` })
    await dialog.getByRole('button', { name: 'Delete' }).click()
    await expect(page.getByText('Meeting deleted.')).toBeVisible()
    // The focused delete button is gone, so focus moves to one that remains.
    await expect(page.getByRole('button', { name: 'Schedule meeting' })).toBeFocused()
    await page.reload()
    // A sample meeting shows that the page has loaded.
    await expect(getListItem(page, 'Morning stock check')).toHaveCount(1)
    await expect(getListItem(page, EDITED_TITLE)).toHaveCount(0)
    await expect(getDayItems(page)).toHaveCount(0)
  })
})

/** Presses Tab until the element has focus, which fails when the keyboard cannot reach it. */
async function tabTo(page: Page, target: Locator) {
  for (let presses = 0; presses < MAX_TAB_PRESSES; presses += 1) {
    if (await target.evaluate((element) => element === document.activeElement)) return
    await page.keyboard.press('Tab')
  }
  await expect(target).toBeFocused()
}

test('a meeting can be scheduled and deleted with only the keyboard', async ({ page }, testInfo) => {
  await page.goto('./calendar')
  await tabTo(page, page.getByRole('button', { name: 'Schedule meeting' }))
  await page.keyboard.press('Enter')

  const dialog = page.getByRole('dialog', { name: 'Schedule meeting' })
  await expect(dialog).toBeVisible()
  await tabTo(page, dialog.getByLabel('Title'))
  await page.keyboard.type(TITLE)
  for (const [label, text] of [
    ['Date', DAY],
    ['Start time', '16:00'],
    ['End time', '16:45'],
  ]) {
    const field = dialog.getByLabel(label, { exact: true })
    await tabTo(page, field)
    await page.keyboard.press('ControlOrMeta+A')
    await page.keyboard.type(text)
    await page.keyboard.press('Enter')
    await expect(field).toHaveValue(text)
    await expect(dialog).toBeVisible()
  }
  await tabTo(page, dialog.getByRole('button', { name: 'Save meeting' }))
  await page.keyboard.press('Enter')
  await expect(page.getByText('Meeting scheduled.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Schedule meeting' })).toBeFocused()
  await expectAfterRefresh(page, testInfo, { title: TITLE, startTime: '16:00', texts: ['16:00 to 16:45'] })

  await tabTo(page, page.getByRole('button', { name: `Delete ${TITLE}, ${DAY_TEXT} at 16:00` }))
  await page.keyboard.press('Enter')
  const confirmation = page.getByRole('dialog', { name: `Delete ${TITLE}?` })
  await expect(confirmation).toBeVisible()
  await tabTo(page, confirmation.getByRole('button', { name: 'Delete' }))
  await page.keyboard.press('Enter')
  await expect(getListItem(page, TITLE)).toHaveCount(0)
  await expect(getDayItems(page)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Schedule meeting' })).toBeFocused()
})

test('the month can be changed with only the keyboard', async ({ page }) => {
  await page.goto('./calendar')
  await tabTo(page, page.getByRole('button', { name: 'Next month' }))
  await page.keyboard.press('Enter')
  await expect(getList(page)).toHaveCount(0)
  await tabTo(page, page.getByRole('button', { name: 'Today' }))
  await page.keyboard.press('Enter')
  await expect(getList(page)).toBeVisible()
})

test('two fast clicks schedule only one meeting', async ({ page }) => {
  await page.goto('./calendar')
  await page.locator(`td[title="${DAY}"]`).click()
  const dialog = await openScheduleForm(page)
  await dialog.getByLabel('Title').fill(TITLE)
  await typeInPicker(dialog, 'Start time', '16:00')
  await typeInPicker(dialog, 'End time', '16:45')
  await dialog.getByRole('button', { name: 'Save meeting' }).dblclick()
  await expect(dialog).toBeHidden()
  await expect(getListItem(page, TITLE)).toHaveCount(1)
  await expect(getDayItems(page)).toHaveCount(1)
})

test('a day still shows its count when the sidebar is open on a small tablet', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 })
  const meetings = Array.from({ length: 10 }, (_, index) => ({
    id: String(index),
    title: TITLE,
    date: DAY,
    startTime: '09:00',
    endTime: '10:00',
  }))
  await page.addInitScript((saved) => localStorage.setItem('warehouse-admin.meetings', saved), JSON.stringify(meetings))
  await page.goto('./calendar')
  await page.getByRole('button', { name: 'Expand navigation' }).click()
  await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCSS('width', '219px')

  await expect(getDayItems(page)).toHaveText(['10 meetings'])
  expect(await getDayItems(page).evaluate(getSpareWidth)).toBeGreaterThanOrEqual(0)
})

test('an unreadable time or date is explained, and nothing is saved', async ({ page }) => {
  await page.goto('./calendar')
  const item = getListItem(page, 'Morning stock check')
  await item.getByRole('button', { name: /^Edit/ }).click()
  const dialog = page.getByRole('dialog', { name: 'Edit meeting' })
  const save = dialog.getByRole('button', { name: 'Save changes' })

  await dialog.getByLabel('End time').fill('9:15')
  await save.click()
  await expect(dialog.getByText('Type the time like 09:15.')).toBeVisible()
  await typeInPicker(dialog, 'End time', '09:15')

  await dialog.getByLabel('Date', { exact: true }).fill('1/15/2027')
  await save.click()
  await expect(dialog.getByText('Type the date like 2027-01-15.')).toBeVisible()
  await expect(page.getByText('Meeting updated.')).toHaveCount(0)
  await page.reload()
  await expect(item.getByText('08:30 to 09:00', { exact: true })).toBeVisible()
})

test('the form opens on the title, and closing it returns to the button that opened it', async ({ page }) => {
  await page.goto('./calendar')
  const dialog = await openScheduleForm(page)
  await expect(dialog.getByLabel('Title')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('button', { name: 'Schedule meeting' })).toBeFocused()
})

test('Tab goes from the month buttons straight to the list, in every month', async ({ page }) => {
  await page.goto('./calendar')
  const today = page.getByRole('button', { name: 'Today' })
  const firstEdit = getList(page).getByRole('button').first()
  await today.focus()
  await page.keyboard.press('Tab')
  await expect(firstEdit).toBeFocused()

  await page.getByRole('button', { name: 'Next month' }).click()
  await today.click()
  await page.keyboard.press('Tab')
  await expect(firstEdit).toBeFocused()
})

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`a busy calendar in ${colorScheme} mode`, () => {
    test.use({ colorScheme })

    test('fits the screen, and so does the form', async ({ page }, testInfo) => {
      const times = ['08:00', '09:00', '10:00', '11:00']
      const busyDay = times.map((startTime) => ({
        id: startTime,
        title: 'Long'.repeat(20),
        date: DAY,
        startTime,
        endTime: '12:00',
        notes: 'https://example.com/'.repeat(12),
      }))
      await page.addInitScript(
        (meetings) => localStorage.setItem('warehouse-admin.meetings', meetings),
        JSON.stringify(busyDay),
      )
      await page.goto('./calendar')
      await expect(getList(page).getByRole('listitem')).toHaveCount(times.length)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow).toBe(0)
      // The count is the last line on both sizes, and must never be cut off.
      const spareWidth = await getDayItems(page)
        .last()
        .evaluate(getSpareWidth)
      expect(spareWidth).toBeGreaterThanOrEqual(0)
      await page.screenshot({ path: testInfo.outputPath('busy.png'), fullPage: true })

      const dialog = await openScheduleForm(page)
      await dialog.getByRole('button', { name: 'Save meeting' }).click()
      await expect(dialog.getByText('Enter a title.')).toBeVisible()
      await expect(dialog.getByRole('button', { name: 'Save meeting' })).toBeInViewport()
      await page.screenshot({ path: testInfo.outputPath('form.png'), animations: 'disabled' })
    })
  })
}
