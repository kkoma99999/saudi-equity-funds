import type { AppLanguage } from '@/i18n';
import type { Currency, Fund, FundObjective, ShariahCompliant } from '@/types/fund';
import { pickLocalized } from '@/lib/localize';

export type SortKey =
  | 'name'
  | 'manager'
  | 'currency'
  | 'shariah'
  | 'objective'
  | 'navPerUnit'
  | 'ytdChange'
  | 'quarterReturn'
  | 'valuationDate'
  | 'nav';

export interface SortRule {
  id: SortKey;
  desc: boolean;
}

export interface FundQuery {
  objective: FundObjective | null;
  shariah: ShariahCompliant | null;
  manager: string | null; // manager key (English name)
  currency: Currency | null;
  search: string;
  sort: SortRule[];
  compareIds: string[];
}

export const DEFAULT_SORT: SortRule[] = [{ id: 'name', desc: false }];
export const TOP_PERFORMERS_SORT: SortRule[] = [{ id: 'quarterReturn', desc: true }];

export function emptyQuery(): FundQuery {
  return {
    objective: null,
    shariah: null,
    manager: null,
    currency: null,
    search: '',
    sort: DEFAULT_SORT,
    compareIds: [],
  };
}

export function quarterReturnOf(fund: Fund): number | null {
  return fund.performance?.latestQuarterReturnPct ?? null;
}

/** Apply the interactive filters + free-text search. Pure. */
export function applyFilters(funds: Fund[], q: FundQuery, lang: AppLanguage): Fund[] {
  const term = q.search.trim().toLocaleLowerCase();
  return funds.filter((f) => {
    if (q.objective && f.objective !== q.objective) return false;
    if (q.shariah && f.shariahCompliant !== q.shariah) return false;
    if (q.manager && f.managerEn !== q.manager) return false;
    if (q.currency && f.currency !== q.currency) return false;
    if (term) {
      const haystack = [
        pickLocalized(f.nameEn, f.nameAr, lang),
        f.nameEn,
        f.nameAr,
        pickLocalized(f.managerEn, f.managerAr, lang),
        f.managerEn,
      ]
        .join(' ')
        .toLocaleLowerCase();
      if (!haystack.includes(term)) return false;
    }
    return true;
  });
}

type Cell = number | string | null;

function valueOf(fund: Fund, key: SortKey, lang: AppLanguage): Cell {
  switch (key) {
    case 'name':
      return pickLocalized(fund.nameEn, fund.nameAr, lang);
    case 'manager':
      return pickLocalized(fund.managerEn, fund.managerAr, lang);
    case 'currency':
      return fund.currency;
    case 'shariah':
      return fund.shariahCompliant;
    case 'objective':
      return fund.objective;
    case 'navPerUnit':
      return fund.navPerUnit;
    case 'ytdChange':
      return fund.ytdChangePct;
    case 'quarterReturn':
      return quarterReturnOf(fund);
    case 'valuationDate':
      return fund.valuationDate;
    case 'nav':
      return fund.nav;
  }
}

function isEmpty(v: Cell): boolean {
  return v === null || v === undefined || (typeof v === 'number' && Number.isNaN(v)) || v === '';
}

/** Multi-column sort. Nulls always sort last, regardless of direction. Pure. */
export function applySort(funds: Fund[], sort: SortRule[], lang: AppLanguage): Fund[] {
  if (sort.length === 0) return funds;
  const collator = new Intl.Collator(lang === 'ar' ? 'ar' : 'en', {
    numeric: true,
    sensitivity: 'base',
  });
  const out = [...funds];
  out.sort((a, b) => {
    for (const rule of sort) {
      const va = valueOf(a, rule.id, lang);
      const vb = valueOf(b, rule.id, lang);
      const ea = isEmpty(va);
      const eb = isEmpty(vb);
      if (ea && eb) continue;
      if (ea) return 1; // a after b
      if (eb) return -1;
      let cmp: number;
      if (typeof va === 'number' && typeof vb === 'number') {
        cmp = va - vb;
      } else {
        cmp = collator.compare(String(va), String(vb));
      }
      if (cmp !== 0) return rule.desc ? -cmp : cmp;
    }
    return 0;
  });
  return out;
}

export function filterAndSort(funds: Fund[], q: FundQuery, lang: AppLanguage): Fund[] {
  return applySort(applyFilters(funds, q, lang), q.sort, lang);
}

/** Intersect the top-10 holdings of several funds by normalized English name. */
export interface OverlapRow {
  nameEn: string;
  nameAr?: string | null;
  /** weight per fund listingCode (null if that fund doesn't hold it) */
  weights: Record<string, number | null>;
  count: number;
}

function normalizeHolding(name: string): string {
  return name.trim().toLocaleLowerCase().replace(/\s+/g, ' ');
}

export function overlappingHoldings(funds: Fund[]): OverlapRow[] {
  const map = new Map<string, OverlapRow>();
  for (const fund of funds) {
    if (!fund.holdings) continue;
    for (const h of fund.holdings) {
      const key = normalizeHolding(h.nameEn);
      let row = map.get(key);
      if (!row) {
        row = { nameEn: h.nameEn, nameAr: h.nameAr, weights: {}, count: 0 };
        for (const f of funds) row.weights[f.listingCode] = null;
        map.set(key, row);
      }
      row.weights[fund.listingCode] = h.weightPct;
      row.count += 1;
    }
  }
  return [...map.values()]
    .filter((r) => r.count >= 2)
    .sort((a, b) => b.count - a.count || b.nameEn.localeCompare(a.nameEn));
}
