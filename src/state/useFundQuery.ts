import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Currency, FundObjective, ShariahCompliant } from '@/types/fund';
import {
  DEFAULT_SORT,
  type FundQuery,
  type SortKey,
  type SortRule,
} from './filtering';

const SORT_KEYS: SortKey[] = [
  'name',
  'manager',
  'currency',
  'shariah',
  'objective',
  'navPerUnit',
  'ytdChange',
  'quarterReturn',
  'valuationDate',
  'nav',
];

export const MAX_COMPARE = 4;

function parseSort(raw: string | null): SortRule[] {
  if (!raw) return DEFAULT_SORT;
  const rules: SortRule[] = [];
  for (const tok of raw.split(',')) {
    const [id, dir] = tok.split(':');
    if (SORT_KEYS.includes(id as SortKey)) {
      rules.push({ id: id as SortKey, desc: dir === 'desc' });
    }
  }
  return rules.length ? rules : DEFAULT_SORT;
}

function isDefaultSort(rules: SortRule[]): boolean {
  return (
    rules.length === DEFAULT_SORT.length &&
    rules.every((r, i) => r.id === DEFAULT_SORT[i].id && r.desc === DEFAULT_SORT[i].desc)
  );
}

function serializeSort(rules: SortRule[]): string | null {
  if (isDefaultSort(rules)) return null;
  return rules.map((r) => `${r.id}:${r.desc ? 'desc' : 'asc'}`).join(',');
}

function parseList(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export interface UseFundQuery {
  query: FundQuery;
  setFilter: (patch: Partial<Omit<FundQuery, 'sort' | 'compareIds'>>) => void;
  setSort: (rules: SortRule[]) => void;
  toggleSort: (id: SortKey, additive: boolean) => void;
  reset: () => void;
  toggleCompare: (code: string) => void;
  isComparing: (code: string) => boolean;
  setCompareIds: (ids: string[]) => void;
}

export function useFundQuery(): UseFundQuery {
  const [params, setParams] = useSearchParams();

  const query = useMemo<FundQuery>(
    () => ({
      objective: (params.get('obj') as FundObjective | null) || null,
      shariah: (params.get('shariah') as ShariahCompliant | null) || null,
      manager: params.get('mgr') || null,
      currency: (params.get('cur') as Currency | null) || null,
      search: params.get('q') || '',
      sort: parseSort(params.get('sort')),
      compareIds: parseList(params.get('ids')),
    }),
    [params]
  );

  const update = useCallback(
    (mutate: (p: URLSearchParams) => void) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          mutate(next);
          return next;
        },
        { replace: false }
      );
    },
    [setParams]
  );

  const setKey = (p: URLSearchParams, key: string, value: string | null | undefined) => {
    if (value === null || value === undefined || value === '') p.delete(key);
    else p.set(key, value);
  };

  const setFilter: UseFundQuery['setFilter'] = useCallback(
    (patch) => {
      update((p) => {
        if ('objective' in patch) setKey(p, 'obj', patch.objective ?? null);
        if ('shariah' in patch) setKey(p, 'shariah', patch.shariah ?? null);
        if ('manager' in patch) setKey(p, 'mgr', patch.manager ?? null);
        if ('currency' in patch) setKey(p, 'cur', patch.currency ?? null);
        if ('search' in patch) setKey(p, 'q', patch.search ?? null);
      });
    },
    [update]
  );

  const setSort: UseFundQuery['setSort'] = useCallback(
    (rules) => update((p) => setKey(p, 'sort', serializeSort(rules))),
    [update]
  );

  const toggleSort: UseFundQuery['toggleSort'] = useCallback(
    (id, additive) => {
      const current = query.sort;
      const existing = current.find((r) => r.id === id);
      let next: SortRule[];
      if (additive) {
        if (existing) {
          next = current.map((r) => (r.id === id ? { ...r, desc: !r.desc } : r));
        } else {
          next = [...current, { id, desc: false }];
        }
      } else {
        next = existing && !existing.desc ? [{ id, desc: true }] : [{ id, desc: false }];
      }
      setSort(next);
    },
    [query.sort, setSort]
  );

  const reset: UseFundQuery['reset'] = useCallback(() => {
    update((p) => {
      // Keep compare selection; clear filters/sort/search.
      ['obj', 'shariah', 'mgr', 'cur', 'q', 'sort'].forEach((k) => p.delete(k));
    });
  }, [update]);

  const setCompareIds: UseFundQuery['setCompareIds'] = useCallback(
    (ids) => update((p) => setKey(p, 'ids', ids.length ? ids.join(',') : null)),
    [update]
  );

  const toggleCompare: UseFundQuery['toggleCompare'] = useCallback(
    (code) => {
      const ids = query.compareIds;
      if (ids.includes(code)) {
        setCompareIds(ids.filter((c) => c !== code));
      } else if (ids.length < MAX_COMPARE) {
        setCompareIds([...ids, code]);
      }
    },
    [query.compareIds, setCompareIds]
  );

  const isComparing: UseFundQuery['isComparing'] = useCallback(
    (code) => query.compareIds.includes(code),
    [query.compareIds]
  );

  return { query, setFilter, setSort, toggleSort, reset, toggleCompare, isComparing, setCompareIds };
}
