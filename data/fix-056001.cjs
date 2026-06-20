// Repair 056001: extraction agent wrote a non-canonical shape (top-level id/code/bySector).
// Reshape all 12 files into the canonical QuarterRecord schema. Data is all present.
const fs = require("fs");
const meta = JSON.parse(fs.readFileSync("data/h98-extract-meta.json", "utf8"));
const metaByKey = Object.fromEntries(meta.map((m) => [m.id, m]));
const num = (v) => (typeof v === "number" && isFinite(v)) ? v : (typeof v === "string" && v.trim() !== "" && isFinite(+v) ? +v : null);
const slice = (x) => {
  if (!x || typeof x !== "object") return null;
  const labelEn = x.labelEn ?? x.name ?? x.label ?? null;
  const pct = num(x.pct ?? x.weightPct ?? x.percent);
  if (labelEn == null || pct == null) return null;
  return { labelEn: String(labelEn).trim(), labelAr: x.labelAr ?? x.nameAr ?? null, pct };
};

const files = fs.readdirSync("data/quarters").filter((f) => f.startsWith("056001_") && f.endsWith(".json"));
let fixed = 0;
for (const f of files) {
  const key = f.replace(".json", "");
  const p = "data/quarters/" + f;
  const q = JSON.parse(fs.readFileSync(p, "utf8"));
  const m = metaByKey[key] || {};
  const out = {
    listingCode: q.listingCode || q.code || key.split("_")[0],
    internalId: q.internalId || m.internalId || null,
    inceptionDate: q.inceptionDate || null,
    quarter: q.quarter ?? m.quarter,
    year: q.year ?? m.year,
    asOf: q.asOf || m.asOf || null,
    returnPct: num(q.returnPct), ytdPct: num(q.ytdPct), oneYearPct: num(q.oneYearPct),
    threeYearPct: num(q.threeYearPct), sinceInceptionPct: num(q.sinceInceptionPct), navPerUnit: num(q.navPerUnit),
    holdings: Array.isArray(q.holdings) ? q.holdings.map((h) => ({ nameEn: (h.nameEn || h.name || "").toString().trim(), nameAr: h.nameAr || null, weightPct: num(h.weightPct ?? h.pct) })).filter((h) => h.nameEn) : [],
    allocations: {
      byAsset: (Array.isArray(q.byAsset) ? q.byAsset : (q.allocations && q.allocations.byAsset) || []).map(slice).filter(Boolean),
      bySector: (Array.isArray(q.bySector) ? q.bySector : (q.allocations && q.allocations.bySector) || []).map(slice).filter(Boolean),
      byGeography: (Array.isArray(q.byGeography) ? q.byGeography : (q.allocations && q.allocations.byGeography) || []).map(slice).filter(Boolean),
    },
    fundSize: q.fundSize && typeof q.fundSize === "object" && num(q.fundSize.aum) != null ? { aum: num(q.fundSize.aum), currency: q.fundSize.currency || "SAR" } : null,
    factSheetUrlEn: q.factSheetUrlEn || (m.url || null),
  };
  fs.writeFileSync(p, JSON.stringify(out, null, 2));
  fixed++;
}
console.log("056001 reshaped files=" + fixed);
