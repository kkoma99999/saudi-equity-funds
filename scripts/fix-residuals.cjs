/* Final targeted residual cleanup. Each rule finds raws whose CURRENT resolution
 * matches {cEn[, ar]} and rewrites their canonical keys to {newEn, newAr}. */
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const qDir = path.join(root, 'data/quarters');
const canonPath = path.join(root, 'data/holdings-canonical.json');
const canon = JSON.parse(fs.readFileSync(canonPath, 'utf8'));
const hnorm = (s) => (s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
const resolve = (en, ar) => {
  const c = canon[hnorm(en)] ?? (ar ? canon['ar:' + hnorm(ar)] : undefined);
  return c ? { cEn: c.cEn, cAr: c.cAr ?? ar ?? null } : { cEn: en || ar, cAr: ar || null };
};

// collect distinct raw pairs
const raws = new Map();
for (const f of fs.readdirSync(qDir).filter((f) => f.endsWith('.json'))) {
  const q = JSON.parse(fs.readFileSync(path.join(qDir, f), 'utf8'));
  if (!Array.isArray(q.holdings)) continue;
  for (const h of q.holdings) {
    const en = (h.nameEn ?? '').trim(), ar = (h.nameAr ?? '').trim();
    if (!en && !ar) continue;
    raws.set(en + '|' + ar, { rawEn: en, rawAr: ar });
  }
}

// rules: match by current cEn (+ optional current ar) -> set new {cEn,cAr}
const rules = [
  // unify Arabic for one company
  { cEn: 'Tam Development Company', newEn: 'Tam Development Company', newAr: 'شركة تام للتطوير' },
  { cEn: 'United International Transportation Company (Budget Saudi)', newEn: 'United International Transportation Company (Budget Saudi)', newAr: 'الشركة المتحدة الدولية للمواصلات (بدجت السعودية)' },
  // unify English for one company
  { cEn: 'United International Holding Co.', newEn: 'United International Holding Company', newAr: 'الشركة المتحدة الدولية القابضة' },
  { cEn: 'Jahez International Company for Information System Technology', newEn: 'Jahez International Company for Information Systems Technology', newAr: 'شركة جاهز الدولية لتقنية نظم المعلومات' },
  { cEn: 'AMY Medical Equipment and Devices Company', newEn: 'Alf Meem Yaa for Medical Supplies and Equipment Company', newAr: 'شركة ألف ميم ياء للمعدات والأجهزة الطبية' },
  { cEn: 'Alf Meem Yaa for Medical Supplies and Equipment Company', newEn: 'Alf Meem Yaa for Medical Supplies and Equipment Company', newAr: 'شركة ألف ميم ياء للمعدات والأجهزة الطبية' },
  // SPLIT: Al-Tahreer Milling is NOT First Milling
  { cEn: 'First Milling Company', ar: 'شركة التحرير للطحن', newEn: 'Al-Tahreer Milling Company', newAr: 'شركة التحرير للطحن' },
];

let n = 0;
for (const r of rules) {
  for (const { rawEn, rawAr } of raws.values()) {
    const cur = resolve(rawEn, rawAr);
    if (cur.cEn !== r.cEn) continue;
    if (r.ar && (cur.cAr ?? '') !== r.ar) continue;
    if (rawEn) { canon[hnorm(rawEn)] = { cEn: r.newEn, cAr: r.newAr }; n++; }
    if (rawAr) { canon['ar:' + hnorm(rawAr)] = { cEn: r.newEn, cAr: r.newAr }; n++; }
  }
}
fs.writeFileSync(canonPath, JSON.stringify(canon, null, 0));
console.log('residual keys rewritten:', n, '| canonical entries:', Object.keys(canon).length);
