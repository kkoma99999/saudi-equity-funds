import { useEffect, useState } from 'react';
import type { Fund, FundsFile, FundsFileMeta } from '@/types/fund';

export interface ManagerOption {
  /** Canonical key (English manager name) used for filtering. */
  key: string;
  nameEn: string;
  nameAr: string;
}

export interface FundsData {
  meta: FundsFileMeta;
  funds: Fund[];
  byCode: Map<string, Fund>;
  managers: ManagerOption[];
}

let cache: Promise<FundsData> | null = null;

async function loadFundsData(): Promise<FundsData> {
  const res = await fetch(`${import.meta.env.BASE_URL}data/funds.json`);
  if (!res.ok) throw new Error(`Failed to load funds data (${res.status})`);
  const file = (await res.json()) as FundsFile;

  const byCode = new Map<string, Fund>();
  const managerMap = new Map<string, ManagerOption>();
  for (const fund of file.funds) {
    byCode.set(fund.listingCode, fund);
    if (!managerMap.has(fund.managerEn)) {
      managerMap.set(fund.managerEn, {
        key: fund.managerEn,
        nameEn: fund.managerEn,
        nameAr: fund.managerAr || fund.managerEn,
      });
    }
  }
  const managers = [...managerMap.values()].sort((a, b) => a.nameEn.localeCompare(b.nameEn));

  return { meta: file.meta, funds: file.funds, byCode, managers };
}

export function getFundsData(): Promise<FundsData> {
  if (!cache) cache = loadFundsData();
  return cache;
}

type State =
  | { status: 'loading' }
  | { status: 'ready'; data: FundsData }
  | { status: 'error'; error: string };

export function useFunds(): State {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getFundsData()
      .then((data) => active && setState({ status: 'ready', data }))
      .catch((err: unknown) =>
        active ? setState({ status: 'error', error: String(err) }) : undefined
      );
    return () => {
      active = false;
    };
  }, []);

  return state;
}
