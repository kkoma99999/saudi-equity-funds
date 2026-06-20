export const meta = {
  name: 'cover-verify-099',
  description: 'Re-read chunk 099 (139001/139005) page-1 covers that failed on a credit error',
  phases: [{ title: 'Cover', detail: '1 Sonnet agent, 12 page-1 reads' }],
}

const SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['results'],
  properties: {
    results: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false,
        required: ['key', 'coverQuarter', 'coverYear', 'asOfText', 'navPerUnit', 'agrees', 'notes'],
        properties: {
          key: { type: 'string' },
          coverQuarter: { type: ['number', 'null'] },
          coverYear: { type: ['number', 'null'] },
          asOfText: { type: ['string', 'null'] },
          navPerUnit: { type: ['number', 'null'] },
          agrees: { type: 'boolean' },
          notes: { type: 'string' },
        },
      },
    },
  },
}

phase('Cover')

const prompt = `You verify the TRUE reporting period printed on Saudi equity fund fact-sheet PDF covers.

STEP 1: Read the file data/cover-chunks/chunk-099.json with the Read tool. It is a JSON array of [recordKey, pdfFilename] pairs (12 of them). recordKey looks like "139001_2024Q3" — the "2024Q3" suffix is the quarter we CURRENTLY think it is, which may be WRONG.

STEP 2: For EACH pair, read ONLY PAGE 1 of the PDF: Read data/pdfs/<pdfFilename> with the pages parameter set to "1". The PDF renders as a page image — read it visually, never grep raw bytes. If page 1 truly has no period/as-of, read page "2" as a fallback. If the exact filename errors, try with/without an "_ar" suffix, or data/pdfs/<recordKey>.pdf.

STEP 3: From the cover, determine the report's quarter and year:
- English: "First/Second/Third/Fourth Quarter", "Q1/Q2/Q3/Q4", or an as-of date.
- Arabic: الربع الأول=Q1, الربع الثاني=Q2, الربع الثالث=Q3, الربع الرابع=Q4.
- If only an as-of / valuation date is shown, infer: 31 March=Q1, 30 June=Q2, 30 September=Q3, 31 December=Q4.
- Capture asOfText verbatim. Capture navPerUnit if clearly on page 1 (else null).
- Set agrees=true ONLY if coverQuarter AND coverYear both equal the key's suffix. Otherwise agrees=false with a one-line note.
- If you cannot read the period with confidence, set coverQuarter/coverYear to null (NEVER guess).

Use ONLY the Read tool. Do NOT open any browser tab. Do NOT write any file. Return { results: [ ... ] } with one object per pair, key set exactly as given.`

const r = await agent(prompt, { label: 'cover:099', phase: 'Cover', model: 'sonnet', schema: SCHEMA })
return r
