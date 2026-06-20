// Reconcile every quarter record to the TRUE cover period reported by the
// cover-verify-all workflow. Source of truth = {code}_{coverYear}Q{coverQuarter}.
//
// Usage:
//   node data/reconcile-covers.cjs <results.json>            # dry-run analysis
//   node data/reconcile-covers.cjs <results.json> --apply    # perform moves
//
// results.json is a JSON array of objects with at least:
//   { key, coverQuarter, coverYear, agrees, navPerUnit, asOfText, notes }
// (pass the workflow's `all` array, or a file containing it).
//
// Re-keying uses a TWO-PHASE move (everything that moves -> unique temp name,
// then temp -> final) so cascades like A:Q2->Q1 while B:newslot->Q2 never clash.
// TRUE duplicates (two distinct records both wanting the same final key) are NOT
// moved automatically — they are reported for manual resolution.
const fs = require("fs");

const QDIR = "data/quarters/";
const argFile = process.argv[2];
const APPLY = process.argv.includes("--apply");
if (!argFile) { console.error("need results.json path"); process.exit(1); }

let raw = JSON.parse(fs.readFileSync(argFile, "utf8"));
// accept either a bare array, or {all:[...]}, or {result:[...]}
const rows = Array.isArray(raw) ? raw : (raw.all || raw.result || raw.results || []);
console.log("rows:", rows.length);

const codeOf = (key) => key.split("_")[0];
const suffixOf = (key) => key.split("_")[1]; // e.g. 2024Q2
const desiredSuffix = (r) => `${r.coverYear}Q${r.coverQuarter}`;
const desiredKey = (r) => `${codeOf(r.key)}_${desiredSuffix(r)}`;

// 1) partition
const unreadable = [];   // coverQuarter/coverYear null -> leave alone, flag
const stay = [];         // already correct
const moves = [];        // {from, to}
for (const r of rows) {
  if (r.coverQuarter == null || r.coverYear == null) { unreadable.push(r); continue; }
  const to = desiredKey(r);
  if (to === r.key) { stay.push(r); continue; }
  moves.push({ from: r.key, to, r });
}

// 2) compute the set of keys that exist now and that will be vacated/occupied
const existsNow = new Set(rows.map((r) => r.key));
const vacated = new Set(moves.map((m) => m.from));
// a "static occupant" of a target = a record whose key == target and is NOT moving away
const movingFrom = new Set(moves.map((m) => m.from));

// 3) detect collisions
const targetCount = {};
for (const m of moves) targetCount[m.to] = (targetCount[m.to] || 0) + 1;

const dupTargets = {};       // target -> [froms]   (two moves want same final key)
const blockedByStatic = [];  // move whose target is occupied by a non-moving record
for (const m of moves) {
  if (targetCount[m.to] > 1) {
    (dupTargets[m.to] = dupTargets[m.to] || []).push(m.from);
  }
  if (existsNow.has(m.to) && !movingFrom.has(m.to)) {
    blockedByStatic.push(m);
  }
}

// safe moves = not part of a duplicate target and not blocked by a static occupant
const safe = moves.filter((m) => targetCount[m.to] === 1 && !(existsNow.has(m.to) && !movingFrom.has(m.to)));
const unsafe = moves.filter((m) => !safe.includes(m));

// 4) report
console.log(`\n=== SUMMARY ===`);
console.log(`already correct : ${stay.length}`);
console.log(`unreadable      : ${unreadable.length}`);
console.log(`moves (total)   : ${moves.length}`);
console.log(`  safe moves    : ${safe.length}`);
console.log(`  UNSAFE moves  : ${unsafe.length}`);

if (unreadable.length) {
  console.log(`\n--- UNREADABLE (left as-is) ---`);
  for (const r of unreadable) console.log(`  ${r.key}  ${r.asOfText || ""}  ${(r.notes || "").slice(0, 70)}`);
}
if (Object.keys(dupTargets).length) {
  console.log(`\n--- DUPLICATE TARGETS (two+ records want same final key) ---`);
  for (const t of Object.keys(dupTargets)) console.log(`  ${t}  <=  ${dupTargets[t].join(", ")}`);
}
if (blockedByStatic.length) {
  console.log(`\n--- BLOCKED BY STATIC OCCUPANT (target occupied by a record staying put) ---`);
  for (const m of blockedByStatic) console.log(`  ${m.from} -> ${m.to}  (${m.to} not moving)`);
}
console.log(`\n--- SAFE MOVES (${safe.length}) ---`);
for (const m of safe) console.log(`  ${m.from} -> ${m.to}`);

if (!APPLY) { console.log(`\n(dry-run; pass --apply to execute the SAFE moves only)`); process.exit(0); }

// 5) apply SAFE moves only, two-phase
const asOfFor = (y, q) => `${y}-${["03-31","06-30","09-30","12-31"][q - 1]}`;
let i = 0;
const temps = [];
for (const m of safe) {
  const src = QDIR + m.from + ".json";
  const tmp = QDIR + `__tmp_${i++}.json`;
  if (!fs.existsSync(src)) { console.log("SKIP missing src:", m.from); continue; }
  fs.renameSync(src, tmp);
  temps.push({ tmp, m });
}
for (const { tmp, m } of temps) {
  const dst = QDIR + m.to + ".json";
  if (fs.existsSync(dst)) { console.log("ABORT final exists, leaving temp:", dst); continue; }
  const q = JSON.parse(fs.readFileSync(tmp, "utf8"));
  q.year = m.r.coverYear;
  q.quarter = m.r.coverQuarter;
  q.asOf = asOfFor(m.r.coverYear, m.r.coverQuarter);
  fs.writeFileSync(dst, JSON.stringify(q, null, 2));
  fs.unlinkSync(tmp);
  console.log(`moved ${m.from} -> ${m.to}`);
}
console.log(`\napplied ${temps.length} safe moves. UNSAFE (${unsafe.length}) left for manual review.`);
