# design-sync notes — Saudi Funds Design System

Project: **Saudi Funds Design System** (`db81eecf-a159-44c5-a8d9-cea0ddc2852e`).
Shape: `package` (off-script — see below). 23 components from `src/components/**`.

## This repo is an APP, not a packaged design system

`saudi-funds` is a Vite SPA (private package, no library `exports`/`main`, no
Storybook). It's synced via a **pre-build** that turns `src/components/**` into a
consumable compiled library the converter can ingest.

- **Pre-build:** `.design-sync/ds-src/build-ds.mjs` (wired as `cfg.buildCmd`).
  Reads `componentSrcMap` from config, generates a barrel entry, and esbuild-
  compiles it to `.design-sync/.cache/ds-build/ds.js` (ESM, react externalized)
  + `ds.css`. **Must run before the converter** (the driver does not run
  `cfg.buildCmd` itself — run it manually, or it's a no-op rebuild).
- Converter invoked with `--entry .design-sync/.cache/ds-build/ds.js`;
  `cfg.cssEntry` points at the sibling `ds.css`.
- **Why a pre-build (do not "simplify" by pointing --entry at src):** components
  use CSS Modules (`import s from './x.module.css'`). The converter bundles
  `--entry` with esbuild's DEFAULT `css` loader, which needs CSS-module class
  names ALREADY baked into the JS. Raw `src/*.tsx` would render UNSTYLED. The
  pre-build uses esbuild's auto `local-css` loader so hashes are baked.

## Styling idiom (hybrid)

- **Tokens:** CSS custom properties in `src/styles/tokens.css` (`var(--navy)`,
  `var(--blue)`, `--sp-4`, `--fs-base`, `--radius`, …).
- **Global utility classes:** `src/styles/global.css` (`.btn`, `.btn--ghost`,
  `.card`/`.card__head`/`.card__body`, `.badge`/`.badge--accent`, `.select`,
  `.input`, `.field`, `.page-title`, `.container`, `.tnum`, `.val-up/down`).
  Components reference these by plain string `className`.
- **CSS Modules** per component (scoped, hashed). All three end up in `ds.css`.
- `ds.css` build excludes the `@fontsource` `@import`s (fonts ship via
  `cfg.extraFonts`) and the `./tokens.css` `@import` (tokens imported first).

## Providers (cfg.provider = DesignSystemProvider)

Components read **i18n** (`react-i18next` `useTranslation`/`useLang`) and
**router** (`react-router-dom` `NavLink`/`Link`/`useNavigate`/`useSearchParams`/
`<Outlet/>`). `.design-sync/ds-src/provider.tsx` wraps both
(`I18nextProvider` + `MemoryRouter`); it's exported from the barrel and set as
`cfg.provider`. Default language is English (LTR); Arabic is `html[lang='ar']`.

## Props (cfg.dtsPropsFor — hand-written, all 23)

Components use inline prop objects (no exported `<Name>Props` interfaces), and
their `@/`-aliased cross-file type imports don't resolve in the converter's
ts-morph project — so automatic `.d.ts` extraction yields nothing. Props are
therefore hand-written in `cfg.dtsPropsFor`, self-contained TS (the emitted
`.d.ts` only has `import * as React from 'react'`, so `React.*` is fine but
custom named types must be inlined). Domain shapes (`Fund`, `Holding`,
`Allocations`, `QuarterRecord`) are inlined per component. **Source of truth for
the real shapes: `src/types/fund.ts`** — if a component's props change, update
both the component and its `dtsPropsFor` entry.

## Groups

Derived from the src directory: `charts`, `compare`, `detail`, `funds`,
`layout`. The `ui/` primitives (Badge, EmptyState, BrandLogo, PercentValue,
NumberValue) land in `general` because the converter's `GENERIC_DIR` filters
`ui`/`components`. (Acceptable; could be set to a nicer group later via
frontmatter-only doc stubs + `cfg.docsMap` — those keep synthesized prompts.)

## Excluded

`src/routes/**` (FundsListPage, FundDetailPage, ComparePage, BestFundsPage,
TopHoldingsPage, NotFound) are full page screens — they call `useFunds()` (fetch
`public/data/funds.json`) and `useParams()`, so they can't render as isolated
preview cards. Confirmed with the user (2026-06-28): exclude.

## Preview data

Real data is a 6.4MB runtime fetch (`public/data/funds.json`) — too big to
import. Previews use **inline fixtures** authored in `.design-sync/previews/`.
`BrandLogo` is monogram-only by default (`LOGO_SOURCE='monogram'` in
`src/data/brands.ts`) → renders offline with no network.

## Preview authoring learnings (folded from subagent waves)

- **Charts need a fixed-width wrapper.** All four chart components use recharts
  `<ResponsiveContainer width="100%">`; in a preview cell that has no measured
  width the chart collapses, so each chart story wraps the component in
  `<div style={{ width: 560 }}>` with an explicit `height`.
- **DonutChart animation fix (SOURCE EDIT, applied 2026-06-28).** `DonutChart`'s
  `<Pie>` was missing `isAnimationActive={false}` (its siblings `BarChart` and
  `LineChart` already set it). The capture harness freezes the clock, so the pie
  was screenshotted at animation frame 0 → collapsed sliver, breaking DonutChart,
  AllocationPanel, and QuarterHistory previews. Added `isAnimationActive={false}`
  to the `<Pie>` in `src/components/charts/DonutChart.tsx` — behavior-neutral
  (just disables the mount animation), consistent with the sibling charts. **This
  is the one app-source change this sync made.** If reverted, re-grade those 3.
- **Previews must NOT import react-router primitives** (`Routes`, `Route`, `Link`,
  `NavLink`, `Outlet`, hooks) from `'react-router-dom'`. The preview bundle ships
  its OWN copy of react-router, separate from the DS bundle's `MemoryRouter` (the
  provider) → different React contexts → blank/throw. Only components imported
  from `'saudi-funds'` share the DS router instance. (AppLayout therefore renders
  as plain `<AppLayout/>` — nav + empty `<Outlet/>` + footer shell.)
- **LanguageToggle is white-on-transparent** (styled for the navy nav); its
  preview wraps it on a navy backdrop so the styling is visible.
- **Footer ZWSP guard.** Footer's first rendered glyph is `⚠️`, which collides
  with the render-check's `⚠` "error caught in-cell" sentinel. `Footer.tsx`
  preview prepends a zero-width space (`{'​'}`) so the root text doesn't
  START with `⚠️`. Confirmed clears the false flag. (Any future component whose
  rendered root text starts with `⚠` needs the same guard.)
- **Previews don't import React** — type shared inline-style objects with
  `as const`, never `: React.CSSProperties`.
- **Wide tables** (FundTable, CompareTable, OverlapHoldings) overflow a single
  grid cell; if validate flags `[GRID_OVERFLOW]`, apply the suggested
  `cfg.overrides.<Name>.cardMode` ("column" for wide).

## Re-sync risks (watch-list for the next run)

- **`dtsPropsFor` can silently drift** from the real component props (it's a
  hand-maintained copy). If a component's signature changes, the `.d.ts` won't
  follow automatically. Re-check against `src/types/fund.ts` + the component.
- **Pre-build is mandatory and not auto-run by the driver.** Always
  `node .design-sync/ds-src/build-ds.mjs` before `resync.mjs`/`package-build.mjs`.
- **Fonts:** `cfg.extraFonts` points at the exact `@fontsource` weights
  `global.css` imports (Nunito Sans 400/600/700/800; IBM Plex Sans Arabic
  400/500/600/700). The aggregate fontsource CSS pulls ALL subsets (cyrillic,
  latin, latin-ext, …). If Arabic glyph coverage is needed, the `arabic-*.css`
  subset files may need adding.
- **esbuild version** for the pre-build is the repo's (`node_modules/esbuild`,
  0.28.1 at sync time). Auto `local-css` for `*.module.css` is relied on.
