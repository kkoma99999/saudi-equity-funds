# Saudi Funds Design System — build conventions

A bilingual (English / Arabic, LTR / RTL) component library for Saudi
local-equity mutual-fund fact sheets. Build with the real components on
`window.SaudiFunds.*`; style your own layout glue with the tokens and utility
classes below — **do not invent new class names**, this system has its own.

## Wrapping & setup (required)

Every component reads two runtime contexts: **i18n** (react-i18next) and a
**router** (react-router). Wrap your app root ONCE in `DesignSystemProvider` —
it supplies both (an i18n instance with `en`/`ar` resources + a router).
Components that use translation or links render blank / throw without it.

```jsx
const { DesignSystemProvider, FundTable } = window.SaudiFunds;

<DesignSystemProvider>
  <main className="page"><div className="container">
    <FundTable rows={funds} sort={[{ id: 'name', desc: false }]} compareIds={[]}
               onToggleSort={() => {}} onToggleCompare={() => {}} />
  </div></main>
</DesignSystemProvider>
```

Language defaults to English (LTR). Arabic is `html[lang='ar']` → RTL + the
Arabic font stack; bilingual proper nouns carry `nameEn`/`nameAr` and the
components pick the right one automatically.

## Styling idiom — tokens + a small utility vocabulary

Style with **CSS custom-property tokens** and a fixed set of **global utility
classes**. The components ship their own scoped styles; your job is the
surrounding layout.

**Utility classes** (use verbatim):

| Purpose | Classes |
|---|---|
| Layout | `.container` (max-width 1280, centered), `.page`, `.muted` |
| Page title | `.page-title`, `.page-title__accent` (teal underline) |
| Card | `.card`, `.card__head`, `.card__title`, `.card__body` |
| Button | `.btn`, `.btn--ghost`, `.btn--sm` |
| Form | `.field`, `.field__label`, `.select`, `.input` |
| Badge | `.badge`, `.badge--accent` |
| Numbers | `.tnum` (tabular figures), `.val-up` (gain/green), `.val-down` (loss/red), `.val-flat` |

**Token families** (`var(--…)`): colors `--navy --slate --lavender --teal
--blue --gold --up --down --bg --surface --surface-alt --surface-sunken
--border --border-strong --text --text-muted --text-faint`; type `--font-body
--font-latin --font-arabic --fs-xs … --fs-2xl`; spacing `--sp-1 … --sp-8`;
shape `--radius-sm --radius --radius-lg`; depth `--shadow-sm --shadow
--shadow-md --shadow-lg`; accents `--grad-nav --grad-accent --ring`.

## Where the truth lives

- `styles.css` → imports the token + component-CSS closure (read it for exact
  token values and the full class list).
- `components/<group>/<Name>/<Name>.prompt.md` (usage + examples) and
  `<Name>.d.ts` (prop contract) — read these before composing a component.

Components are grouped: `charts` (HorizontalBars, GroupedBars, DonutChart,
TrendLine), `funds` (FundTable), `compare` (CompareTable, OverlapHoldings),
`detail` (FundHeader, PerformancePanel, HoldingsPanel, AllocationPanel,
QuarterHistory, DocumentsList), `layout` (SlateNav, Breadcrumbs, Footer,
LanguageToggle, AppLayout), `ui` (Badge, EmptyState, BrandLogo, PercentValue,
NumberValue).

## Idiomatic example — a fund detail view

```jsx
const { DesignSystemProvider, FundHeader, HoldingsPanel, AllocationPanel } = window.SaudiFunds;

<DesignSystemProvider>
  <main className="page"><div className="container">
    <FundHeader fund={fund} inCompare={false} onToggleCompare={() => {}} />
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr',
                  gap: 'var(--sp-5)', marginTop: 'var(--sp-5)' }}>
      <HoldingsPanel holdings={fund.holdings} />
      <AllocationPanel allocations={fund.allocations} />
    </div>
  </div></main>
</DesignSystemProvider>
```
