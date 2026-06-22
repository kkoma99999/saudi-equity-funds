/* Produce the final per-id canonical assignment (data/_apply.json = [{id,cEn,cAr}]).
 * - consensus commits: use the code-group representative name (with display cleanups)
 * - conflicts: route into a committed code-group when codes match & names agree;
 *   else pick the agreed name; manual table decides the 16 name-differ cases.
 * - dropped + low-confidence + manual drops: left unchanged (no entry). */
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const work = JSON.parse(fs.readFileSync(path.join(root, 'data/_namework.json'), 'utf8'));
const R = new Map(JSON.parse(fs.readFileSync(path.join(root, 'data/_resolve-out.json'), 'utf8')).map((x) => [x.id, x]));
const V = new Map(JSON.parse(fs.readFileSync(path.join(root, 'data/_verify-out.json'), 'utf8')).map((x) => [x.id, x]));
const dec = JSON.parse(fs.readFileSync(path.join(root, 'data/_final-decisions.json'), 'utf8'));

const trunc = (s) => /[.]{3}|…/.test(s ?? '');
function pickRep(votes) {
  const m = new Map();
  for (const v of votes) if (v && !trunc(v)) m.set(v, (m.get(v) ?? 0) + 1);
  let best = null, bestN = -1;
  for (const [v, n] of m) if (n > bestN || (n === bestN && v.length > (best?.length ?? 0))) (best = v), (bestN = n);
  return best;
}

// 1) committed code -> canonical {cEn,cAr}
const codeCanon = new Map();
{
  const byCode = new Map();
  for (const c of dec.commits) {
    if (!byCode.has(c.code)) byCode.set(c.code, { cEn: [], cAr: [] });
    const r = R.get(c.id), v = V.get(c.id);
    byCode.get(c.code).cEn.push(r?.cEn, v?.cEn);
    byCode.get(c.code).cAr.push(r?.cAr, v?.cAr);
  }
  for (const [code, g] of byCode) codeCanon.set(code, { cEn: pickRep(g.cEn), cAr: pickRep(g.cAr) });
}
// display cleanups for verbose / rebranded committed groups
const codeDisplay = {
  '1060': { cEn: 'Saudi Awwal Bank', cAr: 'البنك السعودي الأول' },
  '6004': { cEn: 'CATRION Catering Holding Company', cAr: 'شركة كاتريون لتقديم الطعام القابضة' },
  '8250': { cEn: 'Gulf Insurance Group', cAr: 'مجموعة الخليج للتأمين' },
  '4240': { cEn: 'Cenomi Retail', cAr: 'شركة سينومي ريتيل' },
  '2190': { cEn: 'Sustained Infrastructure Holding Company (SISCO)', cAr: 'شركة البنية التحتية المستدامة القابضة' },
};
for (const [code, d] of Object.entries(codeDisplay)) if (codeCanon.has(code)) codeCanon.set(code, d);

// 2) manual adjudication of the 16 name-differ conflicts (+ a couple forced)
const manual = {
  142: { cEn: 'Almunajem Foods Company', cAr: 'شركة المنجم للأغذية' },
  148: { cEn: 'Taiba Investments Company', cAr: 'شركة طيبة للاستثمار' },
  456: { cEn: 'Taiba Investments Company', cAr: 'شركة طيبة للاستثمار' },
  166: { cEn: 'City Cement Company', cAr: 'شركة أسمنت المدينة' },
  299: { cEn: 'First Milling Company', cAr: 'شركة المطاحن الأولى' },
  477: { drop: true },
  158: { cEn: 'Alf Meem Yaa for Medical Supplies and Equipment Company', cAr: 'شركة ألف ميم ياء للمعدات والأجهزة الطبية' },
  121: { cEn: 'Al Hassan Ghazi Ibrahim Shaker Company', cAr: 'شركة الحسن غازي إبراهيم شاكر' },
  347: { cEn: 'Naas Petrol Factory Company', cAr: 'شركة مصنع نآس للبترول' },
  471: { cEn: 'Wataniya Insurance Company', cAr: 'شركة الوطنية للتأمين' },
  114: { cEn: 'Al Masane Al Kobra Mining Company (AMAK)', cAr: 'شركة المصانع الكبرى للتعدين' },
  170: { cEn: 'Alsaif Gallery Furniture Manufacturing Company', cAr: 'شركة السيف غاليري لصناعة الأثاث' },
  441: { cEn: 'Alsaif Gallery Furniture Manufacturing Company', cAr: 'شركة السيف غاليري لصناعة الأثاث' },
  23: { cEn: 'Arabian Internet and Communications Services Company', cAr: 'الشركة العربية لخدمات الإنترنت' },
  127: { cEn: 'Arabian Centres Company (Cenomi Centers)', cAr: 'شركة المراكز العربية' },
  427: { drop: true },
  609: { cEn: 'Ayyan Investment Company', cAr: 'شركة عيان للاستثمار' },
  369: { drop: true }, // "ALMAJDIAH" (المجدية) is not Dar Al Majed (الماجد) — correlated hallucination; leave unchanged
};

const STOP = new Set(['company', 'co', 'corp', 'corporation', 'group', 'holding', 'holdings', 'the', 'for', 'of', 'and', 'al', 'company.', 'co.', 'ltd', 'inc', 'plc']);
const tok = (s) => new Set((s ?? '').toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[()'".,&\-\/]/g, ' ').split(/\s+/).filter((w) => w && !STOP.has(w)));
function jac(a, b) { const A = tok(a), B = tok(b); if (!A.size || !B.size) return 0; let i = 0; for (const x of A) if (B.has(x)) i++; return i / (A.size + B.size - i); }
function betterEn(a, b) {
  if (a && !b) return a; if (b && !a) return b;
  if (trunc(a) && !trunc(b)) return b; if (trunc(b) && !trunc(a)) return a;
  const ae = /company$/i.test(a), be = /company$/i.test(b);
  if (ae && !be) return a; if (be && !ae) return b;
  return a.length >= b.length ? a : b;
}

const dropSet = new Set(Object.entries(manual).filter(([, m]) => m.drop).map(([id]) => +id));
const assign = new Map(); // id -> {cEn,cAr}
for (const c of dec.commits) if (!dropSet.has(c.id)) assign.set(c.id, codeCanon.get(c.code));

let routed = 0, agreed = 0, manualN = 0, dropped = 0;
for (const c of dec.conflicts) {
  const id = c.id;
  if (manual[id]) {
    if (manual[id].drop) { dropped++; continue; }
    assign.set(id, manual[id]); manualN++; continue;
  }
  const r = R.get(id), v = V.get(id);
  // route into a committed group if a code matches and the name agrees
  let target = null;
  for (const cand of [v?.tadawulCode, r?.tadawulCode]) {
    if (cand && codeCanon.has(cand)) {
      const cc = codeCanon.get(cand);
      if (jac(cc.cEn, r?.cEn) >= 0.4 || jac(cc.cEn, v?.cEn) >= 0.4) { target = cc; break; }
    }
  }
  if (target) { assign.set(id, target); routed++; continue; }
  // name-agree fallback: pick the better agreed name
  if (jac(r?.cEn, v?.cEn) >= 0.5) {
    const cEn = betterEn(r?.cEn, v?.cEn);
    const cAr = [v?.cAr, r?.cAr].find((x) => x && !trunc(x)) ?? null;
    assign.set(id, { cEn, cAr }); agreed++; continue;
  }
  dropped++;
}

// expand to raw-key writes
const applyList = [];
for (const [id, can] of assign) {
  if (!can || !can.cEn) continue;
  applyList.push({ id, cEn: can.cEn, cAr: can.cAr ?? null });
}
fs.writeFileSync(path.join(root, 'data/_apply.json'), JSON.stringify(applyList));

// sanity: any duplicate cEn surviving across DIFFERENT companies? report distinct cEn count
const cEns = new Set(applyList.map((a) => a.cEn));
console.log('commits:', dec.commits.length, '| conflict routed:', routed, 'agreed:', agreed, 'manual:', manualN, 'dropped:', dropped);
console.log('total ids assigned:', applyList.length, '| distinct canonical cEn:', cEns.size);
