import { existsSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

// Relative paths, so the tests also work when the site is not at the domain root.
const PAGES = [
  ['./', 'Dashboard'],
  ['./shipments', 'Shipments'],
  ['./shipments/new', 'Log Shipment'],
  ['./inventory', 'Inventory'],
  ['./suppliers', 'Suppliers'],
  ['./calendar', 'Calendar'],
  ['./faq', 'FAQ'],
] as const

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} mode`, () => {
    test.use({ colorScheme })

    for (const [path, name] of PAGES) {
      test(`${name} loads directly and survives a refresh`, async ({ page }, testInfo) => {
        const problems: string[] = []
        page.on('pageerror', (error) => problems.push(error.message))
        page.on('console', (message) => {
          if (message.type() === 'error') problems.push(message.text())
        })

        const response = await page.goto(path)
        expect(response?.status()).toBe(200)
        await page.reload()

        await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
        await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme)
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        )
        expect(overflow).toBe(0)
        expect(problems).toEqual([])
        await page.screenshot({ path: testInfo.outputPath('page.png') })
      })
    }
  })
}

// The local preview server answers every address, so it would hide a missing file.
test('the build has an HTML file for every page', () => {
  test.skip(Boolean(process.env.BASE_URL), 'Only the local build can be inspected')
  const files = PAGES.map(([path]) => (path === './' ? 'index.html' : `${path}.html`))
  const missing = [...files, '404.html'].filter((file) => !existsSync(`dist/${file}`))
  expect(missing).toEqual([])
})

test('every page is reachable from the navigation', async ({ page }) => {
  await page.goto('./')
  const nav = page.getByRole('navigation', { name: 'Main' })
  for (const [path, name] of PAGES.toReversed()) {
    await nav.getByRole('menuitem', { name, exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
    await expect(page).toHaveURL(path)
  }
})

test('the theme choice is kept after a refresh', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('switch', { name: 'Dark mode' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('switch', { name: 'Dark mode' })).toBeChecked()
})

test('the sidebar starts collapsed only on tablet', async ({ page }, testInfo) => {
  await page.goto('./')
  const name = testInfo.project.name === 'tablet' ? 'Expand navigation' : 'Collapse navigation'
  await expect(page.getByRole('button', { name })).toBeVisible()
})

test.describe('before the app has loaded', () => {
  test.use({ colorScheme: 'dark' })

  // Blocking the app's code leaves only what index.html does on its own.
  const blockApp = (page: Page) => page.route('**/*.js', (route) => route.abort())

  test('the page is already dark on a dark device', async ({ page }) => {
    await blockApp(page)
    await page.goto('./')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(0, 0, 0)')
  })

  test('a saved choice wins over the device setting', async ({ page }) => {
    await page.goto('./')
    await page.getByRole('switch', { name: 'Dark mode' }).click()
    await blockApp(page)
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  })
})

test('the navigation works with only the keyboard and always shows focus', async ({ page }, testInfo) => {
  await page.goto('./')
  const nav = page.getByRole('navigation', { name: 'Main' })
  await page.getByRole('switch', { name: 'Dark mode' }).focus()
  await page.keyboard.press('Tab')
  await expect(nav.getByRole('menu')).toBeFocused()
  await expect(nav.getByRole('menu')).toHaveCSS('outline-style', 'solid')

  for (const name of ['Dashboard', 'Shipments', 'Log Shipment']) {
    await page.keyboard.press('ArrowDown')
    const item = nav.getByRole('menuitem', { name, exact: true })
    await expect(item.getByRole('link')).toBeFocused()
    await expect(item).toHaveCSS('outline-style', 'solid')
  }
  await page.screenshot({ path: testInfo.outputPath('item-focus.png') })

  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1, name: 'Log Shipment' })).toBeVisible()

  // One Back press returns to the start, so Enter navigated exactly once.
  await page.goBack()
  await expect(page).toHaveURL('./')
})
