/* Triage conflicts: do resolve & verify name the SAME company (just different code)?
 * If yes -> safe rename. If no -> manual adjudication. Pulls cAr from both passes. */
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const work = JSON.parse(fs.readFileSync(path.join(root, 'data/_namework.json'), 'utf8'));
const R = new Map(JSON.parse(fs.readFileSync(path.join(root, 'data/_resolve-out.json'), 'utf8')).map((x) => [x.id, x]));
const V = new Map(JSON.parse(fs.readFileSync(path.join(root, 'data/_verify-out.json'), 'utf8')).map((x) => [x.id, x]));
const dec = JSON.parse(fs.readFileSync(path.join(root, 'data/_final-decisions.json'), 'utf8'));

const STOP = new Set(['company', 'co', 'corp', 'corporation', 'group', 'holding', 'holdings', 'the', 'for', 'of', 'and', 'al', 'company.', 'co.', 'ltd', 'inc', 'plc']);
function tokens(s) {
  return new Set(
    (s ?? '')
      .toLowerCase()
      .replace(/\([^)]*\)/g, ' ')
      .replace(/[()'".,&\-\/]/g, ' ')
      .split(/\s+/)
      .filter((w) => w && !STOP.has(w))
  );
}
function jaccard(a, b) {
  const A = tokens(a),
    B = tokens(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return inter / (A.size + B.size - inter);
}

const rows = dec.conflicts.map((c) => {
  const r = R.get(c.id),
    v = V.get(c.id);
  const j = jaccard(r.cEn, v.cEn);
  return {
    id: c.id,
    curEn: work[c.id].curEn,
    ar: work[c.id].ars[0] ?? null,
    j: +j.toFixed(2),
    rCEn: r.cEn,
    rCAr: r.cAr,
    rCode: r.tadawulCode,
    vCEn: v.cEn,
    vCAr: v.cAr,
    vCode: v.tadawulCode,
  };
});
rows.sort((a, b) => b.j - a.j);
fs.writeFileSync(path.join(root, 'data/_conflict-triage.json'), JSON.stringify(rows, null, 1));
const agree = rows.filter((r) => r.j >= 0.5);
const differ = rows.filter((r) => r.j < 0.5);
console.log('conflicts:', rows.length, '| name-AGREE (j>=0.5):', agree.length, '| name-DIFFER:', differ.length);
console.log('\n=== NAME-DIFFER (need adjudication) ===');
for (const r of differ) console.log(`  id${r.id} cur=${JSON.stringify(r.curEn)} ar=${r.ar}\n      R[${r.rCode}] ${JSON.stringify(r.rCEn)}\n      V[${r.vCode}] ${JSON.stringify(r.vCEn)}`);
