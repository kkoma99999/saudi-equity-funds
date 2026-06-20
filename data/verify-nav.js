export const meta = {
  name: 'verify-nav',
  description: 'Re-read NAV-per-unit for share-class records whose stored NAV is suspected cross-contaminated/corrupt',
  phases: [{ title: 'NAV', detail: 'Sonnet agents, page-1 NAV + units note' }],
}

// [recordKey, pdfFilename, storedNav, expectNote]
const ITEMS = [
  ['030003_2025Q3', '030003_2025Q3_ar.pdf', 448.3077, 'stored 448.31 suspected to belong to share-class 030017; 030003 own chain implies ~1097'],
  ['030017_2025Q3', '030017_2025Q3.pdf',    448.3077, 'cross-check: 448.31 expected CORRECT for 030017 (flows into Q4 414.19)'],
  ['030017_2026Q1', '030017_2026Q1_ar.pdf', 1061.1317,'stored 1061.13 suspected to belong to 030003; twin 030024 shows ~435.98'],
  ['158002_2026Q1', '158002_2026Q1_ar.pdf', 9.8564,   'stored 9.8564 suspect; own chain 25.83 x(1+2.63%)=~26.5'],
  ['158023_2026Q1', '158023_2026Q1_ar.pdf', 9.8564,   'stored 9.8564 suspect; own chain 25.83 x(1+2.63%)=~26.5'],
  ['158003_2025Q2', '158003_2025Q2.pdf',    10.6262,  'confirm 10.63: real unit split from 29.61 or corruption? look for change-in-units note'],
]

const SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['key', 'asOfText', 'navPerUnit', 'returnPct', 'unitsNote', 'notes'],
  properties: {
    key: { type: 'string' },
    asOfText: { type: ['string', 'null'], description: 'period / valuation date printed on the sheet, verbatim' },
    navPerUnit: { type: ['number', 'null'], description: 'NAV per unit (سعر الوحدة / صافي قيمة الأصول للوحدة). EXACT number as printed. null if not clearly readable.' },
    returnPct: { type: ['number', 'null'], description: 'FUND row 3-month / this-quarter return %, for continuity cross-check. null if unsure.' },
    unitsNote: { type: 'string', description: 'state whether the sheet mentions a unit split / re-denomination / change in number of units, and the total fund size/AUM if shown' },
    notes: { type: 'string' },
  },
}

phase('NAV')

const prompt = (key, pdf, stored, hint) => `You are a careful, ADVERSARIAL verifier reading a Saudi equity fund fact sheet. Your single most important job: report the EXACT NAV per unit printed on the sheet.

Read data/pdfs/${pdf} with the Read tool (it renders as page images — read visually; do NOT grep raw bytes). If that path errors, try data/pdfs/${key}.pdf, or the same name with/without an "_ar" suffix. The NAV per unit may be labelled "NAV per unit", "Unit price", "سعر الوحدة", or "صافي قيمة الأصول للوحدة". Check page 1 first; if needed check page 2.

Context (do NOT let this bias your reading — report what you actually see): our stored NAV for this record is ${stored}. Reason for re-check: ${hint}.

Report (use null whenever unsure — NEVER guess a number; capture decimals exactly):
- asOfText: the period / valuation / as-of date printed, verbatim.
- navPerUnit: the EXACT NAV per unit as printed (all decimals).
- returnPct: the FUND row 3-month / this-quarter return % (NOT benchmark), for a continuity cross-check.
- unitsNote: does the sheet mention a unit split, re-denomination, or change in the number of units? Report the total fund size / AUM if shown.
- notes: anything ambiguous; whether the printed NAV matches or differs from the stored ${stored}.

Use ONLY the Read tool. Do NOT open any browser tab. Do NOT write any file. Return the structured object with key="${key}".`

const results = await parallel(ITEMS.map(([key, pdf, stored, hint]) => () =>
  agent(prompt(key, pdf, stored, hint), { label: `nav:${key}`, phase: 'NAV', model: 'sonnet', schema: SCHEMA })
))

return results.filter(Boolean)
