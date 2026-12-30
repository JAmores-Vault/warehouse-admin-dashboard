# Warehouse Admin Dashboard

A dashboard for a warehouse manager at a small company: incoming shipments, stock, and meetings in one place. This is a portfolio project that uses a made-up scenario and sample data.

**Status:** shipments can be logged, edited, and deleted, and the inventory and supplier pages follow them. Meetings can be scheduled, edited, and deleted on the calendar page. Changes are saved in the browser. The dashboard and FAQ pages are placeholders until their features are built.

## Stack

React, TypeScript, Vite, Ant Design, and React Router. Tested with Vitest and Playwright. Hosted on GitHub Pages.

## Run it

Requires Node.js 22.22.2 or later (or 24.15.0 or later on version 24).

```bash
npm install
npm run dev
```

## Check it

```bash
npm run lint
npm run test:coverage
npm run build
npx playwright install --only-shell chromium   # first time only
npm run test:e2e                               # tests the built app, so build first
```

To run the browser tests against a deployed site:

```bash
BASE_URL=https://jamores-vault.github.io/warehouse-admin-dashboard/ npm run test:e2e
```

## Deployment

Every pull request is checked by `.github/workflows/deploy.yml`. Pushes to `main` run the same checks, then deploy to GitHub Pages at https://jamores-vault.github.io/warehouse-admin-dashboard/.

GitHub Pages serves the site from a folder, so the workflow sets `BASE_PATH=/warehouse-admin-dashboard/`. Without it, the app is built for the root of a domain. When adding a page, also add its address to `src/pages/pagePaths.ts` so it gets its own HTML file.

`amplify.jsonc` holds the settings for hosting on AWS Amplify instead, which is not in use yet.
