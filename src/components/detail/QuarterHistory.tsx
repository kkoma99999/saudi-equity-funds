import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { QuarterRecord } from '@/types/fund';
import { useLang } from '@/i18n/useDirection';
import { pickLocalized } from '@/lib/localize';
import { formatPercent } from '@/lib/format';
import { TrendLine } from '@/components/charts/LineChart';
import { HoldingsPanel } from './HoldingsPanel';
import { AllocationPanel } from './AllocationPanel';
import { EmptyState } from '@/components/ui/EmptyState';
import { PercentValue } from '@/components/ui/values';
import styles from './detail.module.css';

const qLabel = (q: { quarter: number; year: number }) => `Q${q.quarter} ${q.year}`;

/** Holding name -> { nameEn, nameAr, weight per quarter } matrix. */
function buildMatrix(quarters: QuarterRecord[]) {
  const norm = (s: string) => s.trim().toLocaleLowerCase().replace(/\s+/g, ' ');
  const rows = new Map<string, { nameEn: string; nameAr?: string | null; weights: (number | null)[] }>();
  quarters.forEach((q, qi) => {
    for (const h of q.holdings ?? []) {
      const key = norm(h.nameEn);
      let row = rows.get(key);
      if (!row) {
        row = { nameEn: h.nameEn, nameAr: h.nameAr, weights: quarters.map(() => null) };
        rows.set(key, row);
      }
      if (!row.nameAr && h.nameAr) row.nameAr = h.nameAr;
      row.weights[qi] = h.weightPct;
    }
  });
  // sort by most-recent weight, then frequency
  return [...rows.values()].sort((a, b) => {
    const av = a.weights.find((w) => w != null) ?? -1;
    const bv = b.weights.find((w) => w != null) ?? -1;
    return bv - av;
  });
}

function HoldingsMatrix({ quarters }: { quarters: QuarterRecord[] }) {
  const { t } = useTranslation();
  const lang = useLang();
  const rows = buildMatrix(quarters);
  if (rows.length === 0) return <EmptyState title={t('detail.comingSoonTitle')} icon="🗂️" />;

  return (
    <div className={styles.matrixWrap}>
      <table className={styles.matrix}>
        <thead>
          <tr>
            <th className={styles.matrixName}>{t('detail.holdingName')}</th>
            {quarters.map((q) => (
              <th key={`${q.year}Q${q.quarter}`} className={styles.numEnd}>
                {qLabel(q)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.nameEn}>
              <th scope="row" className={styles.matrixName}>
                <bdi>{pickLocalized(r.nameEn, r.nameAr, lang)}</bdi>
              </th>
              {r.weights.map((w, i) => (
                <td key={i} className={`${styles.numEnd} tnum`}>
                  {w == null ? <span className="muted">—</span> : formatPercent(w, lang, { sign: false })}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function QuarterHistory({ quarters }: { quarters: QuarterRecord[] }) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<'quarter' | 'overtime'>('quarter');
  const [sel, setSel] = useState(0);
  const multi = quarters.length > 1;

  const PanelsFor = ({ q }: { q: QuarterRecord }) => (
    <div className={styles.grid}>
      {q.holdings?.length ? (
        <HoldingsPanel holdings={q.holdings} />
      ) : (
        <div className="card">
          <EmptyState title={t('detail.comingSoonTitle')} icon="🗂️" />
        </div>
      )}
      {q.allocations ? <AllocationPanel allocations={q.allocations} /> : null}
    </div>
  );

  if (!multi) return <PanelsFor q={quarters[0]} />;

  const trend = [...quarters].reverse().map((q) => ({ label: qLabel(q), value: q.returnPct }));
  const selected = quarters[sel];

  return (
    <section className="card">
      <div className={`card__head ${styles.cardHeadRow}`}>
        <span className="card__title">{t('detail.history')}</span>
        <div className={styles.toggle}>
          <button
            type="button"
            className={tab === 'quarter' ? styles.toggleActive : styles.toggleBtn}
            onClick={() => setTab('quarter')}
          >
            {t('detail.byQuarter')}
          </button>
          <button
            type="button"
            className={tab === 'overtime' ? styles.toggleActive : styles.toggleBtn}
            onClick={() => setTab('overtime')}
          >
            {t('detail.overTime')}
          </button>
        </div>
      </div>
      <div className="card__body">
        {tab === 'quarter' ? (
          <>
            <div className={styles.qSelectorRow}>
              <label className={styles.qSelectorLabel}>
                {t('detail.quarter')}
                <select
                  className="select"
                  value={sel}
                  onChange={(e) => setSel(Number(e.target.value))}
                >
                  {quarters.map((q, i) => (
                    <option key={i} value={i}>
                      {qLabel(q)}
                    </option>
                  ))}
                </select>
              </label>
              <span className={styles.qReturn}>
                {t('detail.quarterReturn')}: <PercentValue points={selected.returnPct} />
              </span>
            </div>
            <PanelsFor q={selected} />
          </>
        ) : (
          <>
            <h3 className={styles.subhead}>{t('detail.returnTrend')}</h3>
            <TrendLine data={trend} />
            <h3 className={styles.subhead}>{t('detail.holdingsOverTime')}</h3>
            <HoldingsMatrix quarters={quarters} />
          </>
        )}
      </div>
    </section>
  );
}
