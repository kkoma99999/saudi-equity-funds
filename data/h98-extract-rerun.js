export const meta = {
  name: 'h98-extract-rerun',
  description: 'Re-extract 13 Saudi equity funds that failed/stalled in the first pass',
  phases: [{ title: 'Extract', detail: 'one Sonnet agent per fund reads its PDFs and writes quarter JSONs' }],
}

const CODES = ["102004","102010","139001","139005","158002","158003","158005","158006","041001","003201","003214","003200","012044"]

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['code', 'quartersWritten', 'flags'],
  properties: {
    code: { type: 'string' },
    quartersWritten: { type: 'number' },
    keys: { type: 'array', items: { type: 'string' } },
    flags: { type: 'array', items: { type: 'string' } },
  },
}

phase('Extract')

const prompt = (code) => `You are an EXTRACTION worker for ONE Saudi equity mutual fund: listingCode ${code}.

The fund's quarterly fact-sheet PDFs are already downloaded locally as ENGLISH PDFs. Read them with the Read tool (they render as pages — read them visually; do NOT try to grep their bytes) and transcribe the data into per-quarter JSON files.

STEP 1 — find this fund's quarters:
Run bash: \`node -e "const m=require('./data/h98-extract-meta.json');console.log(JSON.stringify(m.filter(x=>x.code==='${code}')))"\`
That gives an array of {id (=key, e.g. ${code}_2024Q3), code, year, quarter, internalId, asOf, url, lang}. The PDF for each is at data/pdfs/<id>.pdf .

WORK EFFICIENTLY: read one PDF, extract it, write its JSON, then move to the next. Do not hold many PDFs open at once. Process them one at a time so you make steady progress.

STEP 2 — for EACH quarter, Read data/pdfs/<id>.pdf and extract these numbers from the fact sheet:
- Performance table: it has a FUND row and a BENCHMARK/INDEX row. ALWAYS use the FUND row, never the benchmark. Columns are periods like "3 Months / 6 Months / YTD / 1 Year / 3 Years / 5 Years / Since Inception". Map to:
    returnPct = the 3-Month (i.e. this quarter) return of the FUND
    ytdPct = YTD return (Fund)
    oneYearPct = 1 Year (Fund)
    threeYearPct = 3 Years (Fund)
    sinceInceptionPct = Since Inception (Fund)
  If a period column does not exist on that sheet, use null. If both cumulative and annualized are shown, use the CUMULATIVE total return. Percentages are numbers (e.g. -2.97, 8.06), keep sign.
- navPerUnit: the fund's NAV per unit / unit price (number), else null.
- holdings: the TOP 10 holdings (stocks). For each: { "nameEn": "<as printed in English>", "nameAr": null, "weightPct": <number or null> }. If holdings are shown without weights, set weightPct null. If fewer than 10 listed, list what's there. If none, [].
- allocations: { "byAsset":[...], "bySector":[...], "byGeography":[...] }, each item { "labelEn":"...", "labelAr": null, "pct": <number> }. byAsset MUST capture the equity/stocks vs cash/other split if shown. If not shown, [].
- fundSize: { "aum": <total fund size / net asset value as a number, no commas>, "currency": "SAR" } or null. (If shown in millions, multiply out.)
- inceptionDate: "YYYY-MM-DD" if shown, else null.

RULE: If any value is unclear, illegible, or you are unsure, use null. NEVER guess a number.

STEP 3 — write data/quarters/<id>.json (Write tool) with EXACTLY this shape:
{
  "listingCode": "${code}",
  "internalId": "<from meta>",
  "inceptionDate": <"YYYY-MM-DD" or null>,
  "quarter": <n>, "year": <yyyy>, "asOf": "<from meta>",
  "returnPct": <num|null>, "ytdPct": <num|null>, "oneYearPct": <num|null>,
  "threeYearPct": <num|null>, "sinceInceptionPct": <num|null>, "navPerUnit": <num|null>,
  "holdings": [ {"nameEn":"...","nameAr":null,"weightPct":<num|null>}, ... ],
  "allocations": { "byAsset":[{"labelEn":"...","labelAr":null,"pct":<num>}], "bySector":[...], "byGeography":[...] },
  "fundSize": <{"aum":<num>,"currency":"SAR"} | null>,
  "factSheetUrlEn": "<url from meta>"
}

NOTES:
- Valid JSON only, numbers not strings, no comments.
- Do NOT use any browser/chrome tool. Only Read (PDFs), Bash (meta lookup), Write (JSON).
- Some PDFs may be a monthly statement or missing the performance table — extract what's present, null the rest, note in flags.
- Process EVERY quarter for ${code}. Overwrite existing files for these keys.

Return the structured summary: code, quartersWritten, keys, flags.`

const results = await parallel(CODES.map((code) => () =>
  agent(prompt(code), { label: `extract:${code}`, phase: 'Extract', model: 'sonnet', schema: SCHEMA })
))

const ok = results.filter(Boolean)
return {
  funds: CODES.length,
  fundsReported: ok.length,
  totalQuartersWritten: ok.reduce((a, r) => a + (r.quartersWritten || 0), 0),
  flaggedFunds: ok.filter((r) => r.flags && r.flags.length).map((r) => ({ code: r.code, flags: r.flags })),
  failedAgents: CODES.length - ok.length,
}
