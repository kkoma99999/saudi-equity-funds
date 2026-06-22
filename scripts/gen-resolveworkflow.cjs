/* Emit the holding-name resolve workflow with the slim worklist embedded. */
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const slim = JSON.parse(fs.readFileSync(path.join(root, 'data/_namework.slim.json'), 'utf8'));

const script = `export const meta = {
  name: 'holding-name-resolve',
  description: 'Identify the official Tadawul-listed identity for ${slim.length} holding display names',
  phases: [{ title: 'Resolve', detail: 'Sonnet agents, ~52 names each' }],
}

const WORK = ${JSON.stringify(slim)}

const SCHEMA = {
  type: 'object', additionalProperties: false, required: ['items'],
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false,
        required: ['id', 'name', 'tadawulCode', 'cEn', 'cAr', 'confident', 'note'],
        properties: {
          id: { type: 'number' },
          name: { type: 'string', description: 'echo the input name' },
          tadawulCode: { type: ['string', 'null'], description: '4-digit Saudi listing symbol, or null if unknown/not Tadawul-listed. NEVER guess.' },
          cEn: { type: ['string', 'null'], description: 'official full English company name' },
          cAr: { type: ['string', 'null'], description: 'official Arabic company name' },
          confident: { type: 'boolean', description: 'true only if certain of the identity' },
          note: { type: 'string', description: 'one terse phrase' },
        },
      },
    },
  },
}

function prompt(items) {
  return [
    'You normalize holding names for Saudi equity mutual funds. Each holding is almost always a company listed on the Saudi Exchange (Tadawul main market or Nomu parallel market). A few are generic labels (Cash, Murabaha, Sukuk, Other, units in another fund) or foreign names.',
    '',
    'For EACH item, identify the company and return its canonical identity:',
    '- tadawulCode: the 4-digit Saudi listing symbol (examples: Al Rajhi Bank=1120, SABIC=2010, stc/Saudi Telecom=7010, Saudi Aramco=2222, Alinma Bank=1150, Saudi National Bank/SNB=1180, Riyad Bank=1010, Bank Albilad=1140, Maaden=1211, ACWA Power=2082, Elm=7203, Saudi Tadawul Group=1111). Return null if you are not certain of the code or it is not a Tadawul-listed company. NEVER guess a code: a wrong code wrongly merges two different companies.',
    '- cEn: the standard official English company name, full form. Expand abbreviations and drop Bloomberg ticker suffixes (e.g. " AB", " AR"). Be consistent.',
    '- cAr: the standard Arabic company name.',
    '- confident: true ONLY if you are certain of the identity.',
    '',
    'Input names may be full English names, abbreviations, Bloomberg tickers (e.g. "RJHI AB"=Al Rajhi Bank, "SNB AB"=Saudi National Bank, "MEPC AB"=Saudi Pharmaceutical Industries), or Arabic names/abbreviations. The "ar" field is the Arabic name seen in the fact sheet and often disambiguates. "altAr" lists other Arabic variants seen.',
    '',
    'RULE (critical): When in doubt, set confident=false AND tadawulCode=null, and give your best-guess cEn/cAr or null. Low-confidence names are left UNCHANGED. Accuracy over coverage. Do not force an identity.',
    '',
    'Echo each id and name. Return structured output only; do not write files.',
    '',
    'Items: ' + JSON.stringify(items),
  ].join('\\n')
}

function chunk(a, n) { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o }
const batches = chunk(WORK, 52)
const res = await parallel(batches.map((b, i) => () => agent(prompt(b), { label: 'resolve:' + i, phase: 'Resolve', schema: SCHEMA, model: 'sonnet' })))
const items = res.filter(Boolean).flatMap((r) => r.items)
log('resolved ' + items.length + '/' + WORK.length + ' confident=' + items.filter((x) => x.confident).length + ' withCode=' + items.filter((x) => x.tadawulCode).length)
return { items }
`;

fs.writeFileSync(path.join(root, 'scripts/nameresolve.workflow.js'), script);
console.log('Wrote scripts/nameresolve.workflow.js (' + script.length + ' bytes, ' + slim.length + ' names)');
