// Fixes from the focused Q4 re-read (verify-q4-ytd workflow):
//  - 001051/001054 2022Q4: 1-Year stored with flipped sign (suffix-minus render
//    quirk); for a Q4 report 1Y == YTD, both negative.
//  - 009033_2025Q4: stored ret was the YTD-variance (-1.88); true Q4 return -8.72.
//    1-Year stored +7.51 was wrong; 1Y == YTD == -13.38.
//  - 101005_2025Q4: cover actually reads "2nd Quarter 2025" (sibling pattern of
//    101001/2/4). Re-key to 2025Q2; stored values already match the source.
//  - 135001/2/3 2025Q4 left as-is: source sheet genuinely prints YTD != 1Y.
const fs = require("fs");
const QDIR = "data/quarters/";

function patch(key, p) {
  const fp = QDIR + key + ".json";
  if (!fs.existsSync(fp)) { console.log("SKIP missing:", key); return; }
  const q = JSON.parse(fs.readFileSync(fp, "utf8"));
  const before = { ret: q.returnPct, ytd: q.ytdPct, y1: q.oneYearPct };
  Object.assign(q, p);
  fs.writeFileSync(fp, JSON.stringify(q, null, 2));
  console.log("patched", key, JSON.stringify(before), "->", JSON.stringify(p));
}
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

patch("001051_2022Q4", { oneYearPct: -16.09 });
patch("001054_2022Q4", { oneYearPct: -10.54 });
patch("009033_2025Q4", { returnPct: -8.72, oneYearPct: -13.38 });
rekey("101005_2025Q4", "101005_2025Q2", 2025, 2, "2025-06-30");
