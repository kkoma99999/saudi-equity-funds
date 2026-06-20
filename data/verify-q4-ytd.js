export const meta = {
  name: 'verify-q4-ytd',
  description: 'Re-read 7 suspect Q4 records to get the FUND-row YTD and 1-Year returns (ytd should == 1y for a Q4 report)',
  phases: [{ title: 'Verify', detail: '7 Sonnet agents, full performance table' }],
}

const ITEMS = [
  ['001051_2022Q4', '001051_2022Q4.pdf'],
  ['001054_2022Q4', '001054_2022Q4.pdf'],
  ['009033_2025Q4', '009033_2025Q4.pdf'],
  ['101005_2025Q4', '101005_2025Q4.pdf'],
  ['135001_2025Q4', '135001_2025Q4.pdf'],
  ['135002_2025Q4', '135002_2025Q4.pdf'],
  ['135003_2025Q4', '135003_2025Q4.pdf'],
]

const SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['key', 'coverPeriod', 'fundQuarterPct', 'fundYtdPct', 'fundOneYearPct', 'navPerUnit', 'notes'],
  properties: {
    key: { type: 'string' },
    coverPeriod: { type: ['string', 'null'], description: 'period/as-of text on the cover, verbatim' },
    fundQuarterPct: { type: ['number', 'null'], description: 'FUND row 3-month / this-quarter (Q4 Oct-Dec) return %. NOT benchmark. null if unsure.' },
    fundYtdPct: { type: ['number', 'null'], description: 'FUND row YTD (year-to-date, Jan 1 to period end) return %. NOT benchmark. null if unsure.' },
    fundOneYearPct: { type: ['number', 'null'], description: 'FUND row 1-Year / 12-month / "سنة" return %. NOT benchmark. null if unsure.' },
    navPerUnit: { type: ['number', 'null'] },
    notes: { type: 'string', description: 'note if YTD and 1-Year differ on the sheet, or any sign/column ambiguity' },
  },
}

phase('Verify')

const prompt = (key, pdf) => `You are a careful, ADVERSARIAL verifier for a Saudi equity fund fact sheet. This is a Q4 (year-end) report, so the FUND's YTD return and 1-Year return SHOULD be the same number — your job is to read each precisely and independently and report exactly what the sheet shows.

Read data/pdfs/${pdf} with the Read tool (it renders as page images — read visually; do NOT grep raw bytes). If that path errors, try data/pdfs/${key}.pdf or the same name with/without an "_ar" suffix. Read the performance/returns table carefully (it may be on page 1 or 2).

Report (use null whenever unsure — NEVER guess a number; pay attention to MINUS signs):
- coverPeriod: the period/as-of text printed on the cover, verbatim.
- fundQuarterPct: the FUND row's 3-month / this-quarter (Oct-Dec) return. Use the FUND row, NOT the benchmark/index row.
- fundYtdPct: the FUND row's YTD ("Year to Date" / "منذ بداية العام") return.
- fundOneYearPct: the FUND row's 1-Year ("1 Year" / "سنة" / "12 month") return.
- navPerUnit: NAV per unit.
- notes: state explicitly whether the printed YTD and 1-Year values match or differ, and flag any negative-sign ambiguity or benchmark-vs-fund confusion.

CRITICAL: distinguish the FUND row from the BENCHMARK/INDEX row, and distinguish the YTD column from the 1-Year column. Capture negative signs exactly.

Use ONLY the Read tool. Do NOT open any browser tab. Do NOT write files. Return the structured object with key="${key}".`

const results = await parallel(ITEMS.map(([key, pdf]) => () =>
  agent(prompt(key, pdf), { label: `q4:${key}`, phase: 'Verify', model: 'sonnet', schema: SCHEMA })
))

return results.filter(Boolean)
