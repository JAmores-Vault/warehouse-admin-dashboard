# Warehouse Admin Dashboard

A dashboard for a warehouse manager at a small company: incoming shipments, stock, and meetings in one place. This is a portfolio project that uses a made-up scenario and sample data.

**Status:** the app shell is in place, with navigation, light and dark mode, and desktop and tablet layouts. The pages are placeholders until their features are built.

## Stack

React, TypeScript, Vite, Ant Design, and React Router. Tested with Vitest and Playwright. Hosted on AWS Amplify.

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
BASE_URL=https://your-app.amplify.app npm run test:e2e
```

## Deployment

AWS Amplify builds the app using the settings in `amplify.jsonc`. Pushes to `main` deploy to production, and other branches deploy to a preview.
