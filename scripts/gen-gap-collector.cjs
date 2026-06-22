/* Build one evaluate_script collector that, for every gap fund (missing>0),
 * fetches its /ar detail page and returns { [code]: { "YYYYQn": arFactsheetUrl, ... } }
 * for ALL available cells. We later filter to the missing cells.
 */
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const urls = JSON.parse(fs.readFileSync(path.join(root, 'data/_detail_urls.json'), 'utf8'));
const cov = JSON.parse(fs.readFileSync(path.join(root, 'data/quarter-coverage.json'), 'utf8'));
const gapCodes = cov.filter((r) => !r.excluded && r.missing.length).map((r) => r.code);
const slice = {};
for (const c of gapCodes) if (urls[c]) slice[c] = urls[c];

const body = `async () => {
  if (!location.hostname.includes('saudiexchange')) return { error: 'wrong-page', host: location.hostname };
  const urls = ${JSON.stringify(slice)};
  const qmap = { 'الربع الأول': 1, 'الربع الثاني': 2, 'الربع الثالث': 3, 'الربع الرابع': 4 };
  function parseCells(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const fsTable = [...doc.querySelectorAll('table')].find((t) => t.querySelector('a[href*="factsheet"]'));
    if (!fsTable) return {};
    const trs = [...fsTable.querySelectorAll('tr')];
    let years = null;
    for (const tr of trs) {
      const cells = [...tr.children];
      if (cells.filter((c) => /^20\\d\\d$/.test(c.textContent.trim())).length >= 2) {
        years = cells.map((c) => { const t = c.textContent.trim(); return /^(20\\d\\d)$/.test(t) ? +t : null; });
        break;
      }
    }
    if (!years) return {};
    const out = {};
    for (const tr of trs) {
      const tds = [...tr.children];
      const q = qmap[(tds[0] && tds[0].textContent || '').trim()];
      if (!q) continue;
      tds.forEach((c, idx) => {
        const a = c.querySelector('a[href*="factsheet"]');
        if (a && years[idx]) out[years[idx] + 'Q' + q] = a.getAttribute('href');
      });
    }
    return out;
  }
  const result = {};
  for (const [code, url] of Object.entries(urls)) {
    try {
      const res = await fetch(url, { credentials: 'include' });
      result[code] = { status: res.status, cells: parseCells(await res.text()) };
    } catch (e) { result[code] = { error: String(e) }; }
  }
  return result;
}`;

fs.writeFileSync(path.join(root, 'data/_gap_collector.js'), body);
console.log(`Gap funds: ${gapCodes.length}, collector size ${body.length} bytes -> data/_gap_collector.js`);
