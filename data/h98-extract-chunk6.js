export const meta = {
  name: 'h98-extract-chunk6',
  description: 'Re-extract 6 large funds in small quarter-chunks to stay within standard context',
  phases: [{ title: 'Extract', detail: 'one Sonnet agent per ≤5-quarter chunk' }],
}

const CHUNKS = [
  {code:"139001",keys:["139001_2025Q4","139001_2025Q3","139001_2025Q2","139001_2025Q1","139001_2024Q4"]},
  {code:"139001",keys:["139001_2024Q3","139001_2024Q2","139001_2024Q1","139001_2023Q4","139001_2023Q3"]},
  {code:"139001",keys:["139001_2023Q2","139001_2023Q1","139001_2022Q4","139001_2022Q3","139001_2022Q2"]},
  {code:"139005",keys:["139005_2025Q4","139005_2025Q3","139005_2025Q2","139005_2025Q1","139005_2024Q4"]},
  {code:"139005",keys:["139005_2024Q3","139005_2024Q2","139005_2024Q1","139005_2023Q4","139005_2023Q3"]},
  {code:"139005",keys:["139005_2023Q2","139005_2023Q1","139005_2022Q4","139005_2022Q3","139005_2022Q2"]},
  {code:"158002",keys:["158002_2025Q4","158002_2025Q3","158002_2025Q2","158002_2025Q1","158002_2024Q4"]},
  {code:"158002",keys:["158002_2024Q3","158002_2024Q2","158002_2024Q1","158002_2023Q4","158002_2023Q3"]},
  {code:"158002",keys:["158002_2023Q2","158002_2023Q1","158002_2022Q4","158002_2022Q3","158002_2022Q2"]},
  {code:"158003",keys:["158003_2025Q4","158003_2025Q3","158003_2025Q2","158003_2025Q1","158003_2024Q4"]},
  {code:"158003",keys:["158003_2024Q3","158003_2024Q2","158003_2024Q1","158003_2023Q4","158003_2023Q3"]},
  {code:"158003",keys:["158003_2023Q2","158003_2023Q1","158003_2022Q4","158003_2022Q3","158003_2022Q2"]},
  {code:"158005",keys:["158005_2025Q4","158005_2025Q3","158005_2025Q2","158005_2025Q1","158005_2024Q4"]},
  {code:"158005",keys:["158005_2024Q3","158005_2024Q2","158005_2024Q1","158005_2023Q4","158005_2023Q3"]},
  {code:"158005",keys:["158005_2023Q2","158005_2023Q1","158005_2022Q4","158005_2022Q3","158005_2022Q2"]},
  {code:"158006",keys:["158006_2025Q4","158006_2025Q3","158006_2025Q2","158006_2025Q1","158006_2024Q4"]},
  {code:"158006",keys:["158006_2024Q3","158006_2024Q2","158006_2024Q1","158006_2023Q4","158006_2023Q3"]},
  {code:"158006",keys:["158006_2023Q2","158006_2023Q1","158006_2022Q4","158006_2022Q3","158006_2022Q2"]},
]

const SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['code', 'quartersWritten', 'flags'],
  properties: {
    code: { type: 'string' }, quartersWritten: { type: 'number' },
    keys: { type: 'array', items: { type: 'string' } },
    flags: { type: 'array', items: { type: 'string' } },
  },
}

phase('Extract')

const prompt = (code, keys) => `You are an EXTRACTION worker for Saudi equity fund ${code}. Process ONLY these quarters: ${keys.join(", ")}.

For each key above, the meta record is in data/h98-extract-meta.json (find the object whose id === the key) — it has {year, quarter, internalId, asOf, url}. The PDF is at data/pdfs/<key>.pdf (ENGLISH fact sheet; read it with the Read tool as rendered pages, one at a time, do NOT grep bytes).

Work one PDF at a time: read it, extract, Write its JSON, next.

Extract from each fact sheet:
- Performance table FUND row (never the benchmark/index row). Columns are periods (3 Months / YTD / 1 Year / 3 Years / Since Inception, etc):
    returnPct = 3-Month (this quarter) return of the Fund
    ytdPct = YTD (Fund); oneYearPct = 1 Year (Fund); threeYearPct = 3 Years (Fund); sinceInceptionPct = Since Inception (Fund)
  Missing column -> null. Prefer CUMULATIVE over annualized. Numbers with sign (e.g. -2.97).
- navPerUnit: fund NAV/unit price (number) or null.
- holdings: top 10 [{ "nameEn":"...", "nameAr":null, "weightPct":<num|null> }]. No weights shown -> weightPct null. None -> [].
- allocations: { "byAsset":[{labelEn,labelAr:null,pct}], "bySector":[...], "byGeography":[...] }. byAsset must capture equity-vs-cash split if shown; else [].
- fundSize: {"aum":<num no commas>,"currency":"SAR"} or null (scale millions out).
- inceptionDate: "YYYY-MM-DD" or null.

RULE: unsure/illegible -> null, never guess.

Write data/quarters/<key>.json with this exact shape (valid JSON, numbers not strings):
{"listingCode":"${code}","internalId":"<meta>","inceptionDate":<...|null>,"quarter":<n>,"year":<yyyy>,"asOf":"<meta>","returnPct":<num|null>,"ytdPct":<num|null>,"oneYearPct":<num|null>,"threeYearPct":<num|null>,"sinceInceptionPct":<num|null>,"navPerUnit":<num|null>,"holdings":[...],"allocations":{"byAsset":[...],"bySector":[...],"byGeography":[...]},"fundSize":<...|null>,"factSheetUrlEn":"<meta url>"}

Only use Read, Bash, Write. No browser tools. Process every key listed. Return: code, quartersWritten, keys, flags.`

const results = await parallel(CHUNKS.map((c) => () =>
  agent(prompt(c.code, c.keys), { label: `extract:${c.code}:${c.keys[0].split("_")[1]}`, phase: 'Extract', model: 'sonnet', schema: SCHEMA })
))

const ok = results.filter(Boolean)
return {
  chunks: CHUNKS.length,
  chunksReported: ok.length,
  totalQuartersWritten: ok.reduce((a, r) => a + (r.quartersWritten || 0), 0),
  flagged: ok.filter((r) => r.flags && r.flags.length).map((r) => ({ code: r.code, flags: r.flags })),
  failedAgents: CHUNKS.length - ok.length,
}
