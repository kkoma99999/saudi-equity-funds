/* Apply data/_recheck-apply.json ([{id,code,cEn,cAr}]) into holdings-canonical.json.
 * Sets BOTH cEn and cAr consistently per company across all its raw names.
 * Optional data/_recheck-drop.json = { dropCodes: [...], dropIds: [...] }. */
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const full = JSON.parse(fs.readFileSync(path.join(root, 'data/_recheck.json'), 'utf8'));
const cur = new Map(full.map((g) => [g.id, g]));
const apply = JSON.parse(fs.readFileSync(path.join(root, 'data/_recheck-apply.json'), 'utf8'));
const dropPath = path.join(root, 'data/_recheck-drop.json');
const drop = fs.existsSync(dropPath) ? JSON.parse(fs.readFileSync(dropPath, 'utf8')) : { dropCodes: [], dropIds: [] };
const dropCodes = new Set(drop.dropCodes ?? []);
const dropIds = new Set(drop.dropIds ?? []);
const canonPath = path.join(root, 'data/holdings-canonical.json');
const before = fs.readFileSync(canonPath, 'utf8');
const canon = JSON.parse(before);
const hnorm = (s) => (s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');

let setEn = 0, setAr = 0, changed = 0;
function setKey(key, cEn, cAr) {
  const prev = canon[key];
  if (!prev || prev.cEn !== cEn || (prev.cAr ?? null) !== (cAr ?? null)) changed++;
  canon[key] = { cEn, cAr: cAr ?? null };
}
for (const { id, code, cEn, cAr } of apply) {
  if (dropCodes.has(code) || dropIds.has(id) || !cEn) continue;
  for (const { rawEn, rawAr } of cur.get(id).raws) {
    if (rawEn) { setKey(hnorm(rawEn), cEn, cAr); setEn++; }
    if (rawAr) { setKey('ar:' + hnorm(rawAr), cEn, cAr); setAr++; }
  }
}
fs.writeFileSync(path.join(root, 'data/holdings-canonical.bak2.json'), before);
fs.writeFileSync(canonPath, JSON.stringify(canon, null, 0));
console.log('canonical entries:', Object.keys(canon).length, '| en-keys:', setEn, '| ar-keys:', setAr, '| changed:', changed);
console.log('backup -> data/holdings-canonical.bak2.json');
