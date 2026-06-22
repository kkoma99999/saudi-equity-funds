/* Generate N self-contained evaluate_script collector files.
 * Each file is a single async arrow function that, run on the authenticated
 * saudiexchange.sa page, fetches its slice of fund detail pages in-session and
 * returns { [listingCode]: { status, internalId, available:[ "YYYYQn", ... ] } }.
 * The grid (row=quarter, col=year) is the authoritative "available quarters".
 */
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const urls = JSON.parse(fs.readFileSync(path.join(root, 'data/_detail_urls.json'), 'utf8'));
const identity = JSON.parse(fs.readFileSync(path.join(root, 'data/funds.identity.json'), 'utf8'));
const codes = identity.map((f) => f.listingCode).filter((c) => urls[c]);

const N = 6;
const slices = Array.from({ length: N }, () => ({}));
codes.forEach((c, i) => { slices[i % N][c] = urls[c]; });

const parser = String.raw`
  const qmap = { 'الربع الأول': 1, 'الربع الثاني': 2, 'الربع الثالث': 3, 'الربع الرابع': 4 };
  function parseGrid(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const fsTable = [...doc.querySelectorAll('table')].find((t) => t.querySelector('a[href*="factsheet"]'));
    if (!fsTable) return { available: [], internalId: null };
    const trs = [...fsTable.querySelectorAll('tr')];
    let years = null;
    for (const tr of trs) {
      const cells = [...tr.children];
      if (cells.filter((c) => /^20\d\d$/.test(c.textContent.trim())).length >= 2) {
        years = cells.map((c) => { const t = c.textContent.trim(); return /^(20\d\d)$/.test(t) ? +t : null; });
        break;
      }
    }
    if (!years) return { available: [], internalId: null };
    const avail = new Set();
    let internalId = null;
    for (const tr of trs) {
      const cells = [...tr.children];
      const q = qmap[(cells[0] && cells[0].textContent || '').trim()];
      if (!q) continue;
      cells.forEach((c, idx) => {
        const a = c.querySelector('a[href*="factsheet"]');
        if (a && years[idx]) {
          avail.add(years[idx] + 'Q' + q);
          if (!internalId) { const m = a.getAttribute('href').match(/factsheet\/(\d+)_/); if (m) internalId = m[1]; }
        }
      });
    }
    return { available: [...avail].sort(), internalId };
  }`;

slices.forEach((slice, i) => {
  const body = `async () => {
  if (!location.hostname.includes('saudiexchange')) return { error: 'wrong-page', host: location.hostname };
  const urls = ${JSON.stringify(slice)};
${parser}
  const out = {};
  for (const [code, url] of Object.entries(urls)) {
    try {
      const res = await fetch(url, { credentials: 'include' });
      const html = await res.text();
      out[code] = { status: res.status, ...parseGrid(html) };
    } catch (e) { out[code] = { error: String(e) }; }
  }
  return out;
}`;
  fs.writeFileSync(path.join(root, `data/_collect_${i}.js`), body);
});

console.log(`Generated ${N} collectors covering ${codes.length} funds`);
slices.forEach((s, i) => console.log(`  _collect_${i}.js: ${Object.keys(s).length} funds`));
