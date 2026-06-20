import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useFunds } from '@/data/useFunds';
import { useLang } from '@/i18n/useDirection';
import { pickLocalized } from '@/lib/localize';
import { useFundQuery } from '@/state/useFundQuery';
import { quarterReturnOf } from '@/state/filtering';
import type { Fund } from '@/types/fund';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { CompareTable } from '@/components/compare/CompareTable';
import { OverlapHoldings } from '@/components/compare/OverlapHoldings';
import { GroupedBars } from '@/components/charts/BarChart';
import { colorAt } from '@/components/charts/palette';
import { EmptyState } from '@/components/ui/EmptyState';
import styles from '@/components/compare/compare.module.css';

function buildReturnsData(funds: Fund[], periods: Array<[string, (f: Fund) => number | null]>) {
  return periods
    .map(([period, accessor]) => {
      const row: Record<string, string | number | null> = { period };
      let any = false;
      for (const f of funds) {
        const v = accessor(f);
        row[f.listingCode] = v;
        if (v !== null && v !== undefined) any = true;
      }
      return { row, any };
    })
    .filter((r) => r.any)
    .map((r) => r.row);
}

export function ComparePage() {
  const { t } = useTranslation();
  const lang = useLang();
  const state = useFunds();
  const { query, setCompareIds } = useFundQuery();

  const breadcrumb = <Breadcrumbs trail={[{ label: t('breadcrumb.mutualFunds'), to: '/funds' }, { label: t('breadcrumb.compare') }]} />;

  if (state.status !== 'ready') {
    return (
      <>
        {breadcrumb}
        <div className="container page">
          <EmptyState title={t('common.loading')} icon="⏳" />
        </div>
      </>
    );
  }

  const funds = query.compareIds
    .map((code) => state.data.byCode.get(code))
    .filter((f): f is Fund => Boolean(f));

  if (funds.length === 0) {
    return (
      <>
        {breadcrumb}
        <div className="container page">
          <h1 className="page-title">
            {t('compare.title')}
            <span className="page-title__accent" />
          </h1>
          <div className="card">
            <EmptyState title={t('compare.empty')} icon="⚖️">
              <Link to="/funds">{t('compare.goToFunds')}</Link>
            </EmptyState>
          </div>
        </div>
      </>
    );
  }

  // Short-term periods share one Y-scale; since-inception (often thousands of %)
  // gets its own chart so it doesn't dwarf the rest.
  const shortTermData = buildReturnsData(funds, [
    [t('detail.quarterReturn'), (f) => quarterReturnOf(f)],
    [t('detail.ytd'), (f) => f.performance?.ytdPct ?? f.ytdChangePct],
    [t('detail.oneYear'), (f) => f.performance?.oneYearPct ?? null],
    [t('detail.threeYear'), (f) => f.performance?.threeYearPct ?? null],
  ]);
  const inceptionData = buildReturnsData(funds, [
    [t('detail.sinceInception'), (f) => f.performance?.sinceInceptionPct ?? null],
  ]);
  // Color is keyed to each fund's index in the full compare set so a fund keeps
  // the same color across both charts even when one chart omits it (all-null).
  const series = funds.map((f, i) => ({
    key: f.listingCode,
    name: pickLocalized(f.nameEn, f.nameAr, lang),
    color: colorAt(i),
  }));
  const presentSeries = (rows: Array<Record<string, string | number | null>>) =>
    series.filter((s) => rows.some((r) => r[s.key] !== null && r[s.key] !== undefined));

  const remove = (code: string) => setCompareIds(query.compareIds.filter((c) => c !== code));

  return (
    <>
      {breadcrumb}
      <div className="container page">
        <h1 className="page-title">
          {t('compare.title')}
          <span className="page-title__accent" />
        </h1>

        <section className="card" style={{ marginBottom: 'var(--sp-5)' }}>
          <div className="card__head">
            <span className="card__title">{t('compare.specs')}</span>
          </div>
          <div className="card__body" style={{ padding: 0 }}>
            <CompareTable funds={funds} onRemove={remove} />
          </div>
        </section>

        {(shortTermData.length > 0 || inceptionData.length > 0) && (
          <section className="card" style={{ marginBottom: 'var(--sp-5)' }}>
            <div className="card__head">
              <span className="card__title">{t('compare.returns')}</span>
            </div>
            <div className="card__body">
              {shortTermData.length > 0 && (
                <GroupedBars data={shortTermData} series={presentSeries(shortTermData)} />
              )}
              {inceptionData.length > 0 && (
                <>
                  <div
                    className={`${styles.chartLabel}${shortTermData.length > 0 ? ` ${styles.chartLabelSpaced}` : ''}`}
                  >
                    {t('detail.sinceInception')}
                  </div>
                  <GroupedBars
                    data={inceptionData}
                    series={presentSeries(inceptionData)}
                    height={200}
                    hideLegend={shortTermData.length > 0}
                    hideXAxis
                  />
                </>
              )}
            </div>
          </section>
        )}

        <OverlapHoldings funds={funds} />
      </div>
    </>
  );
}
