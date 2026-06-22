/* Consensus reconciliation: commit a name change only when the resolve pass and the
 * independent verify pass agree on the SAME Tadawul code (both confident). Surface
 * conflicts for manual review. Emits data/_final-decisions.json (does NOT write canon). */
const fs = require('fs');
const path = require('path');
const root = process.cwd();

const work = JSON.parse(fs.readFileSync(path.join(root, 'data/_namework.json'), 'utf8'));
const resolveItems = JSON.parse(fs.readFileSync(path.join(root, 'data/_resolve-out.json'), 'utf8'));
const verifyItems = JSON.parse(fs.readFileSync(path.join(root, 'data/_verify-out.json'), 'utf8'));
const R = new Map(resolveItems.map((x) => [x.id, x]));
const V = new Map(verifyItems.map((x) => [x.id, x]));

function pickRep(votes) {
  const m = new Map();
  for (const v of votes) if (v) m.set(v, (m.get(v) ?? 0) + 1);
  let best = null,
    bestN = -1;
  for (const [v, n] of m) if (n > bestN || (n === bestN && v.length > (best?.length ?? 0))) (best = v), (bestN = n);
  return best;
}

const verifyIds = verifyItems.map((x) => x.id);
const commitsByCode = new Map(); // code -> {ids:[], cEnVotes:[], cArVotes:[]}
const conflicts = [];
const dropped = [];

for (const id of verifyIds) {
  const r = R.get(id);
  const v = V.get(id);
  const curEn = work[id].curEn;
  if (r && v && r.confident && v.confident && r.tadawulCode && r.tadawulCode === v.tadawulCode) {
    const code = r.tadawulCode;
    if (!commitsByCode.has(code)) commitsByCode.set(code, { ids: [], cEn: [], cAr: [] });
    const g = commitsByCode.get(code);
    g.ids.push(id);
    g.cEn.push(r.cEn, v.cEn);
    g.cAr.push(r.cAr, v.cAr);
  } else if (r?.confident && v?.confident && r.tadawulCode && v.tadawulCode && r.tadawulCode !== v.tadawulCode) {
    conflicts.push({
      id,
      curEn,
      ar: work[id].ars[0] ?? null,
      resolve: { code: r.tadawulCode, cEn: r.cEn },
      verify: { code: v.tadawulCode, cEn: v.cEn },
    });
  } else {
    dropped.push({
      id,
      curEn,
      resolve: r ? { code: r.tadawulCode, cEn: r.cEn, conf: r.confident } : null,
      verify: v ? { code: v.tadawulCode, cEn: v.cEn, conf: v.confident } : null,
    });
  }
}

// build final commits with representative names; detect merges (2+ distinct current curEn collapse to one code)
const commits = [];
const merges = [];
for (const [code, g] of commitsByCode) {
  const cEn = pickRep(g.cEn);
  const cAr = pickRep(g.cAr);
  const curEns = [...new Set(g.ids.map((id) => work[id].curEn))];
  for (const id of g.ids) commits.push({ id, code, cEn, cAr: cAr ?? null, curEn: work[id].curEn });
  if (curEns.length > 1) merges.push({ code, cEn, cAr: cAr ?? null, members: curEns });
}

const out = { commits, merges, conflicts, dropped, counts: {
  verify: verifyIds.length, commit: commits.length, mergeGroups: merges.length, conflict: conflicts.length, drop: dropped.length,
} };
fs.writeFileSync(path.join(root, 'data/_final-decisions.json'), JSON.stringify(out, null, 2));

console.log('consensus commits:', commits.length, '| merge groups:', merges.length, '| conflicts:', conflicts.length, '| dropped:', dropped.length);
console.log('\n=== MERGES that survived consensus (collapse 2+ display names) ===');
for (const m of merges.sort((a, b) => b.members.length - a.members.length))
  console.log(`  [${m.code}] ${JSON.stringify(m.cEn)} <= ${JSON.stringify(m.members)}`);
console.log('\n=== CONFLICTS (resolve vs verify disagree on code) — need review ===');
for (const c of conflicts) console.log(`  id${c.id} ${JSON.stringify(c.curEn)} (ar:${c.ar}) :: resolve[${c.resolve.code}]${JSON.stringify(c.resolve.cEn)} vs verify[${c.verify.code}]${JSON.stringify(c.verify.cEn)}`);
