import { defineConfig, devices } from '@playwright/test'

const LOCAL_URL = 'http://127.0.0.1:4173'
// Set BASE_URL to run the same checks against the deployed site.
const liveUrl = process.env.BASE_URL

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: { baseURL: liveUrl ?? LOCAL_URL, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    { name: 'tablet', use: { ...devices['Desktop Chrome'], viewport: { width: 820, height: 1180 }, hasTouch: true } },
  ],
  webServer: liveUrl
    ? undefined
    : { command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort', url: LOCAL_URL },
})
