/* Build the verify worklist = every display name the resolve pass wants to CHANGE
 * (union of ids across all claims). The verify pass re-resolves these INDEPENDENTLY
 * (no grouping shown) so we can keep only consensus changes. */
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const work = JSON.parse(fs.readFileSync(path.join(root, 'data/_namework.json'), 'utf8'));
const claims = JSON.parse(fs.readFileSync(path.join(root, 'data/_claims.json'), 'utf8'));

const ids = [...new Set(claims.flatMap((c) => c.ids))].sort((a, b) => a - b);
const vw = ids.map((id) => ({
  id,
  name: work[id].curEn,
  ar: work[id].ars[0] ?? null,
  altAr: (work[id].ars ?? []).slice(1, 4),
  n: work[id].count,
}));
fs.writeFileSync(path.join(root, 'data/_verifywork.json'), JSON.stringify(vw));
console.log('changed names to verify:', vw.length);
console.log('bytes:', fs.statSync(path.join(root, 'data/_verifywork.json')).size);
