/**
 * The address of every page. The build writes an HTML file for each one, so this file
 * must stay free of React imports. A test keeps it in step with PAGES.
 */
export const PAGE_PATHS = [
  '/',
  '/shipments',
  '/shipments/new',
  '/inventory',
  '/suppliers',
  '/calendar',
  '/faq',
] as const
