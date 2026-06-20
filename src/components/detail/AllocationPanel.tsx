import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Allocations, AllocationSlice } from '@/types/fund';
import { useLang } from '@/i18n/useDirection';
import { pickLocalized } from '@/lib/localize';
import { DonutChart } from '@/components/charts/DonutChart';
import styles from './detail.module.css';

type Dim = 'byAsset' | 'bySector' | 'byGeography';

export function AllocationPanel({ allocations }: { allocations: Allocations }) {
  const { t } = useTranslation();
  const lang = useLang();

  const all: Array<{ key: Dim; label: string; data: AllocationSlice[] }> = [
    { key: 'bySector', label: t('detail.bySector'), data: allocations.bySector },
    { key: 'byAsset', label: t('detail.byAsset'), data: allocations.byAsset },
    { key: 'byGeography', label: t('detail.byGeography'), data: allocations.byGeography },
  ];
  const dims = all.filter((d) => d.data && d.data.length > 0);

  const [active, setActive] = useState<Dim>(dims[0]?.key ?? 'bySector');
  if (dims.length === 0) return null;
  const current = dims.find((d) => d.key === active) ?? dims[0];

  return (
    <section className="card">
      <div className={`card__head ${styles.cardHeadRow}`}>
        <span className="card__title">{t('detail.allocation')}</span>
        <div className={styles.toggle}>
          {dims.map((d) => (
            <button
              key={d.key}
              type="button"
              className={d.key === active ? styles.toggleActive : styles.toggleBtn}
              onClick={() => setActive(d.key)}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>
      <div className="card__body">
        <DonutChart
          data={current.data.map((s) => ({
            label: pickLocalized(s.labelEn, s.labelAr, lang),
            value: s.pct,
          }))}
        />
      </div>
    </section>
  );
}
