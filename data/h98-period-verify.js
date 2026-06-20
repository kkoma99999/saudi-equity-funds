export const meta = {
  name: 'h98-period-verify',
  description: 'Blind re-read of suspect quarter records (ret==ytd / Q1 mismatch) to confirm true period + correct 3M/YTD',
  phases: [{ title: 'Verify', detail: 'one Sonnet agent per suspect PDF' }],
}

// [recordKey, pdfPath] — pdfPath resolved against data/pdfs/. Some records were
// re-keyed so their source PDF keeps its original download name.
const ITEMS = [
  ["003200_2025Q3", "003200_2025Q3.pdf"],
  ["009006_2024Q2", "009006_2024Q2.pdf"],
  ["012023_2024Q2", "012023_2024Q2.pdf"],
  ["012038_2024Q2", "012038_2024Q2_ar.pdf"],
  ["012044_2024Q2", "012044_2024Q2.pdf"],
  ["012047_2024Q2", "012047_2024Q2_ar.pdf"],
  ["012057_2024Q2", "012057_2024Q2_ar.pdf"],
  ["012060_2024Q2", "012060_2024Q2_ar.pdf"],
  ["012065_2024Q3", "012065_2024Q3_ar.pdf"],
  ["012066_2024Q3", "012066_2024Q3_ar.pdf"],
  ["030017_2025Q2", "030017_2025Q2.pdf"],
  ["030024_2025Q2", "030024_2025Q2.pdf"],
  ["030031_2024Q4", "030031_2024Q4_ar.pdf"],
  ["030033_2025Q2", "030033_2025Q2.pdf"],
  ["030034_2025Q2", "030034_2025Q2.pdf"],
  ["046786_2023Q3", "046786_2023Q3.pdf"],
  ["059001_2025Q3", "059001_2025Q3.pdf"],
  ["102004_2023Q2", "102004_2023Q2.pdf"],
  ["133007_2023Q4", "133007_2023Q4_ar.pdf"],
  ["155002_2022Q2", "155002_2022Q2.pdf"],
  ["157003_2025Q2", "157003_2025Q2.pdf"],
  ["158016_2025Q3", "158016_2025Q3.pdf"],
  ["158017_2025Q3", "158017_2025Q3.pdf"],
  ["158018_2025Q3", "158018_2025Q3.pdf"],
  ["164004_2023Q2", "164004_2023Q2.pdf"],
  ["009006_2025Q1", "009006_2025Q2.pdf"],
  ["009033_2025Q1", "009033_2025Q1.pdf"],
  ["012057_2026Q1", "012057_2026Q1_ar.pdf"],
  ["012060_2026Q1", "012060_ar.pdf"],
  ["101005_2024Q1", "101005_2024Q1.pdf"],
  ["135003_2026Q1", "135003_2026Q1_ar.pdf"],
  ["164004_2024Q1", "164004_2024Q1.pdf"],
  ["506001_2026Q1", "506001_2026Q1_ar.pdf"],
]

const SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['key', 'coverQuarter', 'coverYear', 'fund3MonthPct', 'fundYtdPct', 'navPerUnit', 'sheetShowsRetEqYtd', 'notes'],
  properties: {
    key: { type: 'string' },
    coverWordedPeriod: { type: 'string', description: 'the period text printed on the cover, verbatim (e.g. "Second Quarter 2024 / 30 Jun 2024" or "الربع الثاني 2024")' },
    coverQuarter: { type: ['number', 'null'], description: 'quarter number 1-4 the COVER states, null if unclear' },
    coverYear: { type: ['number', 'null'], description: 'year the COVER states, null if unclear' },
    fund3MonthPct: { type: ['number', 'null'], description: 'FUND row 3-Month (this-quarter) return %. NOT the benchmark. null if not shown/unsure.' },
    fundYtdPct: { type: ['number', 'null'], description: 'FUND row YTD (year-to-date / since start of year) return %. NOT 1-year, NOT benchmark. null if not shown/unsure.' },
    navPerUnit: { type: ['number', 'null'] },
    sheetShowsRetEqYtd: { type: 'boolean', description: 'true if the sheet itself shows the 3-month and YTD figures as equal (the Q1 signature)' },
    notes: { type: 'string' },
  },
}

phase('Verify')

const prompt = (key, pdf) => `You are a careful, ADVERSARIAL data verifier for a Saudi equity fund fact sheet.

Read the PDF at data/pdfs/${pdf} with the Read tool (it renders as page images — read visually; do NOT grep raw bytes). If that path errors, try data/pdfs/${key}.pdf or the same name with/without an "_ar" suffix.

This record is currently filed as "${key}" (the part after "_" is the quarter we THINK it is). Your job is to report what the PDF ACTUALLY says — do not assume the filename is right.

Report precisely (use null whenever you are not sure — NEVER guess a number):
- coverWordedPeriod: the reporting-period text printed on the cover/header, verbatim (English or Arabic).
- coverQuarter (1-4) and coverYear: the quarter & year the COVER actually states. Map Arabic: الربع الأول=Q1, الثاني=Q2, الثالث=Q3, الرابع=Q4. If the cover only gives an as-of date, infer the quarter from it (31 Mar=Q1, 30 Jun=Q2, 30 Sep=Q3, 31 Dec=Q4).
- fund3MonthPct: the FUND row's "3 Months" / "٣ أشهر" return. Use the FUND row, NOT the benchmark/index row. null if only YTD is shown.
- fundYtdPct: the FUND row's "YTD" / "منذ بداية العام" (since start of year) return. CRITICAL: do NOT confuse this with the 1-year ("سنة"/"1 Year") column — they are different. null if not clearly shown.
- navPerUnit: NAV per unit.
- sheetShowsRetEqYtd: true if the 3-month and YTD figures printed on the sheet are equal.
- notes: anything notable (cover period disagrees with the filename, YTD column ambiguous, benchmark vs fund confusion, AR-only, etc.).

Use ONLY the Read tool. Do NOT open any browser tab. Do NOT write files. Return the structured object with key="${key}".`

const results = await parallel(ITEMS.map(([key, pdf]) => () =>
  agent(prompt(key, pdf), { label: `verify:${key}`, phase: 'Verify', model: 'sonnet', schema: SCHEMA })
))

return results.filter(Boolean)
