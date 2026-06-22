/**
 * Stage E (assemble + validate): merge identity records with the per-quarter
 * extracted fact-sheet data into the shipped dataset, validating against zod.
 *
 * Per-quarter files live at data/quarters/{listingCode}_{YYYY}Q{n}.json (flat
 * QuarterRecord + listingCode/internalId/inceptionDate). They are grouped per
 * fund into a newest-first time series; the latest quarter is also projected
 * onto the fund's top-level snapshot fields (performance/holdings/allocations).
 *
 * Run:  npm run pipeline:build-index
 */
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { FundsFileZ } from './lib/schema';

const root = process.cwd();
const identityPath = resolve(root, 'data/funds.identity.json');
const quartersDir = resolve(root, 'data/quarters');
const shippedPath = resolve(root, 'public/data/funds.json');
const EXTRACTED_AT = '2026-06-18T00:00:00.000Z';

// Canonical holding identities (built by the canonicalize-holdings pass): maps
// every name variant to one official Saudi-stock {cEn, cAr} so the same company
// collapses to a single identity across quarters/funds (e.g. the holdings-over-time matrix).
const canonPath = resolve(root, 'data/holdings-canonical.json');
const HOLDING_CANON: Record<string, { cEn: string; cAr: string | null }> = existsSync(canonPath)
  ? JSON.parse(readFileSync(canonPath, 'utf8'))
  : {};
const hnorm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
function canonicalizeHoldings(holdings: unknown): unknown {
  if (!Array.isArray(holdings)) return holdings;
  return holdings.map((h: { nameEn?: string; nameAr?: string | null; weightPct?: number | null }) => {
    const c =
      HOLDING_CANON[hnorm(h.nameEn ?? '')] ?? (h.nameAr ? HOLDING_CANON['ar:' + hnorm(h.nameAr)] : undefined);
    if (c) return { ...h, nameEn: c.cEn, nameAr: c.cAr ?? h.nameAr ?? null };
    // No canonical match: keep a non-null English name (the schema requires one).
    // Fall back to the Arabic name when the fact sheet printed no English label.
    if (!h.nameEn && h.nameAr) return { ...h, nameEn: h.nameAr };
    return h;
  });
}

interface RawQuarter {
  listingCode: string;
  internalId?: string | null;
  inceptionDate?: string | null;
  quarter: number;
  year: number;
  asOf: string | null;
  returnPct: number | null;
  ytdPct: number | null;
  oneYearPct: number | null;
  threeYearPct: number | null;
  sinceInceptionPct: number | null;
  navPerUnit: number | null;
  holdings: unknown;
  allocations: unknown;
  fundSize: unknown;
  factSheetUrlAr?: string;
  factSheetUrlEn?: string;
}

function loadQuarters(): Map<string, RawQuarter[]> {
  const byCode = new Map<string, RawQuarter[]>();
  if (!existsSync(quartersDir)) return byCode;
  const seen = new Set<string>(); // guard against duplicate code+year+quarter records
  for (const f of readdirSync(quartersDir).filter((f) => f.endsWith('.json'))) {
    const q = JSON.parse(readFileSync(resolve(quartersDir, f), 'utf8')) as RawQuarter;
    q.holdings = canonicalizeHoldings(q.holdings);
    const code = q.listingCode || f.split('_')[0];
    const dk = `${code}_${q.year}Q${q.quarter}`;
    if (seen.has(dk)) {
      console.warn(`  ! duplicate quarter skipped: ${dk} (${f})`);
      continue;
    }
    seen.add(dk);
    if (!byCode.has(code)) byCode.set(code, []);
    byCode.get(code)!.push(q);
  }
  // newest first
  for (const arr of byCode.values()) arr.sort((a, b) => b.year - a.year || b.quarter - a.quarter);
  return byCode;
}

function toQuarterRecord(q: RawQuarter) {
  return {
    quarter: q.quarter,
    year: q.year,
    asOf: q.asOf ?? '',
    returnPct: q.returnPct ?? null,
    ytdPct: q.ytdPct ?? null,
    oneYearPct: q.oneYearPct ?? null,
    threeYearPct: q.threeYearPct ?? null,
    sinceInceptionPct: q.sinceInceptionPct ?? null,
    navPerUnit: q.navPerUnit ?? null,
    holdings: q.holdings ?? null,
    allocations: q.allocations ?? null,
    fundSize: q.fundSize ?? null,
    ...(q.factSheetUrlAr ? { factSheetUrlAr: q.factSheetUrlAr } : {}),
    ...(q.factSheetUrlEn ? { factSheetUrlEn: q.factSheetUrlEn } : {}),
  };
}

function loadExcluded(): Set<string> {
  const p = resolve(root, 'data/excluded.json');
  if (!existsSync(p)) return new Set();
  const codes = (JSON.parse(readFileSync(p, 'utf8')).codes ?? []) as string[];
  return new Set(codes);
}

function assemble(): unknown {
  const excluded = loadExcluded();
  const identity = (JSON.parse(readFileSync(identityPath, 'utf8')) as Record<string, unknown>[]).filter(
    (f) => !excluded.has(f.listingCode as string)
  );
  if (excluded.size) console.log(`Excluding ${excluded.size} non-stock funds: ${[...excluded].join(', ')}`);
  const quarters = loadQuarters();

  const funds = identity.map((f) => {
    const code = f.listingCode as string;
    const qs = quarters.get(code);
    if (!qs || qs.length === 0) {
      return { ...f, performance: null, holdings: null, allocations: null, fundSize: null, source: null, quarters: null };
    }
    const series = qs.map(toQuarterRecord);
    const latest = series[0];
    const latestRaw = qs[0];
    return {
      ...f,
      internalId: qs.find((q) => q.internalId)?.internalId ?? f.internalId ?? null,
      inceptionDate: qs.find((q) => q.inceptionDate)?.inceptionDate ?? (f.inceptionDate ?? null),
      performance: {
        latestQuarterReturnPct: latest.returnPct,
        ytdPct: latest.ytdPct,
        oneYearPct: latest.oneYearPct,
        threeYearPct: latest.threeYearPct,
        sinceInceptionPct: latest.sinceInceptionPct,
        asOfQuarter: latest.quarter,
        asOfYear: latest.year,
      },
      holdings: latest.holdings,
      allocations: latest.allocations,
      fundSize: latest.fundSize,
      source: {
        ...(latestRaw.factSheetUrlAr ? { factSheetUrlAr: latestRaw.factSheetUrlAr } : {}),
        ...(latestRaw.factSheetUrlEn ? { factSheetUrlEn: latestRaw.factSheetUrlEn } : {}),
        asOf: latest.asOf,
        extractedBy: 'claude-read' as const,
        extractedAt: EXTRACTED_AT,
      },
      quarters: series,
    };
  });

  return {
    meta: {
      schemaVersion: 2,
      generatedAt: new Date().toISOString(),
      quarter: 'Q1 2026',
      source:
        'https://www.saudiexchange.sa/wps/portal/saudiexchange/ourmarkets/funds-market-watch/mutual-funds',
      fundCount: funds.length,
      scope: { assetClass: 'EQ', exposure: 'LOCAL' },
    },
    funds,
  };
}

if (!existsSync(identityPath)) {
  console.error(`Missing ${identityPath}. Run 01-normalize-listing first.`);
  process.exit(1);
}

const raw = assemble();
const parsed = FundsFileZ.safeParse(raw);
if (!parsed.success) {
  console.error('Schema validation FAILED:');
  console.error(parsed.error.issues.slice(0, 20));
  process.exit(1);
}

const withQ = parsed.data.funds.filter((f) => f.quarters && f.quarters.length > 0);
const withHist = parsed.data.funds.filter((f) => f.quarters && f.quarters.length > 1);
console.log(`Funds: ${parsed.data.funds.length}`);
console.log(`  with extracted data: ${withQ.length}`);
console.log(`  with multi-quarter history: ${withHist.length}`);
for (const f of withQ) {
  const sum = (f.holdings ?? []).reduce((a, h) => a + (h.weightPct ?? 0), 0);
  if (f.holdings && (sum < 30 || sum > 105))
    console.warn(`  ! ${f.listingCode} ${f.nameEn}: top-10 weight sum ${sum.toFixed(1)}%`);
}

mkdirSync(dirname(shippedPath), { recursive: true });
writeFileSync(shippedPath, JSON.stringify(parsed.data, null, 2), 'utf8');
console.log(`Wrote ${shippedPath}`);
