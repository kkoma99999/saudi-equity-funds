/**
 * Shared data contract for the Saudi local-equity funds app.
 *
 * This file is the single source of truth for the JSON shape produced by the
 * data pipeline (scripts/pipeline/*) and consumed by the SPA. The pipeline's
 * zod schema (scripts/pipeline/lib/schema.ts) mirrors these types.
 *
 * Enum-like fields are stored as stable CODES (not display text). Display text
 * is resolved per-language in the UI via i18n, so the data is language-neutral
 * except for free-text proper nouns (fund names, holding names) which carry
 * both `...En` and `...Ar` variants.
 */

export type AssetClass =
  | 'EQ' // Equity
  | 'BOND' // Bond/Sukuk
  | 'MM' // Money Market
  | 'COMM' // Commodity
  | 'RE' // Real Estate
  | 'MULTI' // Multi Asset
  | 'FOF' // Funds of Funds
  | 'BAL' // Balanced
  | 'OTHER';

export type FundObjective =
  | 'GROWTH' // Capital Growth / تنمية رأس المال
  | 'INCOME' // الدخل
  | 'PRESERVATION' // Capital Preservation
  | 'INCOME_GROWTH'; // Income & Growth / النمو والدخل

export type FundExposure =
  | 'LOCAL'
  | 'INTL'
  | 'GCC'
  | 'US'
  | 'EUROPE'
  | 'ARAB'
  | 'ASIA';

export type Currency = 'SAR' | 'USD' | 'EUR' | 'GBP' | 'JPY';

export type ShariahCompliant = 'yes' | 'no' | 'unspecified';

/** How a fund's extended (fact-sheet) data was produced. */
export type ExtractedBy = 'claude-read' | 'claude-api';

export interface Holding {
  nameEn: string;
  nameAr?: string | null;
  /** Portfolio weight in percent points (e.g. 8.4 = 8.4%). null = weight not disclosed in the source. */
  weightPct: number | null;
  /** true when weightPct was estimated from an unlabeled chart (read off the % axis), not a printed figure. */
  estimated?: boolean;
}

export interface AllocationSlice {
  labelEn: string;
  labelAr: string | null;
  /** Percent points; slices in a group should sum to ~100. */
  pct: number;
}

export interface Allocations {
  byAsset: AllocationSlice[];
  bySector: AllocationSlice[];
  byGeography: AllocationSlice[];
}

/** Multi-period returns (percent points). All optional except as-of. */
export interface Performance {
  latestQuarterReturnPct: number | null;
  ytdPct: number | null;
  oneYearPct: number | null;
  threeYearPct: number | null;
  sinceInceptionPct: number | null;
  /** e.g. 1..4 */
  asOfQuarter: number;
  asOfYear: number;
}

/** Provenance for the extracted fact-sheet data. At least one URL is present. */
export interface FundSource {
  factSheetUrlEn?: string;
  factSheetUrlAr?: string;
  /** ISO date the fact sheet was published / as-of. */
  asOf: string;
  extractedBy: ExtractedBy;
  extractedAt: string;
}

/** One quarter's extracted fact-sheet data (a point in the fund's time series). */
export interface QuarterRecord {
  quarter: number; // 1..4
  year: number;
  asOf: string; // ISO date the fact sheet was published
  /** That quarter's 3-month return (percent points). */
  returnPct: number | null;
  ytdPct: number | null;
  oneYearPct: number | null;
  threeYearPct: number | null;
  sinceInceptionPct: number | null;
  navPerUnit: number | null;
  holdings: Holding[] | null;
  allocations: Allocations | null;
  fundSize: { aum: number; currency: Currency } | null;
  factSheetUrlAr?: string;
  factSheetUrlEn?: string;
}

export interface Fund {
  // ---- Identity (always present, from the listing scrape) ----
  listingCode: string;
  /** Internal id used to build PDF document URLs; differs from listingCode. */
  internalId?: string;
  nameEn: string;
  nameAr: string;
  managerEn: string;
  managerAr: string;
  currency: Currency;
  shariahCompliant: ShariahCompliant;
  assetClass: AssetClass;
  objective: FundObjective;
  exposure: FundExposure;
  riskLevel?: number | null;
  inceptionDate?: string | null;

  // ---- Listing-level market data (always present) ----
  navPerUnit: number | null;
  /** Year-to-date price change in percent points. */
  ytdChangePct: number | null;
  /** Total fund net asset value (fund size). */
  nav: number | null;
  /** ISO valuation date for the listing figures. */
  valuationDate: string | null;

  // ---- Extended fact-sheet data (nullable: only present once extracted) ----
  // Top-level fields mirror the LATEST quarter (for the snapshot panels).
  performance: Performance | null;
  holdings: Holding[] | null;
  allocations: Allocations | null;
  fundSize: { aum: number; currency: Currency } | null;
  source: FundSource | null;
  /** Quarterly time series, newest first. null/length<=1 = no history yet. */
  quarters: QuarterRecord[] | null;
}

/** Lightweight row used by the listing index (subset of Fund). */
export type FundIndexRow = Fund;

export interface FundsFileMeta {
  schemaVersion: number;
  generatedAt: string;
  /** Quarter label the dataset is anchored to, e.g. "Q1 2026". */
  quarter: string;
  source: string;
  fundCount: number;
  /** Fixed scope of this dataset. */
  scope: { assetClass: AssetClass; exposure: FundExposure };
}

export interface FundsFile {
  meta: FundsFileMeta;
  funds: Fund[];
}
