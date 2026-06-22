/* Enrich the 70-record worklist with internalId, inceptionDate fallback, and the
 * relative Arabic fact-sheet URL (for the quarter file's factSheetUrlAr field). */
const fs = require('fs');
const path = require('path');
const root = process.cwd();

const cov = JSON.parse(fs.readFileSync(path.join(root, 'data/quarter-coverage.json'), 'utf8'));
const cellUrls = JSON.parse(fs.readFileSync(path.join(root, 'data/gap-cell-urls.json'), 'utf8'));
const identity = JSON.parse(fs.readFileSync(path.join(root, 'data/funds.identity.json'), 'utf8'));
const idById = {};
for (const f of identity) idById[f.listingCode] = f;

// inceptionDate fallback: read one existing quarter file per code if present
const qdir = path.join(root, 'data/quarters');
const allQ = fs.readdirSync(qdir).filter((f) => f.endsWith('.json'));
function inceptionFor(code) {
  const f = allQ.find((x) => x.startsWith(code + '_'));
  if (f) {
    try { const d = JSON.parse(fs.readFileSync(path.join(qdir, f), 'utf8')); if (d.inceptionDate) return d.inceptionDate; } catch {}
  }
  return (idById[code] && idById[code].inceptionDate) || null;
}

const work = [];
for (const r of cov) {
  if (r.excluded || !r.missing.length) continue;
  const cells = (cellUrls[r.code] && cellUrls[r.code].cells) || {};
  for (const q of r.missing) {
    const rel = cells[q];
    if (!rel) continue;
    const m = q.match(/(\d{4})Q(\d)/);
    const internalId = (rel.match(/factsheet\/(\d+)_/) || [])[1] || (idById[r.code] && idById[r.code].internalId) || null;
    work.push({
      key: `${r.code}_${q}`,
      code: r.code,
      nameEn: idById[r.code] ? idById[r.code].nameEn : '',
      year: +m[1],
      quarter: +m[2],
      internalId,
      inceptionDate: inceptionFor(r.code),
      factSheetUrlAr: rel,
      pdf: `data/pdfs/backfill/${r.code}_${q}_ar.pdf`,
      out: `data/quarters/${r.code}_${q}.json`,
    });
  }
}
fs.writeFileSync(path.join(root, 'data/backfill-worklist.json'), JSON.stringify(work, null, 2));
console.log(`Enriched worklist: ${work.length} records`);
console.log('sample:', JSON.stringify(work[0]));
const noInception = work.filter((w) => !w.inceptionDate).map((w) => w.code);
if (noInception.length) console.log('no inceptionDate fallback for:', [...new Set(noInception)].join(', '));
