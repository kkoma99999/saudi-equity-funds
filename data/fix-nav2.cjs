// Fixes from the NAV/return continuity re-read (verify-nav2 workflow).
// All other continuity flags were confirmed FAITHFUL to source:
//  - 030003/030017/030024 (Jadwa) & 158002/03/16/23 (GIB) are MULTI-CLASS:
//    each code's NAV series legitimately jumps between class price levels.
//  - 006013_2023Q3/Q4, 006003_2022Q4, 009033_2025Q3, 138001_2025Q1,
//    135003_2025Q4: NAV + return both confirmed printed (distributions /
//    dealing-day timing explain the apparent discontinuity). Left as-is.
// Only three genuine errors found:
//  (1) 009006_2025Q4: stored ret +6.3 was the YTD-variance-vs-benchmark cell;
//      true FUND 3-month = -9.59 (NAV 191.26 -> 172.92 confirms). ytd/1y -15.71
//      are NAV-confirmed for the full year, leave them.
//  (2) 011049_2024Q3: stored ret -5.6 was the Variance/Alpha (fund-minus-bench)
//      row; true FUND 3-month = +2.39. ytd -7.77 likewise wrong; true YTD -1.53
//      (= compounding Q1 2.47 x Q2 -6.14 x Q3 2.39).
//  (3) 014008_2023Q4: source prints NAV 1.9119, stored 1.919 (transcription).
const fs = require("fs");
const QDIR = "data/quarters/";

function patch(key, p) {
  const fp = QDIR + key + ".json";
  if (!fs.existsSync(fp)) { console.log("SKIP missing:", key); return; }
  const q = JSON.parse(fs.readFileSync(fp, "utf8"));
  const before = { ret: q.returnPct, ytd: q.ytdPct, nav: q.navPerUnit };
  Object.assign(q, p);
  fs.writeFileSync(fp, JSON.stringify(q, null, 2));
  console.log("patched", key, JSON.stringify(before), "->", JSON.stringify(p));
}

patch("009006_2025Q4", { returnPct: -9.59 });
patch("011049_2024Q3", { returnPct: 2.39, ytdPct: -1.53 });
patch("014008_2023Q4", { navPerUnit: 1.9119 });
