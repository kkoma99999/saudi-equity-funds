export const meta = {
  name: 'ms-holdings-fix',
  description: 'Re-read Morgan Stanley (046786) holdings for all quarters, capturing printed weights',
  phases: [{ title: 'Extract', detail: 'one Opus agent per quarter re-reads holdings + weights' }],
}

const ROOT = 'D:/Saudi_funds'
const QUARTERS = ['2022Q2','2022Q3','2022Q4','2023Q1','2023Q2','2023Q3','2023Q4','2024Q1','2024Q2','2024Q3','2024Q4','2025Q1','2025Q2','2025Q3','2025Q4']

const SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['key', 'periodOk', 'periodSeen', 'weightsPrinted', 'holdings', 'note'],
  properties: {
    key: { type: 'string' },
    periodOk: { type: 'boolean' },
    periodSeen: { type: 'string' },
    weightsPrinted: { type: 'boolean', description: 'true if per-holding % are printed as numbers (table or labeled chart); false if only an unlabeled bar chart' },
    holdings: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false,
        required: ['nameAr', 'nameEn', 'weightPct'],
        properties: {
          nameAr: { type: 'string' },
          nameEn: { type: ['string', 'null'] },
          weightPct: { type: ['number', 'null'] },
        },
      },
    },
    note: { type: 'string' },
  },
}

function prompt(q) {
  const [y, qq] = [q.slice(0, 4), q.slice(5)]
  return [
    'Read this Arabic fact-sheet PDF carefully (zoom into images): ' + ROOT + '/data/pdfs/backfill/046786_' + q + '_ar.pdf',
    'Fund: Morgan Stanley Saudi Equity Fund (046786). Target period: ' + qq + ' ' + y + '.',
    '',
    '1. Confirm the reporting period printed on the sheet matches ' + qq + ' ' + y + ' (set periodOk + periodSeen).',
    '2. Find the top-10 holdings / largest investments ("أكبر استثمارات" / "أكبر عشرة استثمارات").',
    '   These sheets changed format over time: OLDER ones show holdings as an UNLABELED bar chart (no numbers); NEWER ones print the percentage for each holding (a labeled chart or a table).',
    '3. For each holding return: nameAr (Arabic exactly as printed), nameEn (English ONLY if the PDF prints it, else null), weightPct.',
    '   weightPct RULE: record the PRINTED number only. If the holding weights are an unlabeled bar chart with NO numeric labels, set every weightPct to null and weightsPrinted=false. NEVER estimate from bar height. If numbers ARE printed, read them exactly and set weightsPrinted=true.',
    'Return the structured result only. Do not write any files.',
  ].join('\\n')
}

const results = await parallel(
  QUARTERS.map((q) => () => agent(prompt(q), { label: 'ms:' + q, phase: 'Extract', schema: SCHEMA, model: 'opus' }))
)

const flat = results.filter(Boolean)
log('Done: ' + flat.length + '/15; with printed weights: ' + flat.filter((r) => r.weightsPrinted).length)
return {
  results: flat.map((r) => ({ key: r.key, periodOk: r.periodOk, periodSeen: r.periodSeen, weightsPrinted: r.weightsPrinted, holdingsCount: r.holdings.length, holdings: r.holdings, note: r.note })),
}
