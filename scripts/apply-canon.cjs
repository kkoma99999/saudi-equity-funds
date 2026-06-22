/* Apply data/_apply.json ([{id,cEn,cAr}]) into data/holdings-canonical.json.
 * Each assigned id's RAW (nameEn,nameAr) pairs get a canonical-map entry so the
 * rebuild produces the chosen {cEn,cAr}. Backs up the prior map first. */
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const work = JSON.parse(fs.readFileSync(path.join(root, 'data/_namework.json'), 'utf8'));
const applyList = JSON.parse(fs.readFileSync(path.join(root, 'data/_apply.json'), 'utf8'));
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
for (const { id, cEn, cAr } of applyList) {
  if (!cEn) continue;
  for (const { rawEn, rawAr } of work[id].raws) {
    if (rawEn) { setKey(hnorm(rawEn), cEn, cAr); setEn++; }
    if (rawAr) { setKey('ar:' + hnorm(rawAr), cEn, cAr); setAr++; }
  }
}

fs.writeFileSync(path.join(root, 'data/holdings-canonical.bak.json'), before);
fs.writeFileSync(canonPath, JSON.stringify(canon, null, 0));
console.log('canonical entries now:', Object.keys(canon).length, '| en-keys set:', setEn, '| ar-keys set:', setAr, '| keys changed:', changed);
console.log('backup -> data/holdings-canonical.bak.json');
