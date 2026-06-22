/* Reconcile the Opus recheck: group confident decisions by Tadawul code, pick ONE
 * canonical {cEn,cAr} per code, and emit per-id apply entries. Reports duplicates found:
 *  - MERGE: one code with 2+ distinct current English names (cross-form duplicate)
 *  - AR-UNIFY: one code with 2+ distinct current Arabic names
 *  - SPLIT: one current English name resolving to 2+ different codes (wrong shared name) */
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const full = JSON.parse(fs.readFileSync(path.join(root, 'data/_recheck.json'), 'utf8'));
const items = JSON.parse(fs.readFileSync(path.join(root, 'data/_recheck-out.json'), 'utf8'));
const byId = new Map(items.map((x) => [x.id, x]));
const cur = new Map(full.map((g) => [g.id, g])); // id -> {cEn,cAr,n,raws}
const exPath = path.join(root, 'data/_recheck-exclude.json');
const ex = fs.existsSync(exPath) ? JSON.parse(fs.readFileSync(exPath, 'utf8')) : { dropIds: [], dropCodes: [], reassign: {} };
const dropIds = new Set(ex.dropIds ?? []);
const dropCodes = new Set(ex.dropCodes ?? []);
const reassign = ex.reassign ?? {};

const trunc = (s) => /[.]{3}|…/.test(s ?? '');
function pickRep(votes) {
  const m = new Map();
  for (const v of votes) if (v && !trunc(v)) m.set(v, (m.get(v) ?? 0) + 1);
  let best = null, bestN = -1;
  for (const [v, n] of m) if (n > bestN || (n === bestN && v.length > (best?.length ?? 0))) (best = v), (bestN = n);
  return best;
}

const byCode = new Map();
for (const g of full) {
  const it = byId.get(g.id);
  if (!it || !it.confident || !it.tadawulCode) continue;
  if (dropIds.has(g.id)) continue;
  const code = reassign[g.id] ?? it.tadawulCode;
  if (dropCodes.has(code)) continue;
  if (!byCode.has(code)) byCode.set(code, { ids: [], cEn: [], cAr: [] });
  const b = byCode.get(code);
  b.ids.push(g.id);
  b.cEn.push(it.canonEn);
  b.cAr.push(it.canonAr);
}

const apply = [];
const merges = [], arUnify = [];
for (const [code, b] of byCode) {
  const cEn = pickRep(b.cEn) ?? pickRep(b.ids.map((id) => cur.get(id).cEn));
  const cAr = pickRep(b.cAr) ?? pickRep(b.ids.map((id) => cur.get(id).cAr));
  if (!cEn) continue;
  const curEns = [...new Set(b.ids.map((id) => cur.get(id).cEn))];
  const curArs = [...new Set(b.ids.map((id) => cur.get(id).cAr).filter(Boolean))];
  for (const id of b.ids) apply.push({ id, code, cEn, cAr: cAr ?? null });
  if (curEns.length > 1) merges.push({ code, cEn, curEns });
  else if (curArs.length > 1) arUnify.push({ code, cEn, curArs });
}

// SPLIT detection: a current English name mapped to >1 code
const enToCodes = new Map();
for (const [code, b] of byCode) for (const id of b.ids) {
  const e = cur.get(id).cEn;
  if (!enToCodes.has(e)) enToCodes.set(e, new Set());
  enToCodes.get(e).add(code);
}
const splits = [...enToCodes.entries()].filter(([, s]) => s.size > 1).map(([e, s]) => ({ cEn: e, codes: [...s] }));

fs.writeFileSync(path.join(root, 'data/_recheck-apply.json'), JSON.stringify(apply));
console.log('confident+code:', apply.length, '| MERGES:', merges.length, '| AR-UNIFY:', arUnify.length, '| SPLITS:', splits.length);
console.log('\n=== MERGES (one company, 2+ current English names) ===');
for (const m of merges.sort((a, b) => b.curEns.length - a.curEns.length)) console.log(`  [${m.code}] ${JSON.stringify(m.cEn)} <= ${JSON.stringify(m.curEns)}`);
console.log('\n=== AR-UNIFY (one company, 2+ current Arabic) ===');
for (const a of arUnify) console.log(`  [${a.code}] ${JSON.stringify(a.cEn)} :: ${JSON.stringify(a.curArs)}`);
console.log('\n=== SPLITS (one English -> 2+ codes; verify they are different companies) ===');
for (const s of splits) console.log(`  ${JSON.stringify(s.cEn)} -> codes ${JSON.stringify(s.codes)}`);
