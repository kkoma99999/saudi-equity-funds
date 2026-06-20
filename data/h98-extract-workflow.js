export const meta = {
  name: 'h98-extract',
  description: 'Extract full quarterly history for 96 Saudi equity funds from local English fact-sheet PDFs',
  phases: [{ title: 'Extract', detail: 'one Sonnet agent per fund reads its PDFs and writes quarter JSONs' }],
}

const CODES = ["101001","101002","101004","101005","102004","102010","104002","133009","133010","135001","135002","135003","138001","139001","139005","139007","139008","154005","154006","155002","156001","157002","157003","158002","158003","158005","158006","158016","158017","158018","158023","159005","164004","165001","167003","167004","172001","177001","179001","478001","008030","004003","041001","041004","003201","004017","003219","024001","030017","030033","012023","001052","003214","001051","001014","003200","011167","012044","030034","030024","023005","001054","046786","009006","009033","011049","005032","005028","005033","045016","006026","006032","045005","045001","056001","001056","026006","045017","006013","006003","006020","059001","024017","036002","004004","001057","008040","014008","008020","008041","008043","008042","008001","008002","014015","003225"]

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['code', 'quartersWritten', 'flags'],
  properties: {
    code: { type: 'string' },
    quartersWritten: { type: 'number', description: 'number of data/quarters/<key>.json files written' },
    keys: { type: 'array', items: { type: 'string' } },
    flags: { type: 'array', items: { type: 'string' }, description: 'anything uncertain/odd; empty if clean' },
  },
}

phase('Extract')

const prompt = (code) => `You are an EXTRACTION worker for ONE Saudi equity mutual fund: listingCode ${code}.

The fund's quarterly fact-sheet PDFs are already downloaded locally as ENGLISH PDFs. Read them with the Read tool (they render as pages — read them visually; do NOT try to grep their bytes) and transcribe the data into per-quarter JSON files.

STEP 1 — find this fund's quarters:
Run bash: \`node -e "const m=require('./data/h98-extract-meta.json');console.log(JSON.stringify(m.filter(x=>x.code==='${code}')))"\`
That gives an array of {id (=key, e.g. ${code}_2024Q3), code, year, quarter, internalId, asOf, url, lang}. The PDF for each is at data/pdfs/<id>.pdf .

STEP 2 — for EACH quarter, Read data/pdfs/<id>.pdf and extract these numbers from the fact sheet:
- Performance table: it has a FUND row and a BENCHMARK/INDEX row. ALWAYS use the FUND row, never the benchmark. Columns are periods like "3 Months / 6 Months / YTD / 1 Year / 3 Years / 5 Years / Since Inception". Map to:
    returnPct = the 3-Month (i.e. this quarter) return of the FUND
    ytdPct = YTD return (Fund)
    oneYearPct = 1 Year (Fund)
    threeYearPct = 3 Years (Fund)
    sinceInceptionPct = Since Inception (Fund)
  If a period column does not exist on that sheet, use null. If both cumulative and annualized are shown, use the CUMULATIVE total return. Percentages are numbers (e.g. -2.97, 8.06), keep sign.
- navPerUnit: the fund's NAV per unit / unit price (number), else null.
- holdings: the TOP 10 holdings (stocks). For each: { "nameEn": "<as printed in English>", "nameAr": null, "weightPct": <number or null> }. If the sheet lists holdings without weights, set weightPct null. If fewer than 10 are listed, list what's there. If none, [].
- allocations: { "byAsset":[...], "bySector":[...], "byGeography":[...] }, each item { "labelEn":"...", "labelAr": null, "pct": <number> }. byAsset MUST capture the equity/stocks vs cash/other split if shown (e.g. Equity 95, Cash 5). If a breakdown isn't shown, use [].
- fundSize: { "aum": <total fund size / net asset value as a number, no commas>, "currency": "SAR" } — or null if not shown. (Watch units: if shown in millions, multiply out to the full number.)
- inceptionDate: "YYYY-MM-DD" if the sheet shows it, else null.

RULE: If any value is unclear, illegible, or you are unsure, use null. NEVER guess a number.

STEP 3 — write data/quarters/<id>.json (use the Write tool) with EXACTLY this shape:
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
- This is JSON only — no comments, valid JSON, numbers not strings.
- Do NOT use any browser/chrome tool. Only Read (PDFs), Bash (the meta lookup + checking), and Write (the JSON files).
- Some PDFs may be a monthly statement or a different document rather than a quarterly fact sheet, or may be missing the performance table — extract what is genuinely present and put null for the rest; add a note in flags.
- Process every quarter for ${code}. Overwrite any existing data/quarters/<id>.json for these keys.

Return the structured summary: code, quartersWritten (count of files you wrote), keys (the ids), and flags (notes on anything uncertain; empty array if all clean).`

const results = await parallel(CODES.map((code) => () =>
  agent(prompt(code), { label: `extract:${code}`, phase: 'Extract', model: 'sonnet', schema: SCHEMA })
))

const ok = results.filter(Boolean)
const totalQ = ok.reduce((a, r) => a + (r.quartersWritten || 0), 0)
const flagged = ok.filter((r) => r.flags && r.flags.length)
return {
  funds: CODES.length,
  fundsReported: ok.length,
  totalQuartersWritten: totalQ,
  flaggedFunds: flagged.map((r) => ({ code: r.code, flags: r.flags })),
  failedAgents: CODES.length - ok.length,
}
