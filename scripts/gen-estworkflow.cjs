/* Emit the chart-weight estimate workflow (Groups A+B+C) with the worklist embedded. */
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const work = JSON.parse(fs.readFileSync(path.join(root, 'data/_estwork.json'), 'utf8'))
  .map((w) => ({ key: w.key, year: w.year, quarter: w.quarter, pdf: w.pdf, partial: w.partial }));

const script = `export const meta = {
  name: 'chart-weight-estimates',
  description: 'Read holding weights (real if printed, else bar-chart estimates) for 165 chart-only fund quarters',
  phases: [{ title: 'Estimate', detail: 'one Opus agent per quarter reads its holdings chart' }],
}

const ROOT = 'D:/Saudi_funds'
const WORK = ${JSON.stringify(work)}

const SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['key', 'periodOk', 'periodSeen', 'weightsPrinted', 'holdings', 'note'],
  properties: {
    key: { type: 'string' },
    periodOk: { type: 'boolean' },
    periodSeen: { type: 'string' },
    weightsPrinted: { type: 'boolean', description: 'true if the holding weights are PRINTED numbers; false if read off an unlabeled bar chart' },
    holdings: {
      type: 'array',
      description: 'every top holding, largest first',
      items: {
        type: 'object', additionalProperties: false,
        required: ['nameAr', 'weightPct', 'estimated'],
        properties: {
          nameAr: { type: 'string', description: 'Arabic name as printed' },
          weightPct: { type: ['number', 'null'], description: 'the weight; null only if truly unreadable' },
          estimated: { type: 'boolean', description: 'true if measured off an unlabeled chart, false if a printed figure' },
        },
      },
    },
    note: { type: 'string', description: 'one terse line' },
  },
}

function prompt(it) {
  const [y, qq] = [it.year, it.quarter]
  return [
    'Read this Saudi fund quarterly fact-sheet PDF: ' + ROOT + '/' + it.pdf,
    'Target period: Q' + qq + ' ' + y + '. (The PDF may be Arabic or English; the holdings chart is the same either way.)',
    '',
    '1. Confirm the reporting period printed on the sheet matches Q' + qq + ' ' + y + ' (set periodOk + periodSeen). If it clearly does not match, set periodOk=false and STOP.',
    '2. Find the top-10 holdings / largest investments.',
    '3. Determine the format:',
    '   - If each holding has a PRINTED percentage (a table, or numeric labels on the bars): read the exact printed numbers, set weightsPrinted=true and estimated=false for each.',
    '   - If holdings are an UNLABELED bar chart (only a Y-axis % scale, no number on each bar): ESTIMATE each weight by measuring its bar height against the axis gridlines (to 1 decimal). Set weightsPrinted=false and estimated=true for each. Measuring bar geometry precisely is expected and wanted here.',
    '   - If a pie chart with numeric data labels: those numbers are printed -> weightsPrinted=true, estimated=false.',
    '   - If a pie/chart with NO numbers at all and not measurable: weightPct=null for those.',
    '4. Return holdings LARGEST FIRST: {nameAr (Arabic as printed), weightPct, estimated}. Include all top holdings (usually 10).',
    'Do not write files. Be accurate; keep the same ruler across all bars.',
  ].join('\\n')
}

const results = await parallel(
  WORK.map((it) => () => agent(prompt(it), { label: 'est:' + it.key, phase: 'Estimate', schema: SCHEMA, model: 'opus' }))
)
const flat = results.filter(Boolean)
log('Done: ' + flat.length + '/' + WORK.length + '; printed=' + flat.filter((r) => r.weightsPrinted).length + ' estimated=' + flat.filter((r) => !r.weightsPrinted).length + ' periodBad=' + flat.filter((r) => !r.periodOk).length)
return { results: flat }
`;

fs.writeFileSync(path.join(root, 'scripts/estweights.workflow.js'), script);
console.log('Wrote scripts/estweights.workflow.js (' + script.length + ' bytes, ' + work.length + ' records)');
