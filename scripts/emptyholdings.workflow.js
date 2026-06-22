export const meta = {
  name: 'empty-holdings-extract',
  description: 'Extract full holdings (+allocations) for 66 fund-quarters whose holdings were never extracted',
  phases: [{ title: 'Extract', detail: 'one Opus agent per record reads its fact sheet' }],
}

const ROOT = 'D:/Saudi_funds'
const WORK = [{"key":"004004_2022Q3","year":2022,"quarter":3,"pdf":"data/pdfs/004004_2022Q3.pdf","hasAlloc":false},{"key":"012065_2024Q3","year":2024,"quarter":3,"pdf":"data/pdfs/012065_2024Q3_ar.pdf","hasAlloc":false},{"key":"012066_2024Q3","year":2024,"quarter":3,"pdf":"data/pdfs/012066_2024Q3_ar.pdf","hasAlloc":false},{"key":"014008_2022Q2","year":2022,"quarter":2,"pdf":"data/pdfs/014008_2022Q2.pdf","hasAlloc":false},{"key":"014008_2022Q3","year":2022,"quarter":3,"pdf":"data/pdfs/014008_2022Q3.pdf","hasAlloc":false},{"key":"014008_2022Q4","year":2022,"quarter":4,"pdf":"data/pdfs/014008_2022Q4.pdf","hasAlloc":false},{"key":"014008_2023Q1","year":2023,"quarter":1,"pdf":"data/pdfs/014008_2023Q1.pdf","hasAlloc":false},{"key":"014008_2023Q2","year":2023,"quarter":2,"pdf":"data/pdfs/014008_2023Q2.pdf","hasAlloc":false},{"key":"014008_2023Q3","year":2023,"quarter":3,"pdf":"data/pdfs/014008_2023Q3.pdf","hasAlloc":false},{"key":"014008_2023Q4","year":2023,"quarter":4,"pdf":"data/pdfs/014008_2023Q4.pdf","hasAlloc":false},{"key":"014008_2024Q1","year":2024,"quarter":1,"pdf":"data/pdfs/014008_2024Q1.pdf","hasAlloc":false},{"key":"014008_2024Q2","year":2024,"quarter":2,"pdf":"data/pdfs/014008_2024Q2.pdf","hasAlloc":false},{"key":"014008_2024Q3","year":2024,"quarter":3,"pdf":"data/pdfs/014008_2024Q3.pdf","hasAlloc":false},{"key":"014008_2024Q4","year":2024,"quarter":4,"pdf":"data/pdfs/014008_2024Q4.pdf","hasAlloc":false},{"key":"014008_2025Q1","year":2025,"quarter":1,"pdf":"data/pdfs/014008_2025Q1.pdf","hasAlloc":false},{"key":"014008_2025Q2","year":2025,"quarter":2,"pdf":"data/pdfs/014008_2025Q2.pdf","hasAlloc":false},{"key":"014008_2025Q3","year":2025,"quarter":3,"pdf":"data/pdfs/014008_2025Q3.pdf","hasAlloc":false},{"key":"014008_2025Q4","year":2025,"quarter":4,"pdf":"data/pdfs/014008_2025Q4.pdf","hasAlloc":false},{"key":"014015_2023Q1","year":2023,"quarter":1,"pdf":"data/pdfs/014015_2023Q1.pdf","hasAlloc":false},{"key":"014015_2023Q2","year":2023,"quarter":2,"pdf":"data/pdfs/014015_2023Q2.pdf","hasAlloc":false},{"key":"014015_2023Q3","year":2023,"quarter":3,"pdf":"data/pdfs/014015_2023Q3.pdf","hasAlloc":false},{"key":"014015_2023Q4","year":2023,"quarter":4,"pdf":"data/pdfs/014015_2023Q4.pdf","hasAlloc":false},{"key":"014015_2024Q1","year":2024,"quarter":1,"pdf":"data/pdfs/014015_2024Q1.pdf","hasAlloc":false},{"key":"014015_2024Q2","year":2024,"quarter":2,"pdf":"data/pdfs/014015_2024Q2.pdf","hasAlloc":false},{"key":"014015_2024Q3","year":2024,"quarter":3,"pdf":"data/pdfs/014015_2024Q3.pdf","hasAlloc":false},{"key":"014015_2024Q4","year":2024,"quarter":4,"pdf":"data/pdfs/014015_2024Q4.pdf","hasAlloc":false},{"key":"014015_2025Q1","year":2025,"quarter":1,"pdf":"data/pdfs/014015_2025Q1.pdf","hasAlloc":false},{"key":"014015_2025Q2","year":2025,"quarter":2,"pdf":"data/pdfs/014015_2025Q2.pdf","hasAlloc":false},{"key":"014015_2025Q3","year":2025,"quarter":3,"pdf":"data/pdfs/014015_2025Q3.pdf","hasAlloc":false},{"key":"014015_2025Q4","year":2025,"quarter":4,"pdf":"data/pdfs/014015_2025Q4.pdf","hasAlloc":false},{"key":"024017_2024Q4","year":2024,"quarter":4,"pdf":"data/pdfs/024017_2024Q4.pdf","hasAlloc":false},{"key":"030003_2025Q2","year":2025,"quarter":2,"pdf":"data/pdfs/030003_2025Q2_ar.pdf","hasAlloc":false},{"key":"030016_2025Q2","year":2025,"quarter":2,"pdf":"data/pdfs/030016_2025Q2_ar.pdf","hasAlloc":true},{"key":"030031_2025Q2","year":2025,"quarter":2,"pdf":"data/pdfs/030031_2025Q2_ar.pdf","hasAlloc":true},{"key":"030032_2025Q2","year":2025,"quarter":2,"pdf":"data/pdfs/030032_2025Q2_ar.pdf","hasAlloc":false},{"key":"036002_2022Q4","year":2022,"quarter":4,"pdf":"data/pdfs/036002_2022Q4.pdf","hasAlloc":true},{"key":"036002_2023Q1","year":2023,"quarter":1,"pdf":"data/pdfs/036002_2023Q1.pdf","hasAlloc":true},{"key":"036002_2023Q2","year":2023,"quarter":2,"pdf":"data/pdfs/036002_2023Q2.pdf","hasAlloc":true},{"key":"036002_2023Q3","year":2023,"quarter":3,"pdf":"data/pdfs/036002_2023Q3.pdf","hasAlloc":true},{"key":"036002_2023Q4","year":2023,"quarter":4,"pdf":"data/pdfs/036002_2023Q4.pdf","hasAlloc":true},{"key":"036002_2024Q1","year":2024,"quarter":1,"pdf":"data/pdfs/036002_2024Q1.pdf","hasAlloc":true},{"key":"036002_2024Q2","year":2024,"quarter":2,"pdf":"data/pdfs/036002_2024Q2.pdf","hasAlloc":true},{"key":"036002_2024Q3","year":2024,"quarter":3,"pdf":"data/pdfs/036002_2024Q3.pdf","hasAlloc":true},{"key":"036002_2024Q4","year":2024,"quarter":4,"pdf":"data/pdfs/036002_2024Q4.pdf","hasAlloc":true},{"key":"036002_2025Q1","year":2025,"quarter":1,"pdf":"data/pdfs/036002_2025Q1.pdf","hasAlloc":true},{"key":"036002_2025Q2","year":2025,"quarter":2,"pdf":"data/pdfs/036002_2025Q2.pdf","hasAlloc":true},{"key":"036002_2025Q3","year":2025,"quarter":3,"pdf":"data/pdfs/036002_2025Q3.pdf","hasAlloc":true},{"key":"036002_2025Q4","year":2025,"quarter":4,"pdf":"data/pdfs/036002_2025Q4.pdf","hasAlloc":true},{"key":"133009_2024Q3","year":2024,"quarter":3,"pdf":"data/pdfs/133009_2024Q3.pdf","hasAlloc":false},{"key":"133009_2024Q4","year":2024,"quarter":4,"pdf":"data/pdfs/133009_2024Q4.pdf","hasAlloc":false},{"key":"133009_2025Q1","year":2025,"quarter":1,"pdf":"data/pdfs/133009_2025Q1.pdf","hasAlloc":false},{"key":"133009_2025Q2","year":2025,"quarter":2,"pdf":"data/pdfs/133009_2025Q2.pdf","hasAlloc":false},{"key":"133009_2025Q3","year":2025,"quarter":3,"pdf":"data/pdfs/133009_2025Q3.pdf","hasAlloc":true},{"key":"133009_2025Q4","year":2025,"quarter":4,"pdf":"data/pdfs/133009_2025Q4.pdf","hasAlloc":true},{"key":"133010_2025Q3","year":2025,"quarter":3,"pdf":"data/pdfs/133010_2025Q3.pdf","hasAlloc":true},{"key":"133010_2025Q4","year":2025,"quarter":4,"pdf":"data/pdfs/133010_2025Q4.pdf","hasAlloc":true},{"key":"156001_2022Q4","year":2022,"quarter":4,"pdf":"data/pdfs/156001_2022Q4.pdf","hasAlloc":false},{"key":"158002_2025Q3","year":2025,"quarter":3,"pdf":"data/pdfs/158002_2025Q3.pdf","hasAlloc":true},{"key":"158002_2025Q4","year":2025,"quarter":4,"pdf":"data/pdfs/158002_2025Q4.pdf","hasAlloc":true},{"key":"158006_2025Q3","year":2025,"quarter":3,"pdf":"data/pdfs/158006_2025Q3.pdf","hasAlloc":true},{"key":"158006_2025Q4","year":2025,"quarter":4,"pdf":"data/pdfs/158006_2025Q4.pdf","hasAlloc":true},{"key":"158023_2025Q3","year":2025,"quarter":3,"pdf":"data/pdfs/158023_2025Q3.pdf","hasAlloc":true},{"key":"158023_2025Q4","year":2025,"quarter":4,"pdf":"data/pdfs/158023_2025Q4.pdf","hasAlloc":true},{"key":"164004_2024Q2","year":2024,"quarter":2,"pdf":"data/pdfs/164004_2024Q2.pdf","hasAlloc":true},{"key":"164004_2024Q3","year":2024,"quarter":3,"pdf":"data/pdfs/164004_2024Q3.pdf","hasAlloc":true},{"key":"164004_2026Q1","year":2026,"quarter":1,"pdf":"data/pdfs/164004_2026Q1_ar.pdf","hasAlloc":true}]

const SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['key', 'periodOk', 'periodSeen', 'weightsPrinted', 'holdings', 'allocations', 'note'],
  properties: {
    key: { type: 'string' },
    periodOk: { type: 'boolean' },
    periodSeen: { type: 'string' },
    weightsPrinted: { type: 'boolean' },
    holdings: {
      type: 'array', description: 'top holdings, largest first',
      items: {
        type: 'object', additionalProperties: false,
        required: ['nameEn', 'nameAr', 'weightPct', 'estimated'],
        properties: {
          nameEn: { type: ['string', 'null'], description: 'English name if the PDF is English / prints one, else null' },
          nameAr: { type: ['string', 'null'], description: 'Arabic name if the PDF is Arabic / prints one, else null' },
          weightPct: { type: ['number', 'null'] },
          estimated: { type: 'boolean', description: 'true if measured off an unlabeled chart, false if printed' },
        },
      },
    },
    allocations: {
      type: 'object', additionalProperties: false,
      required: ['byAsset', 'bySector', 'byGeography'],
      properties: {
        byAsset: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['labelEn', 'labelAr', 'pct'], properties: { labelEn: { type: 'string' }, labelAr: { type: ['string', 'null'] }, pct: { type: 'number' } } } },
        bySector: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['labelEn', 'labelAr', 'pct'], properties: { labelEn: { type: 'string' }, labelAr: { type: ['string', 'null'] }, pct: { type: 'number' } } } },
        byGeography: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['labelEn', 'labelAr', 'pct'], properties: { labelEn: { type: 'string' }, labelAr: { type: ['string', 'null'] }, pct: { type: 'number' } } } },
      },
    },
    note: { type: 'string' },
  },
}

function prompt(it) {
  const [y, qq] = [it.year, it.quarter]
  return [
    'Read this Saudi fund quarterly fact-sheet PDF: ' + ROOT + '/' + it.pdf,
    'Target period: Q' + qq + ' ' + y + '. (The PDF may be Arabic or English.)',
    '',
    '1. Confirm the printed reporting period matches Q' + qq + ' ' + y + ' (periodOk + periodSeen). If clearly different, set periodOk=false and STOP.',
    '2. Extract the TOP HOLDINGS / largest investments (usually up to 10), LARGEST FIRST. For each:',
    '   - nameEn: the English name if the sheet is in English or prints one; else null.',
    '   - nameAr: the Arabic name if the sheet is in Arabic or prints one; else null.  (At least one of nameEn/nameAr must be non-null.)',
    '   - weightPct + estimated: if a percentage is PRINTED (table / labeled chart / pie data-labels) read it exactly (estimated=false). If holdings are an UNLABELED bar/donut chart, MEASURE each bar/arc against the axis or full circle and give the estimate to 1 decimal (estimated=true). If a chart has no numbers AND is not measurable, weightPct=null.',
    '   Set weightsPrinted=true only if the weights were printed figures.',
    '3. Extract allocations if shown (byAsset e.g. Equity/Cash, bySector, byGeography) as {labelEn, labelAr, pct} from labeled charts/tables. Empty arrays if not shown. Only include slices with a numeric pct.',
    'Return structured output only. Do not write files.',
  ].join('\n')
}

const results = await parallel(
  WORK.map((it) => () => agent(prompt(it), { label: 'empty:' + it.key, phase: 'Extract', schema: SCHEMA, model: 'opus' }))
)
const flat = results.filter(Boolean)
log('Done: ' + flat.length + '/' + WORK.length + '; printed=' + flat.filter((r) => r.weightsPrinted).length + ' periodBad=' + flat.filter((r) => !r.periodOk).length)
return { results: flat }
