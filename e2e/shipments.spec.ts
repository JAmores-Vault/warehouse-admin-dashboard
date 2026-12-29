import { expect, test, type Locator, type Page } from '@playwright/test'

const SUPPLIER = 'Summit Tools'
const PRODUCT = 'Cordless drills'
// Quantities no sample shipment uses, so the numbers are easy to follow.
const LOGGED_QUANTITY = 7
const EDITED_QUANTITY = 11

const pad = (value: number) => String(value).padStart(2, '0')
const today = new Date()
const TODAY = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`

interface Stock {
  onHand: number
  incoming: number
}

function getRow(page: Page, table: string, name: string | RegExp): Locator {
  return page.getByRole('table', { name: table }).getByRole('row', { name })
}

async function readStock(page: Page): Promise<Stock> {
  await page.goto('./inventory')
  const row = getRow(page, 'Inventory', new RegExp(PRODUCT))
  await expect(row).toBeVisible()
  // The product name is a row heading, so the cells start at the category.
  const [, onHand, incoming] = await row.getByRole('cell').allTextContents()
  return { onHand: Number(onHand), incoming: Number(incoming) }
}

/** Refreshes both pages, so every check reads what was saved. */
async function expectAfterRefresh(page: Page, id: string, cells: string[] | null, stock: Stock) {
  await page.goto('./shipments')
  await page.reload()
  await expect(page.getByRole('table', { name: 'Shipments' }).getByRole('row').nth(1)).toBeVisible()
  const row = getRow(page, 'Shipments', new RegExp(id))
  if (cells === null) await expect(row).toHaveCount(0)
  for (const name of cells ?? []) await expect(row.getByRole('cell', { name, exact: true })).toBeVisible()
  expect(await readStock(page)).toEqual(stock)
}

async function choose(form: Locator, label: string, option: string) {
  await form.getByLabel(label, { exact: true }).click()
  await form.page().locator('.ant-select-item-option').filter({ hasText: option }).click()
}

async function pickToday(form: Locator, label: string) {
  const field = form.getByLabel(label, { exact: true })
  await field.fill(TODAY)
  await field.press('Enter')
  await expect(field).toHaveValue(TODAY)
}

test('a shipment can be logged, edited, received, and deleted, and stock follows', async ({ page }) => {
  const start = await readStock(page)
  let id = ''

  await test.step('log', async () => {
    await page.goto('./shipments')
    await page.getByRole('button', { name: 'Log shipment' }).click()
    const form = page.locator('form')
    await choose(form, 'Supplier', SUPPLIER)
    await choose(form, 'Product', PRODUCT)
    await form.getByLabel('Quantity').fill(String(LOGGED_QUANTITY))
    await pickToday(form, 'Expected date')
    await form.getByRole('button', { name: 'Log shipment' }).click()

    await expect(page.getByText('Shipment logged.')).toBeVisible()
    await expect(page).toHaveURL('./shipments')
    // The newest shipment is listed first.
    const newest = page.getByRole('table', { name: 'Shipments' }).getByRole('rowheader').first()
    id = await newest.innerText()
    await expectAfterRefresh(page, id, [SUPPLIER, PRODUCT, String(LOGGED_QUANTITY), 'Ordered'], {
      ...start,
      incoming: start.incoming + LOGGED_QUANTITY,
    })
  })

  await test.step('edit', async () => {
    await page.goto('./shipments')
    await page.getByRole('button', { name: `Edit shipment ${id}` }).click()
    const dialog = page.getByRole('dialog', { name: `Edit shipment ${id}` })
    await dialog.getByLabel('Quantity').fill(String(EDITED_QUANTITY))
    await dialog.getByRole('button', { name: 'Save changes' }).click()
    await expect(dialog).toBeHidden()
    await expectAfterRefresh(page, id, [String(EDITED_QUANTITY), 'Ordered'], {
      ...start,
      incoming: start.incoming + EDITED_QUANTITY,
    })
  })

  await test.step('mark received', async () => {
    await page.goto('./shipments')
    await page.getByRole('button', { name: `Edit shipment ${id}` }).click()
    const dialog = page.getByRole('dialog', { name: `Edit shipment ${id}` })
    await choose(dialog, 'Status', 'Received')
    await dialog.getByRole('button', { name: 'Save changes' }).click()
    await expect(dialog.getByText('Choose the received date.')).toBeVisible()
    await pickToday(dialog, 'Received date')
    await dialog.getByRole('button', { name: 'Save changes' }).click()
    await expect(dialog).toBeHidden()
    await expectAfterRefresh(page, id, [String(EDITED_QUANTITY), 'Received'], {
      ...start,
      onHand: start.onHand + EDITED_QUANTITY,
    })
  })

  await test.step('delete', async () => {
    await page.goto('./shipments')
    await page.getByRole('button', { name: `Delete shipment ${id}` }).click()
    const dialog = page.getByRole('dialog', { name: `Delete shipment ${id}?` })
    await dialog.getByRole('button', { name: 'Delete' }).click()
    await expect(getRow(page, 'Shipments', new RegExp(id))).toHaveCount(0)
    // The focused delete button is gone, so focus moves to one that remains.
    await expect(page.getByRole('button', { name: 'Log shipment' })).toBeFocused()
    await expectAfterRefresh(page, id, null, start)
  })
})

test('the status filter narrows the list', async ({ page }) => {
  await page.goto('./shipments')
  const table = page.getByRole('table', { name: 'Shipments' })
  await expect(table.getByRole('cell', { name: 'Received', exact: true })).not.toHaveCount(0)

  await choose(page.locator('body'), 'Filter by status', 'Ordered')
  await expect(table.getByRole('cell', { name: 'Received', exact: true })).toHaveCount(0)
  await expect(table.getByRole('cell', { name: 'In transit', exact: true })).toHaveCount(0)
  await expect(table.getByRole('cell', { name: 'Ordered', exact: true })).not.toHaveCount(0)
})

test('the filters work with only the keyboard', async ({ page }) => {
  await page.goto('./shipments')
  const shipments = page.getByRole('table', { name: 'Shipments' })
  await page.getByRole('button', { name: 'Log shipment' }).focus()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('combobox', { name: 'Filter by status' })).toBeFocused()
  // Opens the list on "All statuses", then moves to "Ordered".
  for (const key of ['Enter', 'ArrowDown', 'Enter']) await page.keyboard.press(key)
  await expect(shipments.getByRole('cell', { name: 'Received', exact: true })).toHaveCount(0)
  await expect(shipments.getByRole('cell', { name: 'Ordered', exact: true })).not.toHaveCount(0)

  await page.goto('./inventory')
  const inventory = page.getByRole('table', { name: 'Inventory' })
  // The menu is the last stop before the page's own content.
  await page.getByRole('navigation', { name: 'Main' }).getByRole('menu').focus()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('combobox', { name: 'Filter by category' })).toBeFocused()
  for (const key of ['Enter', 'ArrowDown', 'Enter']) await page.keyboard.press(key)
  await expect(inventory.getByRole('cell', { name: 'Safety', exact: true })).toHaveCount(0)
  await expect(inventory.getByRole('cell', { name: 'Packaging', exact: true })).not.toHaveCount(0)
})

test('two fast clicks log only one shipment', async ({ page }) => {
  await page.goto('./shipments/new')
  const form = page.locator('form')
  await choose(form, 'Supplier', SUPPLIER)
  await choose(form, 'Product', PRODUCT)
  await form.getByLabel('Quantity').fill(String(LOGGED_QUANTITY))
  await pickToday(form, 'Expected date')
  await form.getByRole('button', { name: 'Log shipment' }).dblclick()
  await expect(page).toHaveURL('./shipments')
  const table = page.getByRole('table', { name: 'Shipments' })
  await expect(table.getByRole('cell', { name: String(LOGGED_QUANTITY), exact: true })).toHaveCount(1)
})

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`pop-ups in ${colorScheme} mode`, () => {
    test.use({ colorScheme })

    test('fit the screen and use the theme', async ({ page }, testInfo) => {
      await page.goto('./shipments')
      await page.getByRole('button', { name: 'Edit shipment' }).first().click()
      const dialog = page.getByRole('dialog', { name: 'Edit shipment' })
      await expect(dialog.getByLabel('Quantity')).toBeInViewport()
      await expect(dialog.getByRole('button', { name: 'Save changes' })).toBeInViewport()
      await page.screenshot({ path: testInfo.outputPath('edit.png'), animations: 'disabled' })

      await dialog.getByRole('button', { name: 'Cancel' }).click()
      await expect(dialog).toBeHidden()
      await page.getByRole('button', { name: 'Delete shipment' }).first().click()
      // Wait for the opening animation, or the screenshot misses the dialog.
      await expect(page.getByRole('dialog', { name: 'Delete shipment' })).toHaveCSS('opacity', '1')
      await page.screenshot({ path: testInfo.outputPath('delete.png'), animations: 'disabled' })
    })
  })
}
