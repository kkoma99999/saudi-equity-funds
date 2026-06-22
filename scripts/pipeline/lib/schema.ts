/**
 * Runtime (zod) mirror of src/types/fund.ts. Used to validate every dataset
 * the pipeline emits, and re-exportable as JSON Schema for a future automated
 * Claude-API extraction step (output_config.format).
 */
import { z } from 'zod';

export const AssetClassZ = z.enum(['EQ', 'BOND', 'MM', 'COMM', 'RE', 'MULTI', 'FOF', 'BAL', 'OTHER']);
export const ObjectiveZ = z.enum(['GROWTH', 'INCOME', 'PRESERVATION', 'INCOME_GROWTH']);
export const ExposureZ = z.enum(['LOCAL', 'INTL', 'GCC', 'US', 'EUROPE', 'ARAB', 'ASIA']);
export const CurrencyZ = z.enum(['SAR', 'USD', 'EUR', 'GBP', 'JPY']);
export const ShariahZ = z.enum(['yes', 'no', 'unspecified']);

export const HoldingZ = z.object({
  nameEn: z.string().min(1),
  nameAr: z.string().nullable().optional(),
  weightPct: z.number().nullable(),
  estimated: z.boolean().optional(),
});

export const AllocationSliceZ = z.object({
  labelEn: z.string(),
  labelAr: z.string().nullable(),
  pct: z.number(),
});

export const AllocationsZ = z.object({
  byAsset: z.array(AllocationSliceZ),
  bySector: z.array(AllocationSliceZ),
  byGeography: z.array(AllocationSliceZ),
});

export const PerformanceZ = z.object({
  latestQuarterReturnPct: z.number().nullable(),
  ytdPct: z.number().nullable(),
  oneYearPct: z.number().nullable(),
  threeYearPct: z.number().nullable(),
  sinceInceptionPct: z.number().nullable(),
  asOfQuarter: z.number().int().min(1).max(4),
  asOfYear: z.number().int(),
});

export const FundSourceZ = z.object({
  factSheetUrlEn: z.string().optional(),
  factSheetUrlAr: z.string().optional(),
  asOf: z.string(),
  extractedBy: z.enum(['claude-read', 'claude-api']),
  extractedAt: z.string(),
});

export const QuarterRecordZ = z.object({
  quarter: z.number().int().min(1).max(4),
  year: z.number().int(),
  asOf: z.string(),
  returnPct: z.number().nullable(),
  ytdPct: z.number().nullable(),
  oneYearPct: z.number().nullable(),
  threeYearPct: z.number().nullable(),
  sinceInceptionPct: z.number().nullable(),
  navPerUnit: z.number().nullable(),
  holdings: z.array(HoldingZ).nullable(),
  allocations: AllocationsZ.nullable(),
  fundSize: z.object({ aum: z.number(), currency: CurrencyZ }).nullable(),
  factSheetUrlAr: z.string().optional(),
  factSheetUrlEn: z.string().optional(),
});

export const FundZ = z.object({
  listingCode: z.string().min(1),
  internalId: z.string().nullable().optional(),
  nameEn: z.string().min(1),
  nameAr: z.string().min(1),
  managerEn: z.string().min(1),
  managerAr: z.string().min(1),
  currency: CurrencyZ,
  shariahCompliant: ShariahZ,
  assetClass: AssetClassZ,
  objective: ObjectiveZ,
  exposure: ExposureZ,
  riskLevel: z.number().nullable().optional(),
  inceptionDate: z.string().nullable().optional(),
  navPerUnit: z.number().nullable(),
  ytdChangePct: z.number().nullable(),
  nav: z.number().nullable(),
  valuationDate: z.string().nullable(),
  performance: PerformanceZ.nullable(),
  holdings: z.array(HoldingZ).nullable(),
  allocations: AllocationsZ.nullable(),
  fundSize: z.object({ aum: z.number(), currency: CurrencyZ }).nullable(),
  source: FundSourceZ.nullable(),
  quarters: z.array(QuarterRecordZ).nullable(),
});

export const FundsFileZ = z.object({
  meta: z.object({
    schemaVersion: z.number(),
    generatedAt: z.string(),
    quarter: z.string(),
    source: z.string(),
    fundCount: z.number(),
    scope: z.object({ assetClass: AssetClassZ, exposure: ExposureZ }),
    note: z.string().optional(),
  }),
  funds: z.array(FundZ),
});

export type FundZodType = z.infer<typeof FundZ>;
export type FundsFileZodType = z.infer<typeof FundsFileZ>;
