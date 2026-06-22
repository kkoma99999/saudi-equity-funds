/* Whole-dataset duplicate recheck worklist. Resolve every RAW (en,ar) holding pair
 * under the CURRENT canon, group by the resulting shipped (cEn,cAr) pair, and emit a
 * worklist for an Opus identity pass. Keeps raw backrefs so decisions can be applied. */
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const qDir = path.join(root, 'data/quarters');
const canon = JSON.parse(fs.readFileSync(path.join(root, 'data/holdings-canonical.json'), 'utf8'));
const hnorm = (s) => (s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
function resolve(en, ar) {
  const c = canon[hnorm(en)] ?? (ar ? canon['ar:' + hnorm(ar)] : undefined);
  if (c) return { cEn: c.cEn, cAr: c.cAr ?? ar ?? null };
  return { cEn: en || ar, cAr: ar || null };
}

const groups = new Map(); // cEn||cAr -> {cEn,cAr,count,funds:Set,raws:[{rawEn,rawAr}]}
for (const f of fs.readdirSync(qDir).filter((f) => f.endsWith('.json'))) {
  const q = JSON.parse(fs.readFileSync(path.join(qDir, f), 'utf8'));
  const code = q.listingCode || f.split('_')[0];
  if (!Array.isArray(q.holdings)) continue;
  for (const h of q.holdings) {
    const en = (h.nameEn ?? '').trim();
    const ar = (h.nameAr ?? '').trim();
    if (!en && !ar) continue;
    const cur = resolve(en, ar);
    const key = (cur.cEn ?? '') + '||' + (cur.cAr ?? '');
    if (!groups.has(key)) groups.set(key, { cEn: cur.cEn, cAr: cur.cAr, count: 0, funds: new Set(), raws: [] });
    const g = groups.get(key);
    g.count++;
    g.funds.add(code);
    g.raws.push({ rawEn: en, rawAr: ar });
  }
}

const full = [...groups.values()].map((g, i) => ({ id: i, cEn: g.cEn, cAr: g.cAr, n: g.count, funds: [...g.funds], raws: g.raws }));
full.sort((a, b) => b.n - a.n);
full.forEach((g, i) => (g.id = i)); // reindex after sort
const slim = full.map((g) => ({ id: g.id, en: g.cEn, ar: g.cAr, n: g.n }));

fs.writeFileSync(path.join(root, 'data/_recheck.json'), JSON.stringify(full));
fs.writeFileSync(path.join(root, 'data/_recheck.slim.json'), JSON.stringify(slim));
console.log('distinct shipped (cEn,cAr) pairs:', full.length, '| slim bytes:', fs.statSync(path.join(root, 'data/_recheck.slim.json')).size);
