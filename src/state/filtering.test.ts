import { describe, expect, it } from 'vitest';
import type { Fund } from '@/types/fund';
import {
  applyFilters,
  applySort,
  emptyQuery,
  overlappingHoldings,
  type FundQuery,
} from './filtering';

function makeFund(over: Partial<Fund>): Fund {
  return {
    listingCode: 'X',
    nameEn: 'Fund X',
    nameAr: 'صندوق',
    managerEn: 'Manager A',
    managerAr: 'مدير',
    currency: 'SAR',
    shariahCompliant: 'yes',
    assetClass: 'EQ',
    objective: 'GROWTH',
    exposure: 'LOCAL',
    navPerUnit: 10,
    ytdChangePct: 0,
    nav: 1000,
    valuationDate: '2026-06-14',
    performance: null,
    holdings: null,
    allocations: null,
    fundSize: null,
    source: null,
    quarters: null,
    ...over,
  };
}

const q = (over: Partial<FundQuery> = {}): FundQuery => ({ ...emptyQuery(), ...over });

describe('applyFilters', () => {
  const funds = [
    makeFund({ listingCode: 'A', objective: 'GROWTH', currency: 'SAR', managerEn: 'Jadwa', nameEn: 'Alpha' }),
    makeFund({ listingCode: 'B', objective: 'INCOME', currency: 'USD', managerEn: 'Riyad', nameEn: 'Beta' }),
    makeFund({ listingCode: 'C', objective: 'GROWTH', currency: 'SAR', managerEn: 'Riyad', nameEn: 'Gamma', shariahCompliant: 'no' }),
  ];

  it('filters by objective', () => {
    expect(applyFilters(funds, q({ objective: 'INCOME' }), 'en').map((f) => f.listingCode)).toEqual(['B']);
  });
  it('filters by manager and currency together', () => {
    expect(
      applyFilters(funds, q({ manager: 'Riyad', currency: 'SAR' }), 'en').map((f) => f.listingCode)
    ).toEqual(['C']);
  });
  it('filters by shariah', () => {
    expect(applyFilters(funds, q({ shariah: 'no' }), 'en').map((f) => f.listingCode)).toEqual(['C']);
  });
  it('searches by name (case-insensitive)', () => {
    expect(applyFilters(funds, q({ search: 'bet' }), 'en').map((f) => f.listingCode)).toEqual(['B']);
  });
});

describe('applySort', () => {
  const funds = [
    makeFund({ listingCode: 'A', performance: { latestQuarterReturnPct: 5, ytdPct: null, oneYearPct: null, threeYearPct: null, sinceInceptionPct: null, asOfQuarter: 1, asOfYear: 2026 } }),
    makeFund({ listingCode: 'B', performance: { latestQuarterReturnPct: 9, ytdPct: null, oneYearPct: null, threeYearPct: null, sinceInceptionPct: null, asOfQuarter: 1, asOfYear: 2026 } }),
    makeFund({ listingCode: 'C', performance: null }), // null quarter return
  ];

  it('sorts quarter return descending with nulls last', () => {
    const out = applySort(funds, [{ id: 'quarterReturn', desc: true }], 'en');
    expect(out.map((f) => f.listingCode)).toEqual(['B', 'A', 'C']);
  });
  it('keeps nulls last even when ascending', () => {
    const out = applySort(funds, [{ id: 'quarterReturn', desc: false }], 'en');
    expect(out.map((f) => f.listingCode)).toEqual(['A', 'B', 'C']);
  });
  it('sorts by name', () => {
    const named = [makeFund({ listingCode: 'Z', nameEn: 'Zebra' }), makeFund({ listingCode: 'A', nameEn: 'Apple' })];
    expect(applySort(named, [{ id: 'name', desc: false }], 'en').map((f) => f.listingCode)).toEqual(['A', 'Z']);
  });
});

describe('overlappingHoldings', () => {
  it('returns holdings shared by >= 2 funds with per-fund weights', () => {
    const f1 = makeFund({
      listingCode: 'F1',
      holdings: [
        { nameEn: 'Al Rajhi Bank', weightPct: 9 },
        { nameEn: 'SABIC', weightPct: 5 },
      ],
    });
    const f2 = makeFund({
      listingCode: 'F2',
      holdings: [
        { nameEn: 'al rajhi bank', weightPct: 8 },
        { nameEn: 'Maaden', weightPct: 6 },
      ],
    });
    const rows = overlappingHoldings([f1, f2]);
    expect(rows).toHaveLength(1);
    expect(rows[0].nameEn).toBe('Al Rajhi Bank');
    expect(rows[0].weights['F1']).toBe(9);
    expect(rows[0].weights['F2']).toBe(8);
  });

  it('returns nothing when there is no overlap', () => {
    const f1 = makeFund({ listingCode: 'F1', holdings: [{ nameEn: 'A', weightPct: 1 }] });
    const f2 = makeFund({ listingCode: 'F2', holdings: [{ nameEn: 'B', weightPct: 1 }] });
    expect(overlappingHoldings([f1, f2])).toHaveLength(0);
  });
});
