/* Prepare the holding-name-cleanup worklist.
 * Decision unit = the distinct CURRENT resolved display name (curEn) that users see
 * (what must be de-duplicated). For each, agents pick the official Tadawul-listed
 * identity. Reconciliation maps each decision back to the RAW canonical-map keys
 * (hnorm(rawEn) / 'ar:'+hnorm(rawAr)) that currently produce that resolved name. */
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

// distinct raw pairs -> their current resolution
const rawPairs = new Map(); // rawEn|rawAr -> {rawEn, rawAr, count, funds:Set, curEn, curAr}
for (const f of fs.readdirSync(qDir).filter((f) => f.endsWith('.json'))) {
  const q = JSON.parse(fs.readFileSync(path.join(qDir, f), 'utf8'));
  const code = q.listingCode || f.split('_')[0];
  if (!Array.isArray(q.holdings)) continue;
  for (const h of q.holdings) {
    const en = (h.nameEn ?? '').trim();
    const ar = (h.nameAr ?? '').trim();
    if (!en && !ar) continue;
    const key = en + '|' + ar;
    if (!rawPairs.has(key)) {
      const cur = resolve(en, ar);
      rawPairs.set(key, { rawEn: en, rawAr: ar, count: 0, funds: new Set(), curEn: cur.cEn, curAr: cur.cAr });
    }
    const e = rawPairs.get(key);
    e.count++;
    e.funds.add(code);
  }
}

// group raw pairs by current resolved English display
const byCur = new Map(); // curEn -> {count, funds:Set, ars:Set, raws:[{rawEn,rawAr}]}
for (const e of rawPairs.values()) {
  const k = e.curEn;
  if (!byCur.has(k)) byCur.set(k, { curEn: e.curEn, count: 0, funds: new Set(), ars: new Set(), raws: [] });
  const g = byCur.get(k);
  g.count += e.count;
  for (const fu of e.funds) g.funds.add(fu);
  if (e.curAr) g.ars.add(e.curAr);
  if (e.rawAr) g.ars.add(e.rawAr);
  g.raws.push({ rawEn: e.rawEn, rawAr: e.rawAr });
}

const work = [...byCur.values()]
  .map((g) => ({
    curEn: g.curEn,
    ars: [...g.ars].slice(0, 6),
    count: g.count,
    funds: [...g.funds],
    raws: g.raws, // kept for reconciliation; agent prompt only uses curEn/ars
  }))
  .sort((a, b) => b.count - a.count);

// agent-facing slim worklist (drop raws + trim funds to keep tokens lean)
const slim = work.map((w, i) => ({
  id: i,
  name: w.curEn,
  ar: w.ars[0] ?? null,
  altAr: w.ars.slice(1),
  n: w.count,
  funds: w.funds.length,
}));

fs.writeFileSync(path.join(root, 'data/_namework.json'), JSON.stringify(work));
fs.writeFileSync(path.join(root, 'data/_namework.slim.json'), JSON.stringify(slim));
console.log('distinct resolved display names:', work.length);
console.log('slim worklist bytes:', fs.statSync(path.join(root, 'data/_namework.slim.json')).size);
