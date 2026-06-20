export const meta = {
  name: 'verify-nav2',
  description: 'Re-read NAV + full performance row for records whose NAV/return contradicts neighbours, with share-class awareness to tell class-mixing from real corruption',
  phases: [{ title: 'NAV2', detail: 'Sonnet agents, NAV + all share classes + perf row' }],
}

// [recordKey, pdfFilename, storedNav, storedRet, hint]
const ITEMS = [
  ['006013_2023Q3', '006013_2023Q3.pdf', 231.4714, -1.35, 'stored nav 231.47 does not fit either neighbour (Q2 165.74, Q4 195.48 implies ~163.5). Likely misread or a one-off class jump.'],
  ['006013_2023Q4', '006013_2023Q4.pdf', 195.4815, 19.56, 'cross-check nav 195.48 (should follow ~163.5).'],
  ['014008_2023Q4', '014008_2023Q4.pdf', 1.919,   10.1,  'stored nav 1.919 contradicts ret +10.1 (Q3 1.9913 -> ~2.192, and Q1-2024 2.24 fits 2.192).'],
  ['006003_2022Q4', '006003_2022Q4.pdf', 324.88,  -6.32, 'stored nav 324.88 is an EXACT duplicate of Q3; ret -6.32 implies ~304.3 (Q1-2023 315.65 fits 304.3).'],
  ['009006_2025Q4', '009006_2025Q4.pdf', 172.92,   6.3,  'RETURN suspect: nav 172.92 fits neighbours, but ret +6.3 contradicts nav drop 191.26->172.92; ytd chain implies ret ~ -9.6. Read the FUND 3-month return precisely.'],
  ['011049_2024Q3', '011049_2024Q3.pdf', 2.45,    -5.6,  'nav rose 2.41->2.45 but ret -5.6. Check class-mixing vs real value.'],
  ['158016_2026Q1', '158016_2026Q1_ar.pdf', 9.0678, -1.61,'nav rose 8.712->9.0678 but ret -1.61. Likely multi-class (GIB). Report all share-class NAVs.'],
  ['009033_2025Q3', '009033_2025Q3.pdf', 20.94,   -3.46, 'nav rose 20.57->20.94 but ret -3.46. Check class-mixing vs real value.'],
  ['138001_2025Q1', '138001_2025Q1.pdf', 18.73,    0.99, 'nav dropped 19.7454->18.73 but ret +0.99. Check distribution / class / value.'],
  ['135003_2025Q4', '135003_2025Q4.pdf', 13.5095, -8.66, 'nav dropped only -2.2% but ret -8.66. Check distribution / class / value.'],
]

const SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['key', 'asOfText', 'navPerUnit', 'fundQuarterPct', 'fundYtdPct', 'shareClasses', 'notes'],
  properties: {
    key: { type: 'string' },
    asOfText: { type: ['string', 'null'], description: 'period / valuation date printed, verbatim' },
    navPerUnit: { type: ['number', 'null'], description: 'the PRIMARY / single NAV per unit shown for the fund. If the fund is multi-class, this is the FIRST/main class price box. EXACT as printed. null if not clearly readable.' },
    fundQuarterPct: { type: ['number', 'null'], description: 'FUND row 3-month / this-quarter return % (NOT benchmark). null if unsure.' },
    fundYtdPct: { type: ['number', 'null'], description: 'FUND row YTD return %. null if unsure.' },
    shareClasses: {
      type: 'array',
      description: 'If the sheet shows MULTIPLE unit/share classes, list each: {name, nav}. Empty array if single-class.',
      items: {
        type: 'object', additionalProperties: false,
        required: ['name', 'nav'],
        properties: { name: { type: 'string' }, nav: { type: ['number', 'null'] } },
      },
    },
    notes: { type: 'string', description: 'whether printed NAV/return matches stored; whether single- or multi-class; any sign/column ambiguity' },
  },
}

phase('NAV2')

const prompt = (key, pdf, stored, storedRet, hint) => `You are a careful, ADVERSARIAL verifier reading a Saudi equity fund fact sheet. Report EXACTLY what is printed — never guess.

Read data/pdfs/${pdf} with the Read tool (it renders as page images — read visually; do NOT grep raw bytes). If that path errors, try data/pdfs/${key}.pdf or the same name with/without an "_ar" suffix. Check page 1; also check the price/units box and the performance table (often page 2-4).

Context (do NOT let this bias you — report what you SEE): stored nav=${stored}, stored 3-month return=${storedRet}. Reason for re-check: ${hint}

IMPORTANT — many of these funds are MULTI-CLASS (e.g. "Class A/B/C", "فئة أ/ب/ج"), where EACH class has its OWN different NAV per unit but nearly identical returns. If you see multiple unit classes, list ALL of them in shareClasses with each class name and its NAV. This distinguishes legitimate per-class price differences from a real data error.

Report (use null whenever unsure — capture all decimals and MINUS signs exactly):
- asOfText: period / valuation date printed, verbatim.
- navPerUnit: the primary NAV per unit (first/main class if multi-class).
- fundQuarterPct: FUND row 3-month / this-quarter return (NOT benchmark).
- fundYtdPct: FUND row YTD return.
- shareClasses: every unit class with its NAV (empty array if single-class).
- notes: does the printed NAV and return match the stored values? single- or multi-class? any column/sign ambiguity?

Use ONLY the Read tool. Do NOT open any browser tab. Do NOT write any file. Return the structured object with key="${key}".`

const results = await parallel(ITEMS.map(([key, pdf, stored, storedRet, hint]) => () =>
  agent(prompt(key, pdf, stored, storedRet, hint), { label: `nav2:${key}`, phase: 'NAV2', model: 'sonnet', schema: SCHEMA })
))

return results.filter(Boolean)
