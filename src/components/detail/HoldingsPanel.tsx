import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Holding } from '@/types/fund';
import { useLang } from '@/i18n/useDirection';
import { pickLocalized } from '@/lib/localize';
import { formatPercent } from '@/lib/format';
import { HorizontalBars } from '@/components/charts/BarChart';
import styles from './detail.module.css';

export function HoldingsPanel({ holdings }: { holdings: Holding[] }) {
  const { t } = useTranslation();
  const lang = useLang();
  const [view, setView] = useState<'table' | 'chart'>('table');

  const w = (x: { weightPct: number | null }) => x.weightPct ?? -Infinity;
  const sorted = [...holdings].sort((a, b) => w(b) - w(a)).slice(0, 10);

  return (
    <section className="card">
      <div className={`card__head ${styles.cardHeadRow}`}>
        <span className="card__title">{t('detail.holdings')}</span>
        <div className={styles.toggle}>
          <button
            type="button"
            className={view === 'table' ? styles.toggleActive : styles.toggleBtn}
            onClick={() => setView('table')}
          >
            ☰
          </button>
          <button
            type="button"
            className={view === 'chart' ? styles.toggleActive : styles.toggleBtn}
            onClick={() => setView('chart')}
          >
            ▭
          </button>
        </div>
      </div>
      <div className="card__body">
        {view === 'table' ? (
          <table className={styles.holdingsTable}>
            <thead>
              <tr>
                <th>#</th>
                <th>{t('detail.holdingName')}</th>
                <th className={styles.numEnd}>{t('detail.weight')}</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((h, i) => (
                <tr key={`${h.nameEn}-${i}`}>
                  <td className="muted">{i + 1}</td>
                  <td>
                    <bdi>{pickLocalized(h.nameEn, h.nameAr, lang)}</bdi>
                  </td>
                  <td className={`${styles.numEnd} tnum`} title={h.estimated ? t('detail.estimatedWeight') : undefined}>
                    {h.weightPct != null && h.estimated ? '~' : ''}
                    {formatPercent(h.weightPct, lang, { sign: false })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <HorizontalBars
            data={sorted
              .filter((h) => h.weightPct != null)
              .map((h) => ({
                label: pickLocalized(h.nameEn, h.nameAr, lang),
                value: Number((h.weightPct as number).toFixed(2)),
              }))}
          />
        )}
      </div>
    </section>
  );
}
