/* Audit: for every shipped raw (en,ar) pair, compute its final resolved cEn and flag
 * cases where a substantive English raw name maps to a cEn that looks like a DIFFERENT
 * company (low token overlap) — i.e. possible mis-mappings inherited from the old map. */
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const work = JSON.parse(fs.readFileSync(path.join(root, 'data/_namework.json'), 'utf8'));
const canon = JSON.parse(fs.readFileSync(path.join(root, 'data/holdings-canonical.json'), 'utf8'));
const hnorm = (s) => (s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
const resolve = (en, ar) => {
  const c = canon[hnorm(en)] ?? (ar ? canon['ar:' + hnorm(ar)] : undefined);
  return c ? c.cEn : en || ar;
};
const STOP = new Set(['company', 'co', 'corp', 'corporation', 'group', 'holding', 'holdings', 'the', 'for', 'of', 'and', 'al', 'co.', 'ltd', 'inc', 'plc', 'saudi', 'company.']);
const toks = (s) => (s ?? '').toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[()'".,&\-\/]/g, ' ').split(/\s+/).filter((w) => w && !STOP.has(w));
const jac = (a, b) => { const A = new Set(toks(a)), B = new Set(toks(b)); if (!A.size || !B.size) return 1; let i = 0; for (const x of A) if (B.has(x)) i++; return i / (A.size + B.size - i); };
const isAr = (s) => /[؀-ۿ]/.test(s ?? '');

const seen = new Set();
const flags = [];
for (const w of work) {
  for (const rp of w.raws) {
    const en = rp.rawEn;
    if (!en || isAr(en)) continue; // skip empty/arabic-only raws
    if (en.split(/\s+/).length < 2) continue; // skip tickers/abbreviations (handled separately)
    if (en === en.toUpperCase()) continue; // skip ALL-CAPS ticker-ish
    const key = hnorm(en);
    if (seen.has(key)) continue;
    seen.add(key);
    const cEn = resolve(en, rp.rawAr);
    if (hnorm(en) === hnorm(cEn)) continue; // unchanged
    const j = jac(en, cEn);
    if (j < 0.3) flags.push({ rawEn: en, rawAr: rp.rawAr || null, cEn, j: +j.toFixed(2), n: w.count });
  }
}
flags.sort((a, b) => a.j - b.j || b.n - a.n);
fs.writeFileSync(path.join(root, 'data/_audit-flags.json'), JSON.stringify(flags, null, 1));
console.log('suspicious raw->cEn mappings (full English name, jaccard<0.3):', flags.length);
for (const f of flags) console.log(`  j=${f.j} ${JSON.stringify(f.rawEn)} -> ${JSON.stringify(f.cEn)}  ar=${f.rawAr ?? '—'}`);
