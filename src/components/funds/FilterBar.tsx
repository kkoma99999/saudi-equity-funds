import { useTranslation } from 'react-i18next';
import type { Currency, FundObjective, ShariahCompliant } from '@/types/fund';
import type { ManagerOption } from '@/data/useFunds';
import { useLang } from '@/i18n/useDirection';
import { pickLocalized } from '@/lib/localize';
import {
  CURRENCY_OPTIONS,
  FIXED_SCOPE,
  OBJECTIVE_OPTIONS,
  SHARIAH_OPTIONS,
} from '@/data/filterOptions';
import type { UseFundQuery } from '@/state/useFundQuery';
import styles from './FilterBar.module.css';

export function FilterBar({
  q,
  managers,
}: {
  q: UseFundQuery;
  managers: ManagerOption[];
}) {
  const { t } = useTranslation();
  const lang = useLang();
  const { query, setFilter, reset } = q;

  return (
    <div className={styles.bar}>
      <div className={styles.grid}>
        {/* Asset Class — fixed scope */}
        <label className="field">
          <span className="field__label">{t('filters.assetClass')}</span>
          <select className="select" value={FIXED_SCOPE.assetClass} disabled aria-disabled>
            <option value={FIXED_SCOPE.assetClass}>
              {t(`enums.assetClass.${FIXED_SCOPE.assetClass}`)}
            </option>
          </select>
        </label>

        {/* Fund Objective */}
        <label className="field">
          <span className="field__label">{t('filters.objective')}</span>
          <select
            className="select"
            value={query.objective ?? ''}
            onChange={(e) =>
              setFilter({ objective: (e.target.value || null) as FundObjective | null })
            }
          >
            <option value="">{t('filters.all')}</option>
            {OBJECTIVE_OPTIONS.map((o) => (
              <option key={o} value={o}>
                {t(`enums.objective.${o}`)}
              </option>
            ))}
          </select>
        </label>

        {/* Fund Exposure — fixed scope */}
        <label className="field">
          <span className="field__label">{t('filters.exposure')}</span>
          <select className="select" value={FIXED_SCOPE.exposure} disabled aria-disabled>
            <option value={FIXED_SCOPE.exposure}>
              {t(`enums.exposure.${FIXED_SCOPE.exposure}`)}
            </option>
          </select>
        </label>

        {/* Shari'ah Compliant */}
        <label className="field">
          <span className="field__label">{t('filters.shariah')}</span>
          <select
            className="select"
            value={query.shariah ?? ''}
            onChange={(e) =>
              setFilter({ shariah: (e.target.value || null) as ShariahCompliant | null })
            }
          >
            <option value="">{t('filters.all')}</option>
            {SHARIAH_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {t(`enums.shariah.${s}`)}
              </option>
            ))}
          </select>
        </label>

        {/* Fund Manager */}
        <label className="field">
          <span className="field__label">{t('filters.manager')}</span>
          <select
            className="select"
            value={query.manager ?? ''}
            onChange={(e) => setFilter({ manager: e.target.value || null })}
          >
            <option value="">{t('filters.notSelected')}</option>
            {managers.map((m) => (
              <option key={m.key} value={m.key}>
                {pickLocalized(m.nameEn, m.nameAr, lang)}
              </option>
            ))}
          </select>
        </label>

        {/* Fund Currency */}
        <label className="field">
          <span className="field__label">{t('filters.currency')}</span>
          <select
            className="select"
            value={query.currency ?? ''}
            onChange={(e) => setFilter({ currency: (e.target.value || null) as Currency | null })}
          >
            <option value="">{t('filters.notSelected')}</option>
            {CURRENCY_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {t(`enums.currency.${c}`)}
              </option>
            ))}
          </select>
        </label>

        {/* Reset */}
        <div className={styles.resetCell}>
          <button type="button" className="btn btn--ghost" onClick={reset}>
            {t('filters.reset')} ↺
          </button>
        </div>
      </div>
    </div>
  );
}
