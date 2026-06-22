/* Build the 70-record backfill worklist (code,year,quarter,url) by intersecting
 * gap-cell-urls.json with the `missing` lists in quarter-coverage.json, then emit
 * N download scripts. Each is an async arrow function that fetches its batch of
 * fact-sheet PDFs in-session and returns { "<code>_<Y>Q<n>": {ok,bytes,base64} }.
 */
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const ORIGIN = 'https://www.saudiexchange.sa';

const cov = JSON.parse(fs.readFileSync(path.join(root, 'data/quarter-coverage.json'), 'utf8'));
const cellUrls = JSON.parse(fs.readFileSync(path.join(root, 'data/gap-cell-urls.json'), 'utf8'));

const work = [];
const problems = [];
for (const r of cov) {
  if (r.excluded || !r.missing.length) continue;
  const cells = (cellUrls[r.code] && cellUrls[r.code].cells) || {};
  for (const q of r.missing) {
    const url = cells[q];
    if (!url) { problems.push(`${r.code} ${q} (no url)`); continue; }
    const m = q.match(/(\d{4})Q(\d)/);
    work.push({ key: `${r.code}_${q}`, code: r.code, year: +m[1], quarter: +m[2], url: ORIGIN + url });
  }
}

fs.writeFileSync(path.join(root, 'data/backfill-worklist.json'), JSON.stringify(work, null, 2));
console.log(`Worklist: ${work.length} records` + (problems.length ? `; PROBLEMS: ${problems.join(', ')}` : ''));

const N = 6;
const batches = Array.from({ length: N }, () => ({}));
work.forEach((w, i) => { batches[i % N][w.key] = w.url; });

batches.forEach((batch, i) => {
  const body = `async () => {
  if (!location.hostname.includes('saudiexchange')) return { error: 'wrong-page', host: location.hostname };
  const urls = ${JSON.stringify(batch)};
  const out = {};
  for (const [key, url] of Object.entries(urls)) {
    try {
      const res = await fetch(url, { credentials: 'include' });
      if (!res.ok) { out[key] = { ok: false, status: res.status }; continue; }
      const buf = new Uint8Array(await res.arrayBuffer());
      let bin = ''; const CH = 0x8000;
      for (let i = 0; i < buf.length; i += CH) bin += String.fromCharCode.apply(null, buf.subarray(i, i + CH));
      out[key] = { ok: true, bytes: buf.length, base64: btoa(bin) };
    } catch (e) { out[key] = { ok: false, error: String(e) }; }
  }
  return out;
}`;
  fs.writeFileSync(path.join(root, `data/_dl_${i}.js`), body);
});
console.log(`Generated ${N} download scripts (~${Math.ceil(work.length / N)} each)`);
batches.forEach((b, i) => console.log(`  _dl_${i}.js: ${Object.keys(b).length} records`));
