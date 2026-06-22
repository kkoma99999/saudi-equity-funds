/* Turn the resolve-workflow output into identity claims to verify.
 * Reads data/_namework.json (resolved-name groups + their raw pairs) and
 * data/_resolve-out.json (agent decisions, keyed by id = index in _namework).
 * Groups confident decisions by Tadawul code; emits only CHANGES (merges or
 * renames) as claims for the verify pass -> data/_claims.json. */
const fs = require('fs');
const path = require('path');
const root = process.cwd();

const work = JSON.parse(fs.readFileSync(path.join(root, 'data/_namework.json'), 'utf8'));
const out = JSON.parse(fs.readFileSync(path.join(root, 'data/_resolve-out.json'), 'utf8'));
const items = Array.isArray(out) ? out : out.items;
const byId = new Map(items.map((it) => [it.id, it]));

const norm = (s) => (s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
const isArabic = (s) => /[؀-ۿ]/.test(s ?? '');

function pickRep(votes) {
  // votes: array of strings (may include null); pick most frequent non-null, tie-break longest
  const m = new Map();
  for (const v of votes) {
    if (!v) continue;
    m.set(v, (m.get(v) ?? 0) + 1);
  }
  let best = null,
    bestN = -1;
  for (const [v, n] of m) {
    if (n > bestN || (n === bestN && v.length > (best?.length ?? 0))) {
      best = v;
      bestN = n;
    }
  }
  return best;
}

// group confident decisions by code; no-code confident handled as singleton renames
const groups = new Map(); // groupKey -> {code, ids:[], curEns:Set, cEnVotes:[], cArVotes:[]}
const noChange = [];
let lowConf = 0;
for (let id = 0; id < work.length; id++) {
  const it = byId.get(id);
  const w = work[id];
  if (!it) {
    noChange.push({ id, reason: 'no decision' });
    continue;
  }
  if (!it.confident) {
    lowConf++;
    continue; // leave unchanged
  }
  const key = it.tadawulCode ? 'code:' + it.tadawulCode : 'name:' + norm(it.cEn ?? w.curEn);
  if (!groups.has(key)) groups.set(key, { code: it.tadawulCode ?? null, ids: [], curEns: new Set(), cEn: [], cAr: [] });
  const g = groups.get(key);
  g.ids.push(id);
  g.curEns.add(w.curEn);
  g.cEn.push(it.cEn);
  g.cAr.push(it.cAr);
}

const claims = [];
for (const [key, g] of groups) {
  const cEn = pickRep(g.cEn);
  const cAr = pickRep(g.cAr);
  if (!cEn) continue; // nothing to set
  // gather current resolved values across the group's ids
  const curEns = [...g.curEns];
  const curArs = new Set();
  const variants = [];
  for (const id of g.ids) {
    const w = work[id];
    for (const a of w.ars) curArs.add(a);
    variants.push({ name: w.curEn, ar: w.ars[0] ?? null, n: w.count });
  }
  const isMerge = curEns.length > 1;
  const enChange = curEns.some((c) => c !== cEn);
  const arChange = cAr && ![...curArs].includes(cAr) ? true : false;
  if (!isMerge && !enChange && !arChange) {
    noChange.push({ id: g.ids[0], cEn });
    continue;
  }
  claims.push({
    key,
    code: g.code,
    cEn,
    cAr: cAr ?? null,
    ids: g.ids,
    isMerge,
    variants: variants.sort((a, b) => b.n - a.n),
    curEns,
  });
}

claims.sort((a, b) => (b.isMerge ? 1 : 0) - (a.isMerge ? 1 : 0) || b.variants.length - a.variants.length);
fs.writeFileSync(path.join(root, 'data/_claims.json'), JSON.stringify(claims, null, 2));

const merges = claims.filter((c) => c.isMerge);
console.log('resolved items:', items.length, 'low-confidence (left as-is):', lowConf);
console.log('groups:', groups.size, 'no-change:', noChange.length);
console.log('CLAIMS to verify (changes):', claims.length, '— merges:', merges.length, 'renames:', claims.length - merges.length);
console.log('\n=== MERGES (collapse 2+ display names) ===');
for (const c of merges) console.log(`  [${c.code ?? '—'}] ${JSON.stringify(c.cEn)} <= ${JSON.stringify(c.curEns)}`);
console.log('\n=== sample RENAMES (top 30) ===');
for (const c of claims.filter((c) => !c.isMerge).slice(0, 30))
  console.log(`  [${c.code ?? '—'}] ${JSON.stringify(c.curEns[0])} -> ${JSON.stringify(c.cEn)} / ${JSON.stringify(c.cAr)}`);
