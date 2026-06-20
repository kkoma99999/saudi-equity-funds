# Saudi Equity Funds

A bilingual (English + Arabic, full RTL) web app for browsing, sorting, and
comparing **Saudi local-equity mutual funds** from their quarterly fact sheets —
each fund's quarter return, multi-period performance, top-10 Saudi-stock
holdings, and asset/sector allocation, with a side-by-side compare view that
surfaces overlapping holdings.

## Stack

- **React 19 + Vite 6 + TypeScript** — client-side SPA, no backend
- **react-router** (clean URLs), **react-i18next** (EN/AR + RTL via CSS logical properties)
- **@tanstack/react-table** + **react-virtual** (listing), **recharts** (charts)
- Static data shipped as JSON in `public/data/`

## Develop

```bash
npm install
npm run dev        # start the dev server
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
npm run test       # vitest
npm run build      # production build → dist/
```

## Data pipeline

The dataset is extracted from quarterly fact-sheet PDFs into one flat
`QuarterRecord` per fund-quarter under `data/quarters/{code}_{YYYY}Q{n}.json`.
`scripts/pipeline/05-build-index.ts` (`npm run pipeline:build-index`) merges
those with `data/funds.identity.json`, validates against a zod schema, and emits
the shipped `public/data/funds.json` (a newest-first quarterly time series with
the latest quarter projected onto each fund's snapshot fields).

Funds outside scope (non-equity, or under 70% equity) are listed in
`data/excluded.json` and dropped at build time.

## Deploy

Static SPA — deploys to any static host. A `vercel.json` is included with the
SPA rewrite (`/(.*) → /index.html`) so deep links and refreshes resolve.

## Note on data

Fund data originates from the public Saudi Exchange site. It is provided here for
informational purposes only and is **not** investment advice; verify figures
against the official fact sheets before relying on them.
