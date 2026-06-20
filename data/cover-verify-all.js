export const meta = {
  name: 'cover-verify-all',
  description: 'Read page 1 of every record PDF to capture the TRUE cover quarter/year (re-keying source of truth)',
  phases: [{ title: 'Cover', detail: '120 Sonnet agents, 12 page-1 reads each' }],
}

// 120 chunk files live at data/cover-chunks/chunk-NNN.json, each a JSON array of
// [recordKey, pdfFilename]. Agents read their own chunk to avoid huge inline prompts.
const CHUNKS = Array.from({ length: 120 }, (_, i) => String(i).padStart(3, '0'))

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
          key: { type: 'string', description: 'the recordKey, exactly as given' },
          coverQuarter: { type: ['number', 'null'], description: 'quarter 1-4 the COVER actually states (or inferred from the as-of date). null if truly unreadable.' },
          coverYear: { type: ['number', 'null'], description: 'year the COVER actually states. null if unreadable.' },
          asOfText: { type: ['string', 'null'], description: 'the period / as-of text printed on the cover, verbatim (e.g. "Q2 2024", "30 June 2024", "الربع الثاني 2024", "كما في 30 يونيو 2024")' },
          navPerUnit: { type: ['number', 'null'], description: 'NAV per unit if clearly shown on page 1, else null' },
          agrees: { type: 'boolean', description: 'true if coverQuarter+coverYear MATCH the quarter/year embedded in the recordKey (the part after the underscore, e.g. 2024Q2)' },
          notes: { type: 'string', description: 'short note ONLY when agrees=false or something is odd; else empty string' },
        },
      },
    },
  },
}

phase('Cover')

const prompt = (chunk) => `You verify the TRUE reporting period printed on Saudi equity fund fact-sheet PDF covers.

STEP 1: Read the file data/cover-chunks/chunk-${chunk}.json with the Read tool. It is a JSON array of [recordKey, pdfFilename] pairs (about 12 of them). recordKey looks like "012044_2024Q2" — the "2024Q2" suffix is the quarter we CURRENTLY think it is, which may be WRONG.

STEP 2: For EACH pair, read ONLY PAGE 1 of the PDF: Read data/pdfs/<pdfFilename> with the pages parameter set to "1". The PDF renders as a page image — read it visually, never grep raw bytes. If page 1 truly has no period/as-of, read page "2" as a fallback, but page 1 almost always carries it. If the exact filename errors, try the same name with or without an "_ar" suffix, or data/pdfs/<recordKey>.pdf.

STEP 3: From the cover, determine the report's quarter and year:
- English: "First/Second/Third/Fourth Quarter", "Q1/Q2/Q3/Q4", or an as-of date.
- Arabic: الربع الأول=Q1, الربع الثاني=Q2, الربع الثالث=Q3, الربع الرابع=Q4.
- If only an as-of / valuation date is shown, infer: 31 March=Q1, 30 June=Q2, 30 September=Q3, 31 December=Q4.
- Capture asOfText verbatim. Capture navPerUnit if it's clearly on page 1 (else null).
- Set agrees=true ONLY if your coverQuarter AND coverYear both equal the key's suffix (e.g. key "..._2024Q2" => coverQuarter 2, coverYear 2024). Otherwise agrees=false and put a one-line note like "cover says Q1 2024, keyed Q2 2024".
- If you cannot read the period with confidence, set coverQuarter/coverYear to null (NEVER guess) and note why.

Use ONLY the Read tool. Do NOT open any browser tab. Do NOT write any file. Return { results: [ ... ] } with one object per pair, key set exactly as given. Process all pairs in your chunk.`

const results = await parallel(CHUNKS.map((chunk) => () =>
  agent(prompt(chunk), { label: `cover:${chunk}`, phase: 'Cover', model: 'sonnet', schema: SCHEMA })
))

const flat = []
for (const r of results) {
  if (r && Array.isArray(r.results)) flat.push(...r.results)
}
const disagree = flat.filter((x) => x && x.agrees === false)
log(`cover-verify: ${flat.length} records read, ${disagree.length} disagree with current key`)
return { total: flat.length, disagree: disagree.length, all: flat }
