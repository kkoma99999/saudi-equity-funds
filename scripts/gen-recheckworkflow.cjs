/* Emit the whole-dataset duplicate-recheck workflow (Opus). */
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const slim = JSON.parse(fs.readFileSync(path.join(root, 'data/_recheck.slim.json'), 'utf8'));

const script = `export const meta = {
  name: 'holding-dup-recheck',
  description: 'Opus re-checks ${slim.length} shipped holding names for duplicate companies (unify EN+AR, split bad merges)',
  phases: [{ title: 'Recheck', detail: 'Opus agents assign each name an exact Tadawul code' }],
}

const WORK = ${JSON.stringify(slim)}

const SCHEMA = {
  type: 'object', additionalProperties: false, required: ['items'],
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false,
        required: ['id', 'en', 'tadawulCode', 'canonEn', 'canonAr', 'confident', 'note'],
        properties: {
          id: { type: 'number' },
          en: { type: 'string', description: 'echo the input English name' },
          tadawulCode: { type: ['string', 'null'], description: 'EXACT 4-digit Saudi listing symbol, or null if not certain / not a listed equity' },
          canonEn: { type: ['string', 'null'], description: 'ONE official full English name for this company' },
          canonAr: { type: ['string', 'null'], description: 'ONE official Arabic name for this company' },
          confident: { type: 'boolean' },
          note: { type: 'string' },
        },
      },
    },
  },
}

function prompt(items) {
  return [
    'These are holding names already extracted from Saudi equity-fund fact sheets (mostly cleaned, but possible residual duplicates). For EACH item identify the EXACT company listed on the Saudi Exchange (Tadawul) and return ONE canonical identity. We will then UNIFY entries that share a Tadawul code (so each company appears under a single English + single Arabic name) and SPLIT any English name that is wrongly attached to two different companies.',
    '',
    'Return per item:',
    '- tadawulCode: the EXACT 4-digit Saudi listing symbol. null if you are not certain, or it is not a Tadawul-listed equity (cash/murabaha/sukuk/feeder fund/foreign). NEVER guess — a wrong code creates a wrong merge.',
    '- canonEn: ONE official full English company name (consistent). canonAr: ONE official Arabic name.',
    '- confident: true ONLY if certain of the identity.',
    '',
    'Use BOTH the English and the Arabic (the "ar" field) to disambiguate — they sometimes disagree, and the Arabic is often more reliable. If en and ar point to DIFFERENT companies, identify the real one from the Arabic and say so in note.',
    '',
    'CRITICAL — do NOT conflate similarly-named but DISTINCT Saudi companies. Examples of separate listings:',
    '  Bahri = National Shipping Co of Saudi Arabia (4030) — "الشركة الوطنية السعودية للنقل البحري" and "الشركة الوطنية للنقل البحري" are the SAME (Bahri).',
    '  Milling cos are SEPARATE: First Milling/المطاحن الأولى (2283), Modern Mills/المطاحن الحديثة (2284), Arabian Mills/المطاحن العربية (2285), Fourth Milling/المطاحن الرابعة (2286). "التحرير للطحن" (Al-Tahreer) is NOT First Milling.',
    '  pharmacies Nahdi (4164) vs Al-Dawaa (4163); cables Saudi Cable (2110) vs MESC (2370) vs Riyadh Cables (1304); cement: Arabian 3010, Yamama 3020, Saudi 3030, Qassim 3040, Southern 3050, Yanbu 3060, Eastern 3080, Tabuk 3090, City/أسمنت المدينة 3003, Umm Al-Qura 3005, Hail 3001, Al Jouf 3091, Riyadh Cement 3092; IT: Solutions by stc/Arabian Internet (7202) vs 2P/Perfect Presentation (7204) vs Al Moammar/MIS (7200) vs SISCO/Saudi Industrial Services-Sustained Infrastructure (2190).',
    '',
    'RULE: when uncertain set confident=false and tadawulCode=null (we leave it unchanged). Accuracy over coverage. Echo id and en. Structured output only; do not write files.',
    '',
    'Items: ' + JSON.stringify(items),
  ].join('\\n')
}

function chunk(a, n) { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o }
const batches = chunk(WORK, 50)
const res = await parallel(batches.map((b, i) => () => agent(prompt(b), { label: 'recheck:' + i, phase: 'Recheck', schema: SCHEMA, model: 'opus' })))
const items = res.filter(Boolean).flatMap((r) => r.items)
log('rechecked ' + items.length + '/' + WORK.length + ' confident=' + items.filter((x) => x.confident).length + ' withCode=' + items.filter((x) => x.tadawulCode).length)
return { items }
`;

fs.writeFileSync(path.join(root, 'scripts/recheck.workflow.js'), script);
console.log('Wrote scripts/recheck.workflow.js (' + script.length + ' bytes, ' + slim.length + ' pairs)');
