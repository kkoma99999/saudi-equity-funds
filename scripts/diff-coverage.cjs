/* Merge the 6 Tadawul grid slices and diff against the website's quarter files.
 * Emits data/quarter-coverage.json + a human-readable report to stdout.
 *
 *   available = quarters Tadawul currently publishes a fact sheet for (grid)
 *   used      = quarters the website has a data/quarters/{code}_{Y}Q{n}.json for
 *   missing   = available - used   (Tadawul has it, website doesn't -> backfillable)
 *   extra     = used - available   (website has it, Tadawul no longer shows it -> anomaly)
 */
const fs = require('fs');
const path = require('path');
const root = process.cwd();

// 1. merge slices
const grids = {};
for (let i = 0; i < 6; i++) {
  const p = path.join(root, `data/tadawul-grids/slice_${i}.json`);
  Object.assign(grids, JSON.parse(fs.readFileSync(p, 'utf8')));
}

// 2. website coverage from quarter filenames
const qdir = path.join(root, 'data/quarters');
const used = {};
for (const f of fs.readdirSync(qdir).filter((f) => f.endsWith('.json'))) {
  const m = f.match(/^(\w+)_(\d{4})Q(\d)\.json$/);
  if (!m) continue;
  (used[m[1]] ||= new Set()).add(`${m[2]}Q${m[3]}`);
}

// 3. identity + exclusions
const identity = JSON.parse(fs.readFileSync(path.join(root, 'data/funds.identity.json'), 'utf8'));
const nameOf = {};
for (const f of identity) nameOf[f.listingCode] = f.nameEn;
const excluded = new Set(JSON.parse(fs.readFileSync(path.join(root, 'data/excluded.json'), 'utf8')).codes);

const sortQ = (a, b) => a.localeCompare(b);
const rows = [];
for (const f of identity) {
  const code = f.listingCode;
  const g = grids[code];
  const avail = new Set(g && g.available ? g.available : []);
  const usedSet = used[code] || new Set();
  const missing = [...avail].filter((q) => !usedSet.has(q)).sort(sortQ);
  const extra = [...usedSet].filter((q) => !avail.has(q)).sort(sortQ);
  rows.push({
    code,
    name: nameOf[code] || '',
    excluded: excluded.has(code),
    availCount: avail.size,
    usedCount: usedSet.size,
    availRange: avail.size ? `${[...avail].sort(sortQ)[0]}..${[...avail].sort(sortQ).slice(-1)[0]}` : '-',
    missing,
    extra,
  });
}

fs.writeFileSync(path.join(root, 'data/quarter-coverage.json'), JSON.stringify(rows, null, 2));

// ---- report ----
const active = rows.filter((r) => !r.excluded);
const exc = rows.filter((r) => r.excluded);
const withMissing = active.filter((r) => r.missing.length).sort((a, b) => b.missing.length - a.missing.length);
const withExtra = active.filter((r) => r.extra.length).sort((a, b) => b.extra.length - a.extra.length);
const totalMissing = active.reduce((a, r) => a + r.missing.length, 0);

console.log(`\n=== COVERAGE SUMMARY (active/shipped funds: ${active.length}) ===`);
console.log(`Fully in sync (no missing quarters): ${active.filter((r) => !r.missing.length).length}`);
console.log(`Funds with MISSING quarters (Tadawul has, site lacks): ${withMissing.length}`);
console.log(`Total missing quarter-records to backfill: ${totalMissing}`);
console.log(`Funds with EXTRA quarters (site has, Tadawul no longer shows): ${withExtra.length}`);

console.log(`\n=== FUNDS WITH MISSING QUARTERS (backfillable) ===`);
console.log('code   used avail  missing');
for (const r of withMissing) {
  console.log(`${r.code}  ${String(r.usedCount).padStart(3)} ${String(r.availCount).padStart(4)}   ${r.missing.join(',')}   [${r.name.slice(0, 32)}]`);
}

if (withExtra.length) {
  console.log(`\n=== FUNDS WITH EXTRA QUARTERS (site has, Tadawul grid lacks) ===`);
  console.log('code   used avail  extra');
  for (const r of withExtra) {
    console.log(`${r.code}  ${String(r.usedCount).padStart(3)} ${String(r.availCount).padStart(4)}   ${r.extra.join(',')}   [${r.name.slice(0, 32)}]`);
  }
}

console.log(`\n=== EXCLUDED FUNDS (not shipped; for reference) ===`);
for (const r of exc) console.log(`${r.code}  used=${r.usedCount} avail=${r.availCount} (${r.availRange})  [${r.name.slice(0, 32)}]`);
