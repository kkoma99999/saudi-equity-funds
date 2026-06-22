import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useFunds } from '@/data/useFunds';
import { useLang } from '@/i18n/useDirection';
import type { AppLanguage } from '@/i18n';
import { pickLocalized } from '@/lib/localize';
import { formatCompactCurrency, formatCurrency, formatPercent } from '@/lib/format';
import { calendarYearReturnOf, cumulative2022ToDate, isEmpty, topFundsBy } from '@/state/filtering';
import type { Fund } from '@/types/fund';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { PercentValue } from '@/components/ui/values';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import styles from './BestFundsPage.module.css';

type Kind = 'return' | 'inception' | 'aum';

interface Category {
  id: string;
  kind: Kind;
  accessor: (f: Fund) => number | null;
  /** Querystring for the "View all" link when a matching listing SortKey exists. */
  sortQuery?: string;
}

// One source of truth — add / reorder a category by editing this array.
// Calendar-year returns come from each year's Q4 YTD (full Jan–Dec return).
const CATEGORIES: Category[] = [
  // This year (2026 so far). Rank by ytdChangePct — the field the listing's
  // "% YTD" column shows and the 'ytdChange' SortKey sorts by, so card ↔ link agree.
  { id: 'ytd', kind: 'return', accessor: (f) => f.ytdChangePct, sortQuery: 'ytdChange:desc' },
  { id: 'y2025', kind: 'return', accessor: (f) => calendarYearReturnOf(f, 2025) },
  { id: 'y2024', kind: 'return', accessor: (f) => calendarYearReturnOf(f, 2024) },
  { id: 'y2023', kind: 'return', accessor: (f) => calendarYearReturnOf(f, 2023) },
  { id: 'y2022', kind: 'return', accessor: (f) => calendarYearReturnOf(f, 2022) },
  { id: 'span2022', kind: 'return', accessor: (f) => cumulative2022ToDate(f) },
  { id: 'threeYear', kind: 'return', accessor: (f) => f.performance?.threeYearPct ?? null },
  { id: 'sinceInception', kind: 'inception', accessor: (f) => f.performance?.sinceInceptionPct ?? null },
  { id: 'aum', kind: 'aum', accessor: (f) => f.fundSize?.aum ?? null },
];

function MetricValue({
  kind,
  value,
  lang,
  currency,
}: {
  kind: Kind;
  value: number;
  lang: AppLanguage;
  currency: string;
}) {
  if (kind === 'return') return <PercentValue points={value} />;
  if (kind === 'inception') {
    // Extreme range (up to ~+4,288%): neutral milestone style, no green/red pill, 0 decimals.
    return <span className={`${styles.bigNum} tnum`}>{formatPercent(value, lang, { sign: true, fractionDigits: 0 })}</span>;
  }
  // aum — <bdi> isolates the "SAR 3.89B" LTR run in RTL; per-fund currency, not hardcoded SAR.
  return (
    <bdi className={`${styles.bigNum} tnum`} title={formatCurrency(value, lang, currency)}>
      {formatCompactCurrency(value, lang, currency)}
    </bdi>
  );
}

function CategoryCard({
  category,
  funds,
  lang,
  index,
}: {
  category: Category;
  funds: Fund[];
  lang: AppLanguage;
  index: number;
}) {
  const { t } = useTranslation();
  const top = topFundsBy(funds, category.accessor, 5);
  // Same emptiness predicate as topFundsBy so the "N of total" caption matches the ranked set.
  const coverage = funds.reduce((c, f) => (!isEmpty(category.accessor(f)) ? c + 1 : c), 0);
  const viewAll = category.sortQuery ? `/funds?sort=${category.sortQuery}` : '/funds';

  return (
    <section className={`card ${styles.card} reveal`} style={{ animationDelay: `${index * 60}ms` }}>
      <div className="card__head">
        <div className={styles.head}>
          <span>
            <span className="card__title">{t(`best.title.${category.id}`)}</span>
            <span className={styles.coverage}>{t('best.coverage', { count: coverage, total: funds.length })}</span>
          </span>
          <Badge variant="accent">{t(`best.metricLabel.${category.id}`)}</Badge>
        </div>
      </div>

      <div className={styles.body}>
        {top.length === 0 ? (
          <EmptyState title={t('best.empty')} icon="📊" />
        ) : (
          <ol className={styles.list}>
            {top.map((f, i) => (
              <li key={f.listingCode} className={styles.row}>
                <span className={`${styles.rank} ${i === 0 ? styles.rankTop : ''} tnum`}>{i + 1}</span>
                <span className={styles.name}>
                  <Link to={`/funds/${f.listingCode}`}>
                    <bdi>{pickLocalized(f.nameEn, f.nameAr, lang)}</bdi>
                  </Link>
                  <span className={styles.manager}>
                    <bdi>{pickLocalized(f.managerEn, f.managerAr, lang)}</bdi>
                  </span>
                </span>
                <span className={styles.value}>
                  <MetricValue
                    kind={category.kind}
                    value={category.accessor(f) as number}
                    lang={lang}
                    currency={f.fundSize?.currency ?? f.currency}
                  />
                </span>
              </li>
            ))}
          </ol>
        )}
        {category.kind === 'inception' && <p className={styles.note}>{t('best.inceptionNote')}</p>}
      </div>

      <div className={styles.foot}>
        <Link className="btn btn--ghost btn--sm" to={viewAll}>
          {t('best.viewAll')}
        </Link>
      </div>
    </section>
  );
}

export function BestFundsPage() {
  const { t } = useTranslation();
  const lang = useLang();
  const state = useFunds();

  return (
    <>
      <Breadcrumbs trail={[{ label: t('breadcrumb.best') }]} />
      <div className="container page">
        <h1 className="page-title">
          {t('page.bestTitle')}
          <span className="page-title__accent" />
        </h1>

        {state.status === 'ready' && <p className="muted">{t('page.bestSubtitle')}</p>}
        {state.status === 'loading' && <EmptyState title={t('common.loading')} icon="⏳" />}
        {state.status === 'error' && (
          <EmptyState title={t('common.error')} icon="⚠️">
            {state.error}
          </EmptyState>
        )}

        {state.status === 'ready' && (
          <div className={styles.grid}>
            {CATEGORIES.map((c, i) => (
              <CategoryCard key={c.id} category={c} funds={state.data.funds} lang={lang} index={i} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
