import { useTranslation } from 'react-i18next';
import type { Fund } from '@/types/fund';
import { PercentValue } from '@/components/ui/values';
import { quarterLabel } from '@/lib/format';
import styles from './detail.module.css';

export function PerformancePanel({ fund }: { fund: Fund }) {
  const { t } = useTranslation();
  const p = fund.performance;

  const periods: Array<{ label: string; value: number | null }> = [
    { label: t('detail.quarterReturn'), value: p?.latestQuarterReturnPct ?? null },
    { label: t('detail.ytd'), value: p?.ytdPct ?? fund.ytdChangePct ?? null },
    { label: t('detail.oneYear'), value: p?.oneYearPct ?? null },
    { label: t('detail.threeYear'), value: p?.threeYearPct ?? null },
    { label: t('detail.sinceInception'), value: p?.sinceInceptionPct ?? null },
  ];

  return (
    <section className="card">
      <div className="card__head">
        <span className="card__title">{t('detail.performance')}</span>
        {p && (
          <span className={styles.asOf}>{t('detail.asOf', { quarter: quarterLabel(p.asOfQuarter, p.asOfYear) })}</span>
        )}
      </div>
      <div className="card__body">
        <div className={styles.perfGrid}>
          {periods.map((per) => (
            <div key={per.label} className={styles.perfCell}>
              <span className={styles.perfLabel}>{per.label}</span>
              <span className={styles.perfValue}>
                {per.value === null ? <span className="muted">—</span> : <PercentValue points={per.value} />}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
