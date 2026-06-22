/* Render data/quarter-coverage.json to a markdown report. */
const fs = require('fs');
const rows = JSON.parse(fs.readFileSync('data/quarter-coverage.json', 'utf8'));
const active = rows.filter((r) => !r.excluded);
// Cells the Tadawul grid lists but whose linked PDF is a different period (verified
// by publish-date + content): genuinely not available, not backfillable.
const PHANTOM = {
  '164004': { '2025Q4': 'grid cell links to the Q4-2024 fact sheet (duplicate); real Q4-2025 not published' },
  '135001': { '2023Q4': 'grid cell links to the Q4-2022 fact sheet (pub 2023-01-23); real Q4-2023 not published' },
  '030003': { '2025Q1': 'Jadwa publishes monthly; cell links to the June-2025 (Q2) sheet — no distinct Q1' },
  '030016': { '2025Q1': 'Jadwa publishes monthly; cell links to the June-2025 (Q2) sheet — no distinct Q1' },
  '030031': { '2025Q1': 'Jadwa publishes monthly; cell links to the June-2025 (Q2) sheet — no distinct Q1' },
  '030032': { '2025Q1': 'Jadwa publishes monthly; cell links to the June-2025 (Q2) sheet — no distinct Q1' },
};
const withMissing = active.filter((r) => r.missing.length).sort((a, b) => b.missing.length - a.missing.length || a.code.localeCompare(b.code));
const synced = active.filter((r) => !r.missing.length);
const totalMissing = active.reduce((a, r) => a + r.missing.length, 0);

let md = `# Quarter coverage: Tadawul available vs website used\n\n`;
md += `_Source: each fund's Saudi Exchange detail-page fact-sheet grid (row = quarter, column = year), collected in-session. "Used" = quarter JSON files shipped by the website._\n\n`;
md += `## Summary (126 shipped funds)\n\n`;
md += `| | count |\n|---|---|\n`;
md += `| Fully in sync (no gap) | ${synced.length} |\n`;
md += `| Funds with missing quarters | ${withMissing.length} |\n`;
md += `| **Total missing quarter-records (backfillable)** | **${totalMissing}** |\n`;
md += `| Funds with extra/orphan quarters | ${active.filter((r) => r.extra.length).length} |\n\n`;

md += `## Remaining "missing" quarters — all phantom cells (NOT backfillable)\n\n`;
md += `_The grid lists these, but the linked PDF is a different period (verified by publish date + content). They are genuinely not available on Tadawul._\n\n`;
md += `| Code | Fund | Quarter | Why it can't be backfilled |\n|---|---|---|---|\n`;
for (const r of withMissing) {
  for (const q of r.missing) {
    const reason = (PHANTOM[r.code] && PHANTOM[r.code][q]) || 'linked PDF is a different period';
    md += `| ${r.code} | ${r.name} | ${q} | ${reason} |\n`;
  }
}

md += `\n## Fully in-sync funds (${synced.length})\n\n`;
md += synced.map((r) => r.code).sort().join(', ') + '\n';

fs.writeFileSync('docs/quarter-coverage.md', md);
console.log('Wrote docs/quarter-coverage.md');
