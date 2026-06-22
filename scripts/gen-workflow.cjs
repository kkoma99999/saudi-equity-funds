/* Emit the backfill extraction+verify workflow with the worklist embedded. */
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const work = JSON.parse(fs.readFileSync(path.join(root, 'data/_worklist_slim.json'), 'utf8'));

const script = `export const meta = {
  name: 'backfill-quarters',
  description: 'Extract 70 missing fund quarter fact sheets (Arabic PDFs) and double-check each',
  phases: [
    { title: 'Extract', detail: 'one Sonnet agent per missing quarter reads its PDF and writes the record' },
    { title: 'Verify', detail: 'an independent Sonnet agent re-reads the PDF and checks the written record' },
  ],
}

const ROOT = 'D:/Saudi_funds'
const WORK = ${JSON.stringify(work)}
const PERIOD_END = { 1: '03-31', 2: '06-30', 3: '09-30', 4: '12-31' }

const EXTRACT_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['key', 'periodMatch', 'periodSeen', 'written', 'returnPct', 'navPerUnit', 'holdingsCount', 'weightsPrinted', 'note'],
  properties: {
    key: { type: 'string' },
    periodMatch: { type: 'boolean' },
    periodSeen: { type: 'string' },
    written: { type: 'boolean' },
    returnPct: { type: ['number', 'null'] },
    navPerUnit: { type: ['number', 'null'] },
    holdingsCount: { type: 'integer' },
    weightsPrinted: { type: 'boolean' },
    note: { type: 'string' },
  },
}

const VERIFY_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['key', 'verdict', 'severity', 'issues'],
  properties: {
    key: { type: 'string' },
    verdict: { type: 'string', enum: ['ok', 'mismatch', 'period-mismatch', 'not-written'] },
    severity: { type: 'string', enum: ['none', 'minor', 'major'] },
    issues: { type: 'array', items: { type: 'string' } },
  },
}

function extractPrompt(it) {
  const asOf = it.year + '-' + PERIOD_END[it.quarter]
  return [
    'You extract data from a Saudi mutual-fund quarterly fact sheet (Arabic PDF) and WRITE one JSON record.',
    '',
    'Fund: ' + it.nameEn + '  (listingCode ' + it.code + ', internalId ' + it.internalId + ')',
    'Target period: Q' + it.quarter + ' ' + it.year + '  (quarter ends ' + asOf + ')',
    'PDF (already downloaded): ' + ROOT + '/' + it.pdf,
    'Write the record to: ' + ROOT + '/' + it.out,
    '',
    'STEP 1 - Read the PDF with the Read tool (it renders pages as images). If Read fails, report written=false, periodMatch=false, note the error, and STOP.',
    '',
    'STEP 2 - VERIFY THE PERIOD. Find the reporting period / "as of" date printed on the sheet. It must correspond to Q' + it.quarter + ' ' + it.year + ' (quarter end ' + asOf + '). If the document is clearly a DIFFERENT quarter/year, set periodMatch=false, do NOT write the file, put the period you saw in periodSeen, and STOP.',
    '',
    'STEP 3 - If the period matches, extract these (numbers are PERCENT POINTS, e.g. -11.79; Western digits):',
    '- returnPct: the 3-month / quarterly return from the performance table (null if not printed)',
    '- ytdPct, oneYearPct, threeYearPct, sinceInceptionPct: those period returns (null if absent)',
    '- navPerUnit: NAV per unit (null if absent)',
    '- fundSize aum: fund size / net asset value in SAR (null if absent)',
    '- holdings: the listed top holdings (up to 10). For each: nameAr (Arabic, exactly as printed), nameEn (ONLY if an English name is printed, else null), weightPct.',
    '  CRITICAL RULE (if in doubt, null): set weightPct to the PRINTED number only. If a holding has no printed weight (e.g. only an unlabeled bar chart), set weightPct to null - do NOT estimate from bar size. Set weightsPrinted accordingly.',
    '- allocations: byAsset, bySector, byGeography, each an array of {labelEn, labelAr, pct} from labeled charts/tables (empty array if not shown).',
    '',
    'STEP 4 - WRITE the file at the exact path above as JSON with EXACTLY these keys in this order:',
    '{',
    '  "listingCode": ' + JSON.stringify(it.code) + ',',
    '  "internalId": ' + JSON.stringify(it.internalId) + ',',
    '  "inceptionDate": ' + JSON.stringify(it.inceptionDate) + ',',
    '  "quarter": ' + it.quarter + ',',
    '  "year": ' + it.year + ',',
    '  "asOf": ' + JSON.stringify(asOf) + ',',
    '  "returnPct": <num|null>, "ytdPct": <num|null>, "oneYearPct": <num|null>, "threeYearPct": <num|null>, "sinceInceptionPct": <num|null>,',
    '  "navPerUnit": <num|null>,',
    '  "holdings": [ { "nameEn": <str|null>, "nameAr": <str>, "weightPct": <num|null> }, ... ],',
    '  "allocations": { "byAsset": [ {"labelEn":"..","labelAr":"..","pct":0} ], "bySector": [...], "byGeography": [...] },',
    '  "fundSize": { "aum": <num|null>, "currency": "SAR" },',
    '  "factSheetUrlAr": ' + JSON.stringify(it.factSheetUrlAr),
    '}',
    'Keep listingCode, internalId, inceptionDate, quarter, year, asOf, factSheetUrlAr EXACTLY as given. (If the given inceptionDate is null and the PDF prints one, you may fill it.)',
    '',
    'Return the structured result. written=true only if you actually wrote the file.',
  ].join('\\n')
}

function verifyPrompt(it) {
  return [
    'You are an INDEPENDENT auditor double-checking an extracted fund-quarter record against its source PDF.',
    '',
    'Fund ' + it.code + ' (' + it.nameEn + '), target period Q' + it.quarter + ' ' + it.year + '.',
    'Source PDF: ' + ROOT + '/' + it.pdf,
    'Record file: ' + ROOT + '/' + it.out,
    '',
    '1. Read the PDF yourself and independently note: reporting period, quarterly return, NAV/unit, top holdings + weights.',
    '2. Read the written JSON file.',
    '3. Compare. Flag a problem if ANY is true:',
    '   - file missing / invalid JSON -> verdict "not-written"',
    '   - PDF period does not match Q' + it.quarter + ' ' + it.year + ' -> verdict "period-mismatch"',
    '   - returnPct/navPerUnit/ytdPct or a holding weight disagrees with the PDF beyond rounding (>0.2pt returns, >1% rel NAV) -> "mismatch"',
    '   - holdings names/order clearly wrong, or a weight invented where the PDF shows no number -> "mismatch"',
    'If all agrees (allowing rounding and null where the PDF omits a value), verdict "ok".',
    'severity: "major" for period-mismatch/not-written/wrong returns or NAV; "minor" for small holding/allocation discrepancies; "none" if ok.',
    'List concrete issues (field: file-value vs pdf-value), terse.',
  ].join('\\n')
}

const results = await pipeline(
  WORK,
  (it) => agent(extractPrompt(it), { label: 'extract:' + it.key, phase: 'Extract', schema: EXTRACT_SCHEMA, model: 'sonnet' }),
  (ex, it) => agent(verifyPrompt(it), { label: 'verify:' + it.key, phase: 'Verify', schema: VERIFY_SCHEMA, model: 'sonnet' })
    .then((v) => ({ extract: ex, verify: v })),
)

const flat = results.filter(Boolean)
const problems = flat.filter((r) => !r.verify || r.verify.verdict !== 'ok' || (r.extract && !r.extract.periodMatch))
log('Done: ' + flat.length + ' processed, ' + problems.length + ' need review')
return {
  total: flat.length,
  okCount: flat.filter((r) => r.verify && r.verify.verdict === 'ok').length,
  problems: problems.map((r) => ({ key: r.extract && r.extract.key, verdict: r.verify && r.verify.verdict, severity: r.verify && r.verify.severity, periodSeen: r.extract && r.extract.periodSeen, issues: r.verify && r.verify.issues, note: r.extract && r.extract.note })),
  weightsNullKeys: flat.filter((r) => r.extract && !r.extract.weightsPrinted).map((r) => r.extract.key),
}
`;

fs.writeFileSync(path.join(root, 'scripts/backfill.workflow.js'), script);
console.log('Wrote scripts/backfill.workflow.js (' + script.length + ' bytes, ' + work.length + ' items)');
