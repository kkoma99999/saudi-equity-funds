/**
 * Stage A (normalize): merge the Arabic listing (data/listing.raw.json) with the
 * English listing (data/listing.en.json), joined by listingCode, into typed Fund
 * identity records (data/funds.identity.json).
 *
 * Both raw files are produced by running SCRAPE_LISTING via Chrome MCP (once per
 * locale). Asset class + exposure are fixed by the pre-applied scope filter.
 *
 * Run:  npx tsx scripts/pipeline/01-normalize-listing.ts
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { Currency, FundObjective } from '../../src/types/fund';
import {
  ASSET_CLASS_AR,
  CURRENCY_AR,
  EXPOSURE_AR,
  OBJECTIVE_AR,
  listingCodeFromHref,
  managerEnFromAr,
  parseNumber,
  shariahFromAr,
} from './lib/normalize';

interface RawArRow {
  listingCode?: string | null;
  nameAr: string;
  managerAr: string;
  currencyAr: string;
  shariahAr: string;
  objectiveAr: string;
  navPerUnit: string;
  ytdChangePct: string;
  valuationDate: string;
  nav: string;
  href: string | null;
}
interface RawEnRow {
  listingCode?: string | null;
  nameEn: string;
  managerEn: string;
  currencyEn: string;
  shariahEn: string;
  objectiveEn: string;
}

const CURRENCY_EN: Record<string, Currency> = {
  SAR: 'SAR',
  USD: 'USD',
  EUR: 'EUR',
  GBP: 'GBP',
  JPY: 'JPY',
};
const OBJECTIVE_EN: Record<string, FundObjective> = {
  Growth: 'GROWTH',
  Income: 'INCOME',
  'Capital Preservation': 'PRESERVATION',
  'Income & Growth': 'INCOME_GROWTH',
};

const root = process.cwd();
const arPath = resolve(root, 'data/listing.raw.json');
const enPath = resolve(root, 'data/listing.en.json');
const outPath = resolve(root, 'data/funds.identity.json');

if (!existsSync(arPath)) {
  console.error(`Missing ${arPath}. Run SCRAPE_LISTING (Arabic) via Chrome MCP first.`);
  process.exit(1);
}

function rowsOf<T>(path: string): T[] {
  const parsed = JSON.parse(readFileSync(path, 'utf8'));
  return Array.isArray(parsed) ? parsed : (parsed.rows as T[]);
}

const arRows = rowsOf<RawArRow>(arPath);
const enMap = new Map<string, RawEnRow>();
if (existsSync(enPath)) {
  for (const r of rowsOf<RawEnRow>(enPath)) if (r.listingCode) enMap.set(r.listingCode, r);
}

const funds = arRows.map((r) => {
  const listingCode = r.listingCode ?? (r.href ? listingCodeFromHref(r.href) : null) ?? '';
  const en = enMap.get(listingCode);
  const currency = (en && CURRENCY_EN[en.currencyEn.trim()]) ?? CURRENCY_AR[r.currencyAr.trim()] ?? 'SAR';
  const objective =
    (en && OBJECTIVE_EN[en.objectiveEn.trim()]) ?? OBJECTIVE_AR[r.objectiveAr.trim()] ?? 'GROWTH';
  return {
    listingCode,
    internalId: null,
    nameEn: en?.nameEn.trim() || r.nameAr.trim(),
    nameAr: r.nameAr.trim(),
    managerEn: en?.managerEn.trim() || managerEnFromAr(r.managerAr),
    managerAr: r.managerAr.trim(),
    currency,
    shariahCompliant: shariahFromAr(r.shariahAr),
    assetClass: ASSET_CLASS_AR['أسهم'],
    objective,
    exposure: EXPOSURE_AR['محلي'],
    riskLevel: null,
    inceptionDate: null,
    navPerUnit: parseNumber(r.navPerUnit),
    ytdChangePct: parseNumber(r.ytdChangePct),
    nav: parseNumber(r.nav),
    valuationDate: r.valuationDate?.trim() || null,
    performance: null,
    holdings: null,
    allocations: null,
    fundSize: null,
    source: null,
  };
});

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(funds, null, 2), 'utf8');
const missing = funds.filter((f) => !f.listingCode).length;
console.log(`Wrote ${funds.length} identity records -> ${outPath}${missing ? ` (WARNING: ${missing} without listingCode)` : ''}`);
console.log(`English names merged for ${funds.filter((f) => enMap.has(f.listingCode)).length}/${funds.length} funds.`);
