import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { PAGE_PATHS } from './src/pages/pagePaths.ts'
import { staticPages } from './vite/staticPages.ts'

const COVERAGE_THRESHOLD = 80

export default defineConfig({
  // GitHub Pages serves the site from a folder named after the repo.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), staticPages(PAGE_PATHS)],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
    restoreMocks: true,
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/main.tsx', 'src/test/**', 'src/**/*.test.{ts,tsx}'],
      thresholds: {
        statements: COVERAGE_THRESHOLD,
        branches: COVERAGE_THRESHOLD,
        functions: COVERAGE_THRESHOLD,
        lines: COVERAGE_THRESHOLD,
      },
    },
  },
})
