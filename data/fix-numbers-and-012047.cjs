// (1) Re-key 012047_2024Q2 -> 012047_2024Q1. Cover is CID-unreadable for the
//     quarter, but NAV math is exact: 2023Q4 nav 14.2959 x (1+0.1388) = 16.28,
//     and 1y 41.07% = 16.28/11.5404 (Q1 2023). ret==ytd=13.88 is the Q1 signature.
//     The earlier deep-read agent misread الأول(Q1) as الرابع(Q4). 6th Al Rajhi
//     sibling whose Q1-2024 was misfiled as 2024Q2.
// (2) Q1-identity / column-error number fixes confirmed by the 33-record deep read.
//     For a Q1 report YTD == 3-month return by definition; fix YTDs that captured
//     the 1-year value instead.
const fs = require("fs");
const QDIR = "data/quarters/";

function rekey(oldKey, newKey, year, quarter, asOf) {
  const o = QDIR + oldKey + ".json", n = QDIR + newKey + ".json";
  if (!fs.existsSync(o)) { console.log("SKIP missing:", oldKey); return; }
  if (n !== o && fs.existsSync(n)) { console.log("ABORT target exists:", newKey); return; }
  const q = JSON.parse(fs.readFileSync(o, "utf8"));
  q.year = year; q.quarter = quarter; q.asOf = asOf;
  fs.writeFileSync(n, JSON.stringify(q, null, 2));
  if (n !== o) fs.unlinkSync(o);
  console.log("re-keyed", oldKey, "->", newKey);
}

// (1)
rekey("012047_2024Q2", "012047_2024Q1", 2024, 1, "2024-03-31");

// (2) field fixes: key -> {set fields}
const fixes = [
  // 009006_2025Q1 already correctly keyed; ret/ytd from deep read (-0.5/-0.5)
  ["009006_2025Q1", { returnPct: -0.5, ytdPct: -0.5 }],
  // 009033_2025Q1 ret/ytd -5.02 (Q1, ret==ytd)
  ["009033_2025Q1", { returnPct: -5.02, ytdPct: -5.02 }],
  // 135003_2026Q1 Q1: ytd must equal 3-month (0.32); stored -17.4 was wrong column
  ["135003_2026Q1", { ytdPct: 0.32 }],
  // 164004_2024Q1 Q1: ytd must equal 3-month (12.99); stored 22.21 was the 1-year
  ["164004_2024Q1", { ytdPct: 12.99 }],
  // 506001_2026Q1 Q1: ytd -3.92 == 1y -3.92 (wrong column); set to 3-month -5.78
  ["506001_2026Q1", { ytdPct: -5.78 }],
];
for (const [key, patch] of fixes) {
  const p = QDIR + key + ".json";
  if (!fs.existsSync(p)) { console.log("SKIP missing:", key); continue; }
  const q = JSON.parse(fs.readFileSync(p, "utf8"));
  const before = { returnPct: q.returnPct, ytdPct: q.ytdPct };
  Object.assign(q, patch);
  fs.writeFileSync(p, JSON.stringify(q, null, 2));
  console.log("patched", key, JSON.stringify(before), "->", JSON.stringify(patch));
}
