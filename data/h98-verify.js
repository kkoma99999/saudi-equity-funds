export const meta = {
  name: 'h98-verify',
  description: 'Adversarial re-read of a sample of newly-extracted fund quarters to validate accuracy',
  phases: [{ title: 'Verify', detail: 'one Sonnet agent per sample PDF, blind re-extract' }],
}

const KEYS = [
  "101001_2026Q1","101005_2026Q1","102004_2026Q1","104002_2026Q1","138001_2026Q1",
  "139001_2026Q1","158003_2026Q1","158005_2026Q1","041001_2026Q1","003200_2026Q1",
  "012044_2026Q1","135001_2026Q1","164004_2026Q1","024017_2026Q1",
]

const SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['key', 'coverQuarter', 'fund3MonthPct', 'fundYtdPct', 'navPerUnit', 'topHoldingName', 'equityPct', 'isPureEquity', 'notes'],
  properties: {
    key: { type: 'string' },
    coverQuarter: { type: 'string', description: 'quarter/asOf shown on the PDF cover, e.g. 2026Q1 or "Q1 2026" or the as-of date' },
    fund3MonthPct: { type: ['number', 'null'], description: 'FUND row 3-Month return (not benchmark)' },
    fundYtdPct: { type: ['number', 'null'] },
    navPerUnit: { type: ['number', 'null'] },
    aum: { type: ['number', 'null'], description: 'total fund size scaled out (no millions abbreviation)' },
    topHoldingName: { type: ['string', 'null'] },
    topHoldingPct: { type: ['number', 'null'] },
    equityPct: { type: ['number', 'null'], description: 'equity/stocks % of assets if an asset-allocation breakdown is shown, else null' },
    isPureEquity: { type: 'boolean', description: 'true if this is a Saudi stock fund (>=70% equity / not money-market/sukuk/FoF dominated)' },
    notes: { type: 'string' },
  },
}

phase('Verify')

const prompt = (key) => `You are an ADVERSARIAL verifier for Saudi equity fund quarter ${key}. Read data/pdfs/${key}.pdf with the Read tool (renders as pages — read visually, do NOT grep bytes). Extract FRESH, do not assume anything.

Report (be precise, use null if unsure — never guess):
- coverQuarter: the quarter / as-of date printed on the PDF cover (so we can confirm the file is the right quarter).
- fund3MonthPct: the FUND row's 3-Month (this-quarter) return. CRITICAL: use the FUND row, NOT the benchmark/index row. If the sheet only shows YTD and not 3-month, null.
- fundYtdPct: FUND row YTD return.
- navPerUnit: fund NAV per unit.
- aum: total fund size / AUM as a full number (if printed in millions, multiply out).
- topHoldingName + topHoldingPct: the single largest holding (stock) and its weight (null weight if only a bar chart without numbers).
- equityPct: if an asset-allocation breakdown (equity vs cash vs sukuk/funds) is shown, the equity/stocks %. Else null.
- isPureEquity: true if this is genuinely a Saudi STOCK fund (>=~70% equities, not dominated by money-market/murabaha/sukuk/other-funds).
- notes: anything suspicious (benchmark mislabeled as fund, wrong quarter on cover, holding that is actually a money-market fund, AUM ambiguity, etc.).

Use ONLY Read and Bash. Do NOT open any browser tab. Do NOT write files. Return the structured object.`

const results = await parallel(KEYS.map((key) => () =>
  agent(prompt(key), { label: `verify:${key}`, phase: 'Verify', model: 'sonnet', schema: SCHEMA })
))

return results.filter(Boolean)
