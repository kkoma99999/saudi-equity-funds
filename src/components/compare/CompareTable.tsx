import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Fund } from '@/types/fund';
import { useLang } from '@/i18n/useDirection';
import { pickLocalized } from '@/lib/localize';
import { formatCurrency, formatNumber } from '@/lib/format';
import { PercentValue } from '@/components/ui/values';
import { quarterReturnOf } from '@/state/filtering';
import styles from './compare.module.css';

export function CompareTable({
  funds,
  onRemove,
}: {
  funds: Fund[];
  onRemove: (code: string) => void;
}) {
  const { t } = useTranslation();
  const lang = useLang();

  const rows: Array<{ label: string; render: (f: Fund) => ReactNode }> = [
    { label: t('detail.fundManager'), render: (f) => <bdi>{pickLocalized(f.managerEn, f.managerAr, lang)}</bdi> },
    { label: t('detail.objective'), render: (f) => t(`enums.objective.${f.objective}`) },
    { label: t('detail.currency'), render: (f) => t(`enums.currency.${f.currency}`) },
    { label: t('filters.shariah'), render: (f) => t(`enums.shariah.${f.shariahCompliant}`) },
    { label: t('detail.navPerUnit'), render: (f) => <span className="tnum">{formatNumber(f.navPerUnit, lang, 4)}</span> },
    { label: t('detail.aum'), render: (f) => <span className="tnum">{formatCurrency(f.fundSize?.aum ?? f.nav, lang, f.currency)}</span> },
    { label: t('detail.quarterReturn'), render: (f) => <PercentValue points={quarterReturnOf(f)} /> },
    { label: t('detail.ytd'), render: (f) => <PercentValue points={f.performance?.ytdPct ?? f.ytdChangePct} /> },
    { label: t('detail.oneYear'), render: (f) => <PercentValue points={f.performance?.oneYearPct ?? null} /> },
    { label: t('detail.threeYear'), render: (f) => <PercentValue points={f.performance?.threeYearPct ?? null} /> },
    { label: t('detail.sinceInception'), render: (f) => <PercentValue points={f.performance?.sinceInceptionPct ?? null} /> },
  ];

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.fieldCol}>{t('compare.field')}</th>
            {funds.map((f) => (
              <th key={f.listingCode} className={styles.fundCol}>
                <bdi>{pickLocalized(f.nameEn, f.nameAr, lang)}</bdi>
                <button type="button" className={styles.removeBtn} onClick={() => onRemove(f.listingCode)}>
                  ✕ {t('compare.remove')}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <th scope="row" className={styles.fieldCol}>
                {r.label}
              </th>
              {funds.map((f) => (
                <td key={f.listingCode}>{r.render(f)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
