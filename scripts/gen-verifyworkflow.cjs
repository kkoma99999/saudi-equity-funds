/* Emit the independent verify workflow (second-opinion re-resolution). */
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const vw = JSON.parse(fs.readFileSync(path.join(root, 'data/_verifywork.json'), 'utf8'));

const script = `export const meta = {
  name: 'holding-name-verify',
  description: 'Independently re-resolve ${vw.length} holding names to confirm Tadawul identity (consensus gate)',
  phases: [{ title: 'Verify', detail: 'Sonnet agents, independent second opinion' }],
}

const WORK = ${JSON.stringify(vw)}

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
          tadawulCode: { type: ['string', 'null'], description: 'EXACT 4-digit Saudi listing symbol, or null if not certain' },
          cEn: { type: ['string', 'null'] },
          cAr: { type: ['string', 'null'] },
          confident: { type: 'boolean' },
          note: { type: 'string' },
        },
      },
    },
  },
}

function prompt(items) {
  return [
    'You are a Saudi-equities verification analyst. For EACH holding name below, identify the EXACT company listed on the Saudi Exchange (Tadawul) and return its identity. This is an independent check; be precise.',
    '',
    'Return per item:',
    '- tadawulCode: the EXACT 4-digit Saudi listing symbol. Return null if you are not certain or it is not a Tadawul-listed equity (cash/murabaha/sukuk/foreign/another fund).',
    '- cEn: official full English company name. cAr: official Arabic name.',
    '- confident: true ONLY if certain.',
    '',
    'CRITICAL — do NOT conflate similarly-named but DISTINCT companies. Saudi Arabia has many look-alike names that are SEPARATE listings, e.g.:',
    '  pharmacies: Nahdi Medical (4164) vs Al-Dawaa Medical Services (4163) — different companies;',
    '  pharma/medical: Jamjoom Pharma (4015) vs Avalon/Middle East Pharmaceutical Industries (4016) vs SPIMACO (2070);',
    '  cables: Saudi Cable (2110) vs Middle East Specialized Cables/MESC (2370) vs Riyadh Cables (1304);',
    '  cement: Arabian (3010), Yamama (3020), Saudi (3030), Qassim (3040), Southern Province (3050), Yanbu (3060), Eastern Province (3080), Tabuk (3090), Najran (3002), City (3003), Umm Al-Qura (3005), Hail (3001), Al Jouf (3091), Riyadh Cement (3092);',
    '  IT/telecom: Arabian Internet & Communications "Solutions by stc" (7202) vs Perfect Presentation "2P" (7204) vs Al Moammar Information Systems "MIS" (7200);',
    '  retail/real-estate: United Electronics "eXtra" (4003) vs Fakeeh Care (4017); Cenomi Retail/Fawaz Alhokair (4240) vs Cenomi Centers/Arabian Centres (4321) vs Saudi Real Estate (4020);',
    '  rentals: Lumi Rental (4262) vs Theeb (4262? no) vs United Intl Transportation/Budget (4261/4260); HR: Maharah (1831) vs SMASCO (1834) vs Tamkeen (1835) vs Saudi Manpower Solutions.',
    '  Do NOT trust these examples blindly if your own knowledge differs — they are reminders that look-alikes are distinct. Pin the exact company from the given name + Arabic text.',
    '',
    'RULE: When uncertain, set confident=false and tadawulCode=null. Accuracy over coverage. Echo each id and name. Structured output only; do not write files.',
    '',
    'Items: ' + JSON.stringify(items),
  ].join('\\n')
}

function chunk(a, n) { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o }
const batches = chunk(WORK, 47)
const res = await parallel(batches.map((b, i) => () => agent(prompt(b), { label: 'verify:' + i, phase: 'Verify', schema: SCHEMA, model: 'sonnet' })))
const items = res.filter(Boolean).flatMap((r) => r.items)
log('verified ' + items.length + '/' + WORK.length + ' confident=' + items.filter((x) => x.confident).length)
return { items }
`;

fs.writeFileSync(path.join(root, 'scripts/nameverify.workflow.js'), script);
console.log('Wrote scripts/nameverify.workflow.js (' + script.length + ' bytes, ' + vw.length + ' names)');
