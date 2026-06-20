// Cover-date verification (Read tool, visual) revealed a re-upload artifact:
// three BMK funds had Q1-2024 reports sitting in their "2025 Q1" grid cell and
// Q1-2025 reports in their "2025 Q2" cell. 009006 had its Q1-2025 report in the
// "2025 Q2" cell (no Q1 record existed). All confirmed by the cover text
// ("First Quarter of 20XX / 31 March 20XX") and the ret==ytd Q1 signature.
//
// Re-key each to its TRUE period. asOf is set to the quarter-end the cover states
// (the only truthful "as of" — the stored URL date was a 2025 re-upload date).
// Order matters: free the 2025Q1 slot (-> 2024Q1) BEFORE moving 2025Q2 -> 2025Q1.
const fs = require("fs");

function rekey(oldKey, newKey, year, quarter, asOf) {
  const oldPath = "data/quarters/" + oldKey + ".json";
  const newPath = "data/quarters/" + newKey + ".json";
  if (!fs.existsSync(oldPath)) { console.log("SKIP (missing): " + oldKey); return; }
  if (newPath !== oldPath && fs.existsSync(newPath)) {
    console.log("ABORT (target exists): " + newKey); return;
  }
  const q = JSON.parse(fs.readFileSync(oldPath, "utf8"));
  q.year = year;
  q.quarter = quarter;
  q.asOf = asOf;
  fs.writeFileSync(newPath, JSON.stringify(q, null, 2));
  if (newPath !== oldPath) fs.unlinkSync(oldPath);
  console.log("re-keyed " + oldKey + " -> " + newKey + " (year=" + year + " q=" + quarter + " asOf=" + asOf + ")");
}

// Step 1: 2025Q1 records that are actually Q1 2024 -> 2024Q1 (frees the 2025Q1 slot)
for (const code of ["135001", "135002", "135003"]) {
  rekey(code + "_2025Q1", code + "_2024Q1", 2024, 1, "2024-03-31");
}
// Step 2: 2025Q2 records that are actually Q1 2025 -> 2025Q1
for (const code of ["135001", "135002", "135003", "009006"]) {
  rekey(code + "_2025Q2", code + "_2025Q1", 2025, 1, "2025-03-31");
}
