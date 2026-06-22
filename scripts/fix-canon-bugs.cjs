/* Fix confirmed pre-existing canonical-map bugs surfaced by the mapping audit.
 * These were raw names mapped to an UNRELATED real company (so they never showed as
 * duplicates). Keys are matched against raw holding names at build time. */
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const work = JSON.parse(fs.readFileSync(path.join(root, 'data/_namework.json'), 'utf8'));
const canonPath = path.join(root, 'data/holdings-canonical.json');
const canon = JSON.parse(fs.readFileSync(canonPath, 'utf8'));
const hnorm = (s) => (s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');

// safety: confirm "تنمية" (generic) is only used by "Tanmiya Capital" before removing it
let tanmiyaOnly = true;
for (const w of work) for (const rp of w.raws) {
  if ((rp.rawAr ?? '').trim() === 'تنمية' && hnorm(rp.rawEn) !== 'tanmiya capital') tanmiyaOnly = false;
}
console.log('ar:تنمية used only by Tanmiya Capital:', tanmiyaOnly);

const set = (k, cEn, cAr) => { canon[k] = { cEn, cAr: cAr ?? null }; };
const del = (k) => { if (k in canon) delete canon[k]; };

// 1) Knowledge Net (Knowledgenet 9561) — was wrongly -> Knowledge Economic City (4310)
const KN = 'Knowledge Net Computer Company';
set('knowledge net', KN, null);
set('knowledge net co', KN, null);
set('ar:نت للمعرفة', KN, null);
set('ar:شبكة المعرفة', KN, null);

// 2) Shaker Group (Al Hassan Ghazi Ibrahim Shaker 1214) — was wrongly -> Al-Khaleej Training
set('shaker group', 'Al Hassan Ghazi Ibrahim Shaker Company', 'شركة الحسن غازي إبراهيم شاكر');

// 3) Al Arabia (Saudi Advertising) — OOH advertising (Arabian Contracting Services 4191),
//    was wrongly -> Arabian Co for Technical Supplies
set('al arabia (saudi advertising)', 'Arabian Contracting Services Company (Al Arabia)', null);

// 4) SISCO / سيسكو = Saudi Industrial Services (2190 -> Sustained Infrastructure Holding),
//    was wrongly -> hallucinated "Saudi Internet & Telecom Services Company"
const SISCO = 'Sustained Infrastructure Holding Company (SISCO)';
const SISCO_AR = 'شركة البنية التحتية المستدامة القابضة';
set('sisco', SISCO, SISCO_AR);
set('cisco (saudi)', SISCO, SISCO_AR);
set('sisco (saudi internet & telecom services company)', SISCO, SISCO_AR);
set('sisco (saudi information technology)', SISCO, SISCO_AR);
set('ar:سيسكو', SISCO, SISCO_AR);

// 5) Tanmiya Capital (a finance firm) — wrongly -> Tanmiah Food. Leave unchanged (null).
del('tanmiya capital');
if (tanmiyaOnly) del('ar:تنمية');

fs.writeFileSync(canonPath, JSON.stringify(canon, null, 0));
console.log('fixed. canonical entries:', Object.keys(canon).length);
