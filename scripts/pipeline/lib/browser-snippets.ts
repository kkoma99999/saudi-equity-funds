/**
 * Browser snippets for the Chrome-DevTools-MCP-driven scrape.
 *
 * These are the function bodies to pass to mcp__chrome-devtools__evaluate_script
 * while the authenticated Saudi Exchange session is open. They are kept here as
 * the single source of truth for the scrape so a future automated driver can
 * reuse them verbatim. The orchestrator (Claude Code) runs them and writes the
 * returned JSON to the data/ artifacts named below.
 */

/** Apply Asset Class = Equity (EQ) + Exposure = Local (LO), then harvest rows. */
export const SCRAPE_LISTING = String.raw`async () => {
  function setSelect(name, value) {
    const s = document.querySelector('select[name="' + name + '"]');
    if (!s) return false;
    s.value = value;
    s.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }
  setSelect('assetClass', 'EQ');
  setSelect('fundExposure', 'LO');
  await new Promise((r) => setTimeout(r, 2500));
  const tables = Array.from(document.querySelectorAll('table'));
  const tbl = tables.find((t) => t.querySelectorAll('tbody tr').length > 0);
  const rows = Array.from(tbl.querySelectorAll('tbody tr')).filter((r) => r.offsetParent !== null);
  return rows.map((r) => {
    const td = Array.from(r.querySelectorAll('td')).map((c) => c.textContent.trim());
    const a = r.querySelector('a');
    return {
      nameAr: td[0], managerAr: td[1], currencyAr: td[2], shariahAr: td[3],
      objectiveAr: td[4], navPerUnit: td[5], ytdChangePct: td[6],
      valuationDate: td[7], nav: td[8], href: a ? a.getAttribute('href') : null,
    };
  });
}`;

/** On a fund detail page: read internalId + latest fact-sheet (EN/AR) URLs. */
export const DISCOVER_DETAIL = String.raw`() => {
  const links = Array.from(document.querySelectorAll('a[href*="/Resources/mfpdfs/factsheet/"]'))
    .map((a) => a.getAttribute('href'));
  // path: /Resources/mfpdfs/factsheet/{internalId}_5_{YYYY-MM-DD}_..._{En|Ar}.pdf
  const parsed = links.map((h) => {
    const m = h.match(/factsheet\/(\d+)_5_(\d{4}-\d{2}-\d{2})_[^_]*_(En|Ar)\.pdf/i);
    return m ? { href: h, internalId: m[1], date: m[2], lang: m[3].toLowerCase() } : null;
  }).filter(Boolean);
  const internalId = parsed[0] ? parsed[0].internalId : null;
  const byLang = { en: null, ar: null };
  for (const lang of ['en', 'ar']) {
    const cands = parsed.filter((p) => p.lang === lang).sort((a, b) => b.date.localeCompare(a.date));
    if (cands[0]) byLang[lang] = { href: cands[0].href, date: cands[0].date };
  }
  return { internalId, factSheetEn: byLang.en, factSheetAr: byLang.ar };
}`;

/** Download a PDF inside the authenticated session; returns base64 (or status). */
export const DOWNLOAD_PDF = (url: string) => String.raw`async () => {
  const res = await fetch(${JSON.stringify(url)}, { credentials: 'include' });
  if (!res.ok) return { ok: false, status: res.status };
  const buf = new Uint8Array(await res.arrayBuffer());
  let bin = '';
  const CH = 0x8000;
  for (let i = 0; i < buf.length; i += CH) bin += String.fromCharCode.apply(null, buf.subarray(i, i + CH));
  return { ok: true, status: 200, bytes: buf.length, base64: btoa(bin) };
}`;

export const ARTIFACTS = {
  listingRaw: 'data/listing.raw.json',
  manifest: 'data/manifest.json',
  pdfsDir: 'data/pdfs',
  extractedDir: 'data/extracted',
  identity: 'data/funds.identity.json',
  shipped: 'public/data/funds.json',
} as const;
