/* Deterministic cleanup of residual same-company spelling variants in the shipped
 * output. Re-derives each raw name's CURRENT resolution under the new canon, clusters
 * by fingerprint, and unifies each cluster to one display name. Bare generic/truncated
 * labels are skipped (left unchanged) per the doubt-rule. Dry-run unless --apply. */
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const APPLY = process.argv.includes('--apply');
const work = JSON.parse(fs.readFileSync(path.join(root, 'data/_namework.json'), 'utf8'));
const canonPath = path.join(root, 'data/holdings-canonical.json');
const canon = JSON.parse(fs.readFileSync(canonPath, 'utf8'));
const hnorm = (s) => (s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
function resolve(en, ar) {
  const c = canon[hnorm(en)] ?? (ar ? canon['ar:' + hnorm(ar)] : undefined);
  if (c) return { cEn: c.cEn, cAr: c.cAr ?? ar ?? null };
  return { cEn: en || ar, cAr: ar || null };
}
const trunc = (s) => /[.]{3}|…/.test(s ?? '');
const isAr = (s) => /[؀-ۿ]/.test(s ?? '');
const STOP = new Set(['company', 'co', 'corp', 'corporation', 'group', 'holding', 'holdings', 'the', 'for', 'of', 'and', 'al', 'co.', 'ltd', 'inc', 'plc', 'saudi']);
const toks = (s) => (s ?? '').toLowerCase().replace(/[()'".,&\-\/]/g, ' ').split(/\s+/).filter((w) => w && !STOP.has(w));
const fp = (s) => toks(s).sort().join(' ');

// generic/truncated members we will NOT touch (ambiguous)
const SKIP = new Set(['Chemical', 'Cement', 'Real Estate', 'The National', 'Group Five', 'FIVE Holdings', 'Learning Academy']);

// re-derive current resolution per raw; group raws by current shipped nameEn
const byCur = new Map(); // curEn -> {ar:Map(count), raws:[{rawEn,rawAr}], count}
for (const w of work) {
  for (const rp of w.raws) {
    const cur = resolve(rp.rawEn, rp.rawAr);
    if (!cur.cEn) continue;
    if (!byCur.has(cur.cEn)) byCur.set(cur.cEn, { ar: new Map(), raws: [], count: 0 });
    const g = byCur.get(cur.cEn);
    g.raws.push(rp);
    g.count++;
    if (cur.cAr) g.ar.set(cur.cAr, (g.ar.get(cur.cAr) ?? 0) + 1);
  }
}
const commonAr = (g) => [...g.ar.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

// cluster distinct curEn by fingerprint (non-arabic only)
const fpMap = new Map();
for (const cur of byCur.keys()) {
  if (isAr(cur)) continue;
  const f = fp(cur);
  if (!f) continue;
  if (!fpMap.has(f)) fpMap.set(f, []);
  fpMap.get(f).push(cur);
}

let plan = [];
for (const [, names] of fpMap) {
  const uniq = [...new Set(names)];
  if (uniq.length < 2) continue;
  // canonical = longest non-truncated, multi-word, not skipped
  const cands = uniq.filter((n) => !trunc(n) && toks(n).length >= 1 && n.split(/\s+/).length >= 2 && !SKIP.has(n));
  if (!cands.length) continue;
  const canonName = cands.sort((a, b) => b.length - a.length)[0];
  const members = uniq.filter((n) => n !== canonName && !SKIP.has(n));
  if (!members.length) continue;
  const cAr = commonAr(byCur.get(canonName)) ?? null;
  plan.push({ canonName, cAr, members });
}

let keys = 0;
for (const p of plan) {
  console.log(`[${p.cAr ?? '—'}] ${JSON.stringify(p.canonName)} <= ${JSON.stringify(p.members)}`);
  if (APPLY) {
    for (const m of p.members) {
      for (const rp of byCur.get(m).raws) {
        if (rp.rawEn) { canon[hnorm(rp.rawEn)] = { cEn: p.canonName, cAr: p.cAr }; keys++; }
        if (rp.rawAr) { canon['ar:' + hnorm(rp.rawAr)] = { cEn: p.canonName, cAr: p.cAr }; keys++; }
      }
    }
  }
}
console.log(`\nclusters unified: ${plan.length}` + (APPLY ? ` | keys written: ${keys}` : ' (dry-run; pass --apply to write)'));
if (APPLY) {
  fs.writeFileSync(canonPath, JSON.stringify(canon, null, 0));
  console.log('canonical updated:', Object.keys(canon).length, 'entries');
}
