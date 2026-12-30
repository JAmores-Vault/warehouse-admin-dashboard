import { expect, type Locator } from '@playwright/test'

/** Picks an option from an Ant Design dropdown and checks that the field shows it. */
export async function choose(form: Locator, label: string, option: string) {
  const page = form.page()
  await form.getByLabel(label, { exact: true }).click()
  const item = page.locator('.ant-select-item-option').filter({ hasText: option })
  // The options move while the dropdown slides open, so an early click can land on another one.
  await expect(page.locator('.ant-select-dropdown').filter({ has: item })).not.toHaveClass(/ant-slide-up/)
  await item.click()
  const field = form.locator('.ant-select').filter({ has: page.getByLabel(label, { exact: true }) })
  await expect(field).toHaveText(option)
}
