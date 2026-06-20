export const meta = {
  name: 'verify-fund-quarters',
  description: 'Adversarially re-verify each extracted fund quarter-record against its source PDF and correct in place',
  phases: [{ title: 'Verify', detail: 're-read each PDF, diff vs stored JSON, self-correct' }],
};

const items = [{"id":"012047_2025Q4","code":"012047","year":2025,"quarter":4,"pdf":"data/pdfs/012047_2025Q4_ar.pdf","json":"data/quarters/012047_2025Q4.json"},{"id":"012047_2025Q2","code":"012047","year":2025,"quarter":2,"pdf":"data/pdfs/012047_2025Q2_ar.pdf","json":"data/quarters/012047_2025Q2.json"},{"id":"012047_2024Q3","code":"012047","year":2024,"quarter":3,"pdf":"data/pdfs/012047_2024Q3_ar.pdf","json":"data/quarters/012047_2024Q3.json"},{"id":"012047_2024Q2","code":"012047","year":2024,"quarter":2,"pdf":"data/pdfs/012047_2024Q2_ar.pdf","json":"data/quarters/012047_2024Q2.json"},{"id":"012047_2024Q4","code":"012047","year":2024,"quarter":4,"pdf":"data/pdfs/012047_2024Q4_ar.pdf","json":"data/quarters/012047_2024Q4.json"},{"id":"012047_2025Q3","code":"012047","year":2025,"quarter":3,"pdf":"data/pdfs/012047_2025Q3_ar.pdf","json":"data/quarters/012047_2025Q3.json"},{"id":"012047_2026Q1","code":"012047","year":2026,"quarter":1,"pdf":"data/pdfs/012047_ar.pdf","json":"data/quarters/012047_2026Q1.json"},{"id":"012060_2023Q4","code":"012060","year":2023,"quarter":4,"pdf":"data/pdfs/012060_2023Q4_ar.pdf","json":"data/quarters/012060_2023Q4.json"},{"id":"012060_2024Q3","code":"012060","year":2024,"quarter":3,"pdf":"data/pdfs/012060_2024Q3_ar.pdf","json":"data/quarters/012060_2024Q3.json"},{"id":"012060_2024Q4","code":"012060","year":2024,"quarter":4,"pdf":"data/pdfs/012060_2024Q4_ar.pdf","json":"data/quarters/012060_2024Q4.json"},{"id":"012060_2025Q1","code":"012060","year":2025,"quarter":1,"pdf":"data/pdfs/012060_2025Q1_ar.pdf","json":"data/quarters/012060_2025Q1.json"},{"id":"012060_2024Q2","code":"012060","year":2024,"quarter":2,"pdf":"data/pdfs/012060_2024Q2_ar.pdf","json":"data/quarters/012060_2024Q2.json"},{"id":"012060_2025Q2","code":"012060","year":2025,"quarter":2,"pdf":"data/pdfs/012060_2025Q2_ar.pdf","json":"data/quarters/012060_2025Q2.json"},{"id":"012060_2025Q4","code":"012060","year":2025,"quarter":4,"pdf":"data/pdfs/012060_2025Q4_ar.pdf","json":"data/quarters/012060_2025Q4.json"},{"id":"012060_2025Q3","code":"012060","year":2025,"quarter":3,"pdf":"data/pdfs/012060_2025Q3_ar.pdf","json":"data/quarters/012060_2025Q3.json"},{"id":"012060_2026Q1","code":"012060","year":2026,"quarter":1,"pdf":"data/pdfs/012060_ar.pdf","json":"data/quarters/012060_2026Q1.json"},{"id":"012065_2025Q1","code":"012065","year":2025,"quarter":1,"pdf":"data/pdfs/012065_2025Q1_ar.pdf","json":"data/quarters/012065_2025Q1.json"},{"id":"012065_2025Q2","code":"012065","year":2025,"quarter":2,"pdf":"data/pdfs/012065_2025Q2_ar.pdf","json":"data/quarters/012065_2025Q2.json"},{"id":"012065_2024Q3","code":"012065","year":2024,"quarter":3,"pdf":"data/pdfs/012065_2024Q3_ar.pdf","json":"data/quarters/012065_2024Q3.json"},{"id":"012065_2025Q4","code":"012065","year":2025,"quarter":4,"pdf":"data/pdfs/012065_2025Q4_ar.pdf","json":"data/quarters/012065_2025Q4.json"},{"id":"012065_2026Q1","code":"012065","year":2026,"quarter":1,"pdf":"data/pdfs/012065_ar.pdf","json":"data/quarters/012065_2026Q1.json"},{"id":"012065_2025Q3","code":"012065","year":2025,"quarter":3,"pdf":"data/pdfs/012065_2025Q3_ar.pdf","json":"data/quarters/012065_2025Q3.json"},{"id":"014001_2026Q1","code":"014001","year":2026,"quarter":1,"pdf":"data/pdfs/014001_ar.pdf","json":"data/quarters/014001_2026Q1.json"},{"id":"030003_2024Q4","code":"030003","year":2024,"quarter":4,"pdf":"data/pdfs/030003_2024Q4_ar.pdf","json":"data/quarters/030003_2024Q4.json"},{"id":"030003_2025Q2","code":"030003","year":2025,"quarter":2,"pdf":"data/pdfs/030003_2025Q2_ar.pdf","json":"data/quarters/030003_2025Q2.json"},{"id":"030003_2026Q1","code":"030003","year":2026,"quarter":1,"pdf":"data/pdfs/030003_ar.pdf","json":"data/quarters/030003_2026Q1.json"},{"id":"030003_2025Q3","code":"030003","year":2025,"quarter":3,"pdf":"data/pdfs/030003_2025Q3_ar.pdf","json":"data/quarters/030003_2025Q3.json"},{"id":"030003_2025Q4","code":"030003","year":2025,"quarter":4,"pdf":"data/pdfs/030003_2025Q4_ar.pdf","json":"data/quarters/030003_2025Q4.json"},{"id":"030016_2025Q4","code":"030016","year":2025,"quarter":4,"pdf":"data/pdfs/030016_2025Q4_ar.pdf","json":"data/quarters/030016_2025Q4.json"},{"id":"030016_2024Q4","code":"030016","year":2024,"quarter":4,"pdf":"data/pdfs/030016_2024Q4_ar.pdf","json":"data/quarters/030016_2024Q4.json"},{"id":"030016_2025Q3","code":"030016","year":2025,"quarter":3,"pdf":"data/pdfs/030016_2025Q3_ar.pdf","json":"data/quarters/030016_2025Q3.json"},{"id":"030016_2026Q1","code":"030016","year":2026,"quarter":1,"pdf":"data/pdfs/030016_ar.pdf","json":"data/quarters/030016_2026Q1.json"},{"id":"030031_2026Q1","code":"030031","year":2026,"quarter":1,"pdf":"data/pdfs/030031_ar.pdf","json":"data/quarters/030031_2026Q1.json"},{"id":"030031_2025Q2","code":"030031","year":2025,"quarter":2,"pdf":"data/pdfs/030031_2025Q2_ar.pdf","json":"data/quarters/030031_2025Q2.json"},{"id":"030031_2025Q4","code":"030031","year":2025,"quarter":4,"pdf":"data/pdfs/030031_2025Q4_ar.pdf","json":"data/quarters/030031_2025Q4.json"},{"id":"030031_2024Q4","code":"030031","year":2024,"quarter":4,"pdf":"data/pdfs/030031_2024Q4_ar.pdf","json":"data/quarters/030031_2024Q4.json"},{"id":"030031_2025Q3","code":"030031","year":2025,"quarter":3,"pdf":"data/pdfs/030031_2025Q3_ar.pdf","json":"data/quarters/030031_2025Q3.json"},{"id":"041003_2026Q1","code":"041003","year":2026,"quarter":1,"pdf":"data/pdfs/041003_ar.pdf","json":"data/quarters/041003_2026Q1.json"},{"id":"133005_2023Q1","code":"133005","year":2023,"quarter":1,"pdf":"data/pdfs/133005_2023Q1_ar.pdf","json":"data/quarters/133005_2023Q1.json"},{"id":"133005_2023Q2","code":"133005","year":2023,"quarter":2,"pdf":"data/pdfs/133005_2023Q2_ar.pdf","json":"data/quarters/133005_2023Q2.json"},{"id":"133005_2022Q2","code":"133005","year":2022,"quarter":2,"pdf":"data/pdfs/133005_2022Q2_ar.pdf","json":"data/quarters/133005_2022Q2.json"},{"id":"133005_2022Q3","code":"133005","year":2022,"quarter":3,"pdf":"data/pdfs/133005_2022Q3_ar.pdf","json":"data/quarters/133005_2022Q3.json"},{"id":"133005_2022Q4","code":"133005","year":2022,"quarter":4,"pdf":"data/pdfs/133005_2022Q4_ar.pdf","json":"data/quarters/133005_2022Q4.json"},{"id":"133005_2024Q2","code":"133005","year":2024,"quarter":2,"pdf":"data/pdfs/133005_2024Q2_ar.pdf","json":"data/quarters/133005_2024Q2.json"},{"id":"133005_2024Q3","code":"133005","year":2024,"quarter":3,"pdf":"data/pdfs/133005_2024Q3_ar.pdf","json":"data/quarters/133005_2024Q3.json"},{"id":"133005_2023Q4","code":"133005","year":2023,"quarter":4,"pdf":"data/pdfs/133005_2023Q4_ar.pdf","json":"data/quarters/133005_2023Q4.json"},{"id":"133005_2024Q4","code":"133005","year":2024,"quarter":4,"pdf":"data/pdfs/133005_2024Q4_ar.pdf","json":"data/quarters/133005_2024Q4.json"},{"id":"133005_2024Q1","code":"133005","year":2024,"quarter":1,"pdf":"data/pdfs/133005_2024Q1_ar.pdf","json":"data/quarters/133005_2024Q1.json"},{"id":"133005_2023Q3","code":"133005","year":2023,"quarter":3,"pdf":"data/pdfs/133005_2023Q3_ar.pdf","json":"data/quarters/133005_2023Q3.json"},{"id":"133005_2025Q2","code":"133005","year":2025,"quarter":2,"pdf":"data/pdfs/133005_2025Q2_ar.pdf","json":"data/quarters/133005_2025Q2.json"},{"id":"133005_2025Q4","code":"133005","year":2025,"quarter":4,"pdf":"data/pdfs/133005_2025Q4_ar.pdf","json":"data/quarters/133005_2025Q4.json"},{"id":"133005_2025Q1","code":"133005","year":2025,"quarter":1,"pdf":"data/pdfs/133005_2025Q1_ar.pdf","json":"data/quarters/133005_2025Q1.json"},{"id":"133005_2026Q1","code":"133005","year":2026,"quarter":1,"pdf":"data/pdfs/133005_ar.pdf","json":"data/quarters/133005_2026Q1.json"},{"id":"133005_2025Q3","code":"133005","year":2025,"quarter":3,"pdf":"data/pdfs/133005_2025Q3_ar.pdf","json":"data/quarters/133005_2025Q3.json"},{"id":"159001_2026Q1","code":"159001","year":2026,"quarter":1,"pdf":"data/pdfs/159001_ar.pdf","json":"data/quarters/159001_2026Q1.json"},{"id":"159003_2026Q1","code":"159003","year":2026,"quarter":1,"pdf":"data/pdfs/159003_ar.pdf","json":"data/quarters/159003_2026Q1.json"}];

const VERDICT = {
  type: 'object',
  additionalProperties: false,
  required: ['id', 'verdict', 'changedFields', 'notes'],
  properties: {
    id: { type: 'string' },
    verdict: { type: 'string', enum: ['ok', 'corrected', 'unreadable'] },
    changedFields: { type: 'array', items: { type: 'string' } },
    notes: { type: 'string' },
  },
};

function prompt(it) {
  return [
    'You are a STRICT financial-data auditor. Re-extract the ground truth from a Saudi fund fact-sheet PDF and verify (and if needed correct) a stored JSON record.',
    '',
    'PDF (source of truth): ' + it.pdf,
    'Stored JSON to audit:   ' + it.json,
    'Fund ' + it.code + ', ' + it.year + ' Q' + it.quarter + '.',
    '',
    'PROCEDURE (in this order to avoid anchoring):',
    '1. Read the PDF FIRST (Arabic Saudi fund fact sheet; holdings-chart labels and many figures are in English; the text layer is often CID-garbled, so render pages to images and read visually). Independently determine the TRUE values for THIS quarter:',
    '   - top-10 holdings: company name + weight % (from the largest-10 / "اكبر عشرة استثمارات" chart).',
    '   - returns from the fund row ("اداء الصندوق"): RTL columns are quarter(3-month) | YTD | 1yr | 3yr | 5yr  ->  returnPct, ytdPct, oneYearPct, threeYearPct (ignore 5yr).',
    '   - sinceInceptionPct: the since-inception ("منذ بداية الصندوق") return if printed, else ((end-of-quarter unit price - launch price)/launch price*100) if both present, else null.',
    '   - navPerUnit = end-of-quarter unit price; fundSize.aum = net assets (اجمالي صافي الاصول).',
    '2. THEN read the stored JSON.',
    '3. Compare. Correct iff: holdings companies+weights match (weights within +/-0.2), each return within +/-0.1, navPerUnit matches, aum matches.',
    '4. If ANYTHING is wrong, REWRITE ' + it.json + ' with corrected values, preserving the EXACT schema and keeping these keys unchanged: listingCode, internalId, quarter, year, asOf, factSheetUrlAr. Schema keys: listingCode, internalId, inceptionDate(ISO|null), quarter, year, asOf, returnPct, ytdPct, oneYearPct, threeYearPct, sinceInceptionPct, navPerUnit, holdings:[{nameEn,nameAr?,weightPct}], allocations:{byAsset:[{labelEn,labelAr,pct}],bySector:[...],byGeography:[...]}, fundSize:{aum,currency:"SAR"} OR null, factSheetUrlAr. Numbers must be numbers (percent points); any value the PDF does not contain MUST be null (never invent). A monthly statement with no top-10 chart -> holdings=[] is correct. Leave allocations as-is unless clearly wrong.',
    '',
    'DISCIPLINE: change a value ONLY when you are confident the PDF shows something different; rounding-level differences are NOT errors. Do not churn correct data. If you cannot read the PDF, verdict "unreadable" and change nothing.',
    '',
    'Return verdict: id="' + it.id + '", verdict ("ok" if no change, "corrected" if you rewrote the file, "unreadable"), changedFields (list of corrected field names), notes (one sentence: what was wrong or "matches source").',
  ].join('\n');
}

phase('Verify');
const results = await pipeline(items, (it) =>
  agent(prompt(it), { agentType: 'general-purpose', schema: VERDICT, label: 'verify:' + it.id, phase: 'Verify' })
);

const clean = results.filter(Boolean);
const corrected = clean.filter((r) => r.verdict === 'corrected');
const unreadable = clean.filter((r) => r.verdict === 'unreadable');
return {
  total: items.length,
  audited: clean.length,
  ok: clean.filter((r) => r.verdict === 'ok').length,
  corrected: corrected.length,
  unreadable: unreadable.length,
  correctedDetail: corrected.map((r) => ({ id: r.id, changed: r.changedFields, notes: r.notes })),
  unreadableDetail: unreadable.map((r) => ({ id: r.id, notes: r.notes })),
};
