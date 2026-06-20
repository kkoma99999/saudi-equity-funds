// Normalize the newly extracted quarter JSONs for the 96 h98 funds:
//  - backfill holdings.nameAr from data/holdings-map.json (nameEn match)
//  - coerce allocation slices to {labelEn,labelAr,pct}
//  - coerce fundSize to {aum:number,currency} or null
//  - coerce weightPct / pct to number|null
const fs = require("fs");
const path = require("path");
const codes = JSON.parse(fs.readFileSync("data/extract-codes.json", "utf8"));
const map = JSON.parse(fs.readFileSync("data/holdings-map.json", "utf8"));
const num = (v) => (typeof v === "number" && isFinite(v)) ? v : (typeof v === "string" && v.trim() !== "" && isFinite(+v) ? +v : null);
const norm = (s) => (s == null ? "" : String(s).trim().toLowerCase());

function fixSlice(x) {
  if (!x || typeof x !== "object") return null;
  const labelEn = x.labelEn ?? x.nameEn ?? x.name ?? x.label ?? null;
  const labelAr = x.labelAr ?? x.nameAr ?? null;
  const pct = num(x.pct ?? x.weightPct ?? x.percent ?? x.value);
  if (labelEn == null || pct == null) return null;
  return { labelEn: String(labelEn).trim(), labelAr: labelAr ? String(labelAr).trim() : null, pct };
}

let files = 0, holdFilled = 0, sliceFix = 0, sizeNull = 0;
for (const code of codes) {
  const matches = fs.readdirSync("data/quarters").filter((f) => f.startsWith(code + "_") && f.endsWith(".json"));
  for (const f of matches) {
    const p = path.join("data/quarters", f);
    let q;
    try { q = JSON.parse(fs.readFileSync(p, "utf8")); } catch (e) { console.log("BAD JSON:", f, e.message); continue; }
    files++;
    // holdings
    if (Array.isArray(q.holdings)) {
      q.holdings = q.holdings.map((h) => {
        if (!h || typeof h !== "object") return null;
        const nameEn = (h.nameEn ?? h.name ?? "").toString().trim();
        let nameAr = h.nameAr ? String(h.nameAr).trim() : null;
        if ((!nameAr) && nameEn && map[norm(nameEn)]) { nameAr = map[norm(nameEn)].nameAr; holdFilled++; }
        return { nameEn, nameAr: nameAr || null, weightPct: num(h.weightPct ?? h.weight ?? h.pct) };
      }).filter((h) => h && h.nameEn);
    } else q.holdings = [];
    // allocations
    const A = q.allocations && typeof q.allocations === "object" ? q.allocations : {};
    for (const k of ["byAsset", "bySector", "byGeography"]) {
      const before = Array.isArray(A[k]) ? A[k].length : 0;
      A[k] = (Array.isArray(A[k]) ? A[k] : []).map(fixSlice).filter(Boolean);
      if (A[k].length !== before) sliceFix++;
    }
    q.allocations = { byAsset: A.byAsset || [], bySector: A.bySector || [], byGeography: A.byGeography || [] };
    // fundSize
    if (q.fundSize && typeof q.fundSize === "object") {
      const aum = num(q.fundSize.aum);
      if (aum == null) { q.fundSize = null; sizeNull++; }
      else q.fundSize = { aum, currency: q.fundSize.currency || "SAR" };
    } else q.fundSize = null;
    // numeric perf fields
    for (const k of ["returnPct", "ytdPct", "oneYearPct", "threeYearPct", "sinceInceptionPct", "navPerUnit"]) q[k] = num(q[k]);
    fs.writeFileSync(p, JSON.stringify(q, null, 2));
  }
}
console.log(`normalized files=${files} holdingsArFilled=${holdFilled} sliceListsAdjusted=${sliceFix} fundSizeNulled=${sizeNull}`);
