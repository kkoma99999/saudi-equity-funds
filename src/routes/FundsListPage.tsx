import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useFunds } from '@/data/useFunds';
import { useLang } from '@/i18n/useDirection';
import { useFundQuery } from '@/state/useFundQuery';
import { filterAndSort, TOP_PERFORMERS_SORT } from '@/state/filtering';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { FilterBar } from '@/components/funds/FilterBar';
import { FundTable } from '@/components/funds/FundTable';
import { EmptyState } from '@/components/ui/EmptyState';
import styles from './FundsListPage.module.css';

export function FundsListPage() {
  const { t } = useTranslation();
  const lang = useLang();
  const state = useFunds();
  const q = useFundQuery();

  // Local, debounced search box (avoids spamming browser history while typing).
  const { query, setFilter } = q;
  const [searchText, setSearchText] = useState(query.search);
  useEffect(() => setSearchText(query.search), [query.search]);
  useEffect(() => {
    if (searchText === query.search) return;
    const id = setTimeout(() => setFilter({ search: searchText }), 300);
    return () => clearTimeout(id);
  }, [searchText, query.search, setFilter]);

  const topActive =
    q.query.sort.length === 1 &&
    q.query.sort[0].id === 'quarterReturn' &&
    q.query.sort[0].desc;

  return (
    <>
      <Breadcrumbs trail={[{ label: t('breadcrumb.mutualFunds') }]} />
      <div className="container page">
        <h1 className="page-title">
          {t('page.fundsTitle')}
          <span className="page-title__accent" />
        </h1>

        {state.status === 'ready' && (
          <p className="muted">{t('page.scopeNote', { count: state.data.funds.length })}</p>
        )}

        {state.status === 'loading' && <EmptyState title={t('common.loading')} icon="⏳" />}
        {state.status === 'error' && (
          <EmptyState title="Error" icon="⚠️">
            {state.error}
          </EmptyState>
        )}

        {state.status === 'ready' &&
          (() => {
            const rows = filterAndSort(state.data.funds, q.query, lang);
            return (
              <>
                <FilterBar q={q} managers={state.data.managers} />

                <div className={styles.toolbar}>
                  <input
                    type="search"
                    className={`input ${styles.search}`}
                    placeholder={t('filters.searchPlaceholder')}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    aria-label={t('filters.search')}
                  />
                  <button
                    type="button"
                    className={`btn ${topActive ? '' : 'btn--ghost'}`}
                    onClick={() => q.setSort(TOP_PERFORMERS_SORT)}
                  >
                    ★ {t('filters.topPerformers')}
                  </button>
                  <span className={styles.count}>
                    {t('table.results', { shown: rows.length, total: state.data.funds.length })}
                  </span>
                </div>

                {rows.length === 0 ? (
                  <div className="card">
                    <EmptyState title={t('table.noResults')} icon="🔍" />
                  </div>
                ) : (
                  <FundTable
                    rows={rows}
                    sort={q.query.sort}
                    onToggleSort={q.toggleSort}
                    compareIds={q.query.compareIds}
                    onToggleCompare={q.toggleCompare}
                  />
                )}
              </>
            );
          })()}
      </div>

      {q.query.compareIds.length > 0 && (
        <div className={styles.compareBar}>
          <div className={`container ${styles.compareInner}`}>
            <span>
              {t('table.compare')}: <strong>{q.query.compareIds.length}</strong>
            </span>
            <Link className="btn" to={`/compare?ids=${q.query.compareIds.join(',')}`}>
              {t('compare.title')} →
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
