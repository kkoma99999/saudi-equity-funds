// Two "2026Q1" records came from the old latest-sweep but their source PDFs (uploaded 2026-05-04)
// are actually older reporting periods (verified by reading the PDF covers):
//   164004_2026Q1 -> actually Q1 2025 (fund's true latest; it stopped publishing after)
//   006013_2026Q1 -> actually Q3 2025 (fills the fund's missing 2025Q3 slot)
// Re-key each to its true period with a period-aligned asOf (mirrors the fund's own cadence).
const fs = require("fs");
const fixes = [
  { old: "164004_2026Q1", neu: "164004_2025Q1", year: 2025, quarter: 1, asOf: "2025-04-21" },
  { old: "006013_2026Q1", neu: "006013_2025Q3", year: 2025, quarter: 3, asOf: "2025-10-14" },
];
for (const f of fixes) {
  const oldPath = "data/quarters/" + f.old + ".json";
  const newPath = "data/quarters/" + f.neu + ".json";
  const q = JSON.parse(fs.readFileSync(oldPath, "utf8"));
  q.year = f.year;
  q.quarter = f.quarter;
  q.asOf = f.asOf;
  fs.writeFileSync(newPath, JSON.stringify(q, null, 2));
  if (newPath !== oldPath) fs.unlinkSync(oldPath);
  console.log("re-keyed " + f.old + " -> " + f.neu + " (year=" + f.year + " q=" + f.quarter + " asOf=" + f.asOf + ")");
}
