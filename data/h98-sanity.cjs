// Deterministic sanity sweep over the 96 h98 funds' quarter files.
// Flags records likely to be wrong, so verification can be targeted.
const fs = require("fs");
const codes = JSON.parse(fs.readFileSync("data/extract-codes.json", "utf8"));
const flags = [];
const add = (key, msg) => flags.push(`${key}: ${msg}`);
let total = 0;
const perFundEquity = {};

for (const code of codes) {
  const files = fs.readdirSync("data/quarters").filter((f) => f.startsWith(code + "_") && f.endsWith(".json"));
  for (const f of files) {
    let q; try { q = JSON.parse(fs.readFileSync("data/quarters/" + f, "utf8")); } catch (e) { add(f, "INVALID JSON"); continue; }
    total++;
    const key = f.replace(".json", "");
    // perf ranges
    for (const k of ["returnPct", "ytdPct", "oneYearPct", "threeYearPct"]) {
      const v = q[k];
      if (v != null && Math.abs(v) > 90) add(key, `${k}=${v} (|>90|, check not cumulative/benchmark mix)`);
    }
    // holdings
    const hs = q.holdings || [];
    const wsum = hs.reduce((a, h) => a + (typeof h.weightPct === "number" ? h.weightPct : 0), 0);
    if (hs.length === 0) add(key, "no holdings");
    if (wsum > 100.5) add(key, `holdings weight sum ${wsum.toFixed(1)} > 100`);
    if (hs.length > 0 && hs.every((h) => h.weightPct == null)) add(key, "holdings present but ALL weightPct null");
    // equity allocation
    const ba = (q.allocations && q.allocations.byAsset) || [];
    const eq = ba.find((s) => /equit|stock|أسهم|shares/i.test(s.labelEn || ""));
    if (eq) {
      (perFundEquity[code] ||= []).push(eq.pct);
      if (eq.pct < 70) add(key, `EQUITY ${eq.pct}% < 70% (exclusion review)`);
    }
    // nav
    if (q.navPerUnit == null) add(key, "navPerUnit null");
    // identity
    if (!q.listingCode || !q.quarter || !q.year) add(key, "missing identity fields");
  }
}

// per-fund: all navPerUnit null?
for (const code of codes) {
  const files = fs.readdirSync("data/quarters").filter((f) => f.startsWith(code + "_") && f.endsWith(".json"));
  if (files.length === 0) { flags.push(`${code}: NO QUARTER FILES`); continue; }
  const navs = files.map((f) => { try { return JSON.parse(fs.readFileSync("data/quarters/" + f, "utf8")).navPerUnit; } catch { return null; } });
  if (navs.every((n) => n == null)) flags.push(`${code}: ALL quarters missing navPerUnit`);
}

console.log(`sanity: ${total} quarter files checked, ${flags.length} flags`);
const navFlags = flags.filter(f => /navPerUnit null/.test(f));
const other = flags.filter(f => !/navPerUnit null/.test(f));
console.log(`\n--- NON-NAV flags (${other.length}) ---`);
other.forEach((f) => console.log("  " + f));
console.log(`\n--- (${navFlags.length} individual "navPerUnit null" flags suppressed; see ALL-quarters-missing-nav above) ---`);
fs.writeFileSync("data/sanity-flags.json", JSON.stringify(flags, null, 1));
