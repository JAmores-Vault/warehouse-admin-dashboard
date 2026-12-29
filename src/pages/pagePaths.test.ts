import { expect, test } from 'vitest'
import { PAGE_PATHS } from './pagePaths'
import { PAGES } from './pages'

test('lists exactly the pages in the app, so each gets its own HTML file', () => {
  expect(PAGE_PATHS).toEqual(PAGES.map(({ path }) => path))
})
