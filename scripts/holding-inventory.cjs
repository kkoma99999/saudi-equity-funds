/* Build a holdings-name inventory from the SHIPPED dataset (public/data/funds.json)
 * to drive a name-cleanup + duplicate-detection pass.
 * Emits data/_holding-inventory.json and prints a human summary. */
const fs = require('fs');
const path = require('path');
const root = process.cwd();

const funds = JSON.parse(fs.readFileSync(path.join(root, 'public/data/funds.json'), 'utf8')).funds;
const canon = JSON.parse(fs.readFileSync(path.join(root, 'data/holdings-canonical.json'), 'utf8'));

// --- collect every distinct shipped holding name ---
const byEn = new Map(); // nameEn -> {count, ar:Set, funds:Set}
const arOnly = new Map(); // for holdings whose nameEn === nameAr (no English label)
for (const f of funds) {
  if (!f.quarters) continue;
  for (const q of f.quarters) {
    if (!Array.isArray(q.holdings)) continue;
    for (const h of q.holdings) {
      const en = (h.nameEn ?? '').trim();
      const ar = (h.nameAr ?? '').trim();
      if (!en) continue;
      if (!byEn.has(en)) byEn.set(en, { count: 0, ar: new Set(), funds: new Set() });
      const e = byEn.get(en);
      e.count++;
      if (ar) e.ar.add(ar);
      e.funds.add(f.listingCode);
    }
  }
}

const distinctEn = [...byEn.keys()];

// --- ticker / abbreviation detection ---
const tickerRe = /^[A-Z0-9&.\-]{2,7}( ?AB| ?AR| Equity| SAU)?$/;
const isArabic = (s) => /[؀-ۿ]/.test(s);
const tickers = distinctEn
  .filter((en) => {
    if (isArabic(en)) return false;
    // short all-caps token, or contains a Bloomberg-style suffix
    const compact = en.replace(/\s+/g, ' ').trim();
    if (/\b(AB|AR)\b/.test(compact) && compact.length <= 14 && compact === compact.toUpperCase()) return true;
    if (tickerRe.test(compact) && /[A-Z]/.test(compact) && compact === compact.toUpperCase()) return true;
    // very short uppercase-only names (e.g. "STC", "SNB", "ACWA")
    if (compact.length <= 6 && compact === compact.toUpperCase() && /^[A-Z]/.test(compact) && !/\d/.test(compact))
      return true;
    return false;
  })
  .map((en) => ({ nameEn: en, count: byEn.get(en).count, ar: [...byEn.get(en).ar], funds: [...byEn.get(en).funds] }));

// --- duplicate clustering by fingerprint ---
const STOP = new Set([
  'company', 'co', 'corp', 'corporation', 'group', 'holding', 'holdings', 'the', 'saudi', 'ltd', 'limited',
  'plc', 'inc', 'and', 'for', 'of', 'al', 'company.', 'co.', 'sa', 'ksa', 'industries', 'industrial',
]);
function fingerprint(en) {
  return en
    .toLowerCase()
    .replace(/[()'".,&\-\/]/g, ' ')
    .split(/\s+/)
    .filter((w) => w && !STOP.has(w))
    .sort()
    .join(' ');
}
const fpMap = new Map();
for (const en of distinctEn) {
  if (isArabic(en)) continue; // arabic-only display handled separately
  const fp = fingerprint(en);
  if (!fp) continue;
  if (!fpMap.has(fp)) fpMap.set(fp, []);
  fpMap.get(fp).push(en);
}
const dupClusters = [...fpMap.entries()]
  .filter(([, names]) => new Set(names).size > 1)
  .map(([fp, names]) => ({
    fp,
    names: [...new Set(names)].map((en) => ({ nameEn: en, count: byEn.get(en).count, funds: [...byEn.get(en).funds] })),
  }))
  .sort((a, b) => b.names.length - a.names.length);

// --- Arabic-only display names (nameEn is itself Arabic => no English) ---
const arabicDisplay = distinctEn
  .filter((en) => isArabic(en))
  .map((en) => ({ nameEn: en, count: byEn.get(en).count, funds: [...byEn.get(en).funds] }));

// --- canonical map: detect near-duplicate canonical display strings (same company, 2+ cEn) ---
const cEnByFp = new Map();
for (const [k, v] of Object.entries(canon)) {
  if (!v || !v.cEn) continue;
  const fp = fingerprint(v.cEn);
  if (!fp) continue;
  if (!cEnByFp.has(fp)) cEnByFp.set(fp, new Set());
  cEnByFp.get(fp).add(v.cEn);
}
const canonDupDisplay = [...cEnByFp.entries()]
  .filter(([, s]) => s.size > 1)
  .map(([fp, s]) => ({ fp, cEns: [...s] }))
  .sort((a, b) => b.cEns.length - a.cEns.length);

const out = {
  distinctEnCount: distinctEn.length,
  tickerCount: tickers.length,
  dupClusterCount: dupClusters.length,
  arabicDisplayCount: arabicDisplay.length,
  canonDupDisplayCount: canonDupDisplay.length,
  tickers,
  dupClusters,
  arabicDisplay,
  canonDupDisplay,
};
fs.writeFileSync(path.join(root, 'data/_holding-inventory.json'), JSON.stringify(out, null, 2));

console.log('distinct shipped nameEn:', distinctEn.length);
console.log('ticker-style names:', tickers.length);
console.log('duplicate display clusters (>1 spelling, same fingerprint):', dupClusters.length);
console.log('arabic-only display names:', arabicDisplay.length);
console.log('canonical map near-dup display strings:', canonDupDisplay.length);
console.log('\n=== TICKER-STYLE NAMES ===');
for (const t of tickers) console.log(`  ${JSON.stringify(t.nameEn)}  x${t.count}  funds:${t.funds.join(',')}  ar:${JSON.stringify(t.ar)}`);
console.log('\n=== DUP CLUSTERS (top 40) ===');
for (const c of dupClusters.slice(0, 40)) console.log('  [' + c.names.map((n) => `${JSON.stringify(n.nameEn)}x${n.count}`).join(' | ') + ']');
console.log('\n=== CANONICAL near-dup display (top 30) ===');
for (const c of canonDupDisplay.slice(0, 30)) console.log('  ' + JSON.stringify(c.cEns));
console.log('\n=== ARABIC-ONLY display names (top 40) ===');
for (const a of arabicDisplay.slice(0, 40)) console.log(`  ${JSON.stringify(a.nameEn)} x${a.count} funds:${a.funds.join(',')}`);
