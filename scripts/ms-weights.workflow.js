export const meta = {
  name: 'ms-weights-estimate',
  description: 'Estimate Morgan Stanley (046786) holding weights from the bar-chart heights (2022Q2-2025Q4)',
  phases: [{ title: 'Estimate', detail: 'one Opus agent per quarter measures each bar against the % axis' }],
}

const ROOT = 'D:/Saudi_funds'
// the 15 chart-only quarters (2026Q1 already has exact printed weights)
const QUARTERS = ['2022Q2','2022Q3','2022Q4','2023Q1','2023Q2','2023Q3','2023Q4','2024Q1','2024Q2','2024Q3','2024Q4','2025Q1','2025Q2','2025Q3','2025Q4']

const SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['key', 'axisMaxPct', 'holdings', 'note'],
  properties: {
    key: { type: 'string' },
    axisMaxPct: { type: 'number', description: 'the top y-axis gridline value used to calibrate (e.g. 12, 16, 18)' },
    holdings: {
      type: 'array',
      description: 'every bar, largest first, with the estimated weight read off the axis',
      items: {
        type: 'object', additionalProperties: false,
        required: ['nameAr', 'weightPct'],
        properties: {
          nameAr: { type: 'string' },
          weightPct: { type: 'number', description: 'estimated % from bar height vs the y-axis, 1 decimal' },
        },
      },
    },
    note: { type: 'string' },
  },
}

function prompt(q) {
  const [y, qq] = [q.slice(0, 4), q.slice(5)]
  return [
    'This is the Morgan Stanley Saudi Equity Fund (046786) fact sheet for ' + qq + ' ' + y + ': ' + ROOT + '/data/pdfs/backfill/046786_' + q + '_ar.pdf',
    'The top-10 holdings are an UNLABELED vertical bar chart ("أكبر عشرة استثمارات") with a percentage Y-axis (gridlines like 0%, 2%, 4% ... up to some max). No numeric labels are on the bars.',
    '',
    'Your job: ESTIMATE each holding\'s weight by measuring its bar height against the Y-axis gridlines. This is an explicit estimate — that is fine and expected.',
    '1. Render the holdings chart page at high zoom. Identify the top gridline value (axisMaxPct).',
    '2. For EACH of the 10 bars, measure its height as a fraction of the axis and convert to a percentage, to 1 decimal place. Use the gridlines as a ruler (e.g. a bar reaching exactly the 8% line = 8.0).',
    '3. Read the Arabic company name under each bar.',
    'Return holdings as an array LARGEST FIRST (descending bar height): {nameAr, weightPct}. Include all bars (usually 10). Put the axis max in axisMaxPct.',
    'Be as accurate as the chart allows; consistency of the ruler across bars matters most. Do not write files.',
  ].join('\\n')
}

const results = await parallel(
  QUARTERS.map((q) => () => agent(prompt(q), { label: 'wt:' + q, phase: 'Estimate', schema: SCHEMA, model: 'opus' }))
)

const flat = results.filter(Boolean)
log('Estimated weights for ' + flat.length + '/15 quarters')
return { results: flat }
