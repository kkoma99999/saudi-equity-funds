import { useTranslation } from 'react-i18next';
import type { Fund } from '@/types/fund';
import { useLang } from '@/i18n/useDirection';
import { pickLocalized } from '@/lib/localize';
import { formatPercent } from '@/lib/format';
import { overlappingHoldings } from '@/state/filtering';
import { EmptyState } from '@/components/ui/EmptyState';
import styles from './compare.module.css';

export function OverlapHoldings({ funds }: { funds: Fund[] }) {
  const { t } = useTranslation();
  const lang = useLang();
  const rows = overlappingHoldings(funds);

  return (
    <section className="card">
      <div className="card__head">
        <span className="card__title">{t('compare.overlap')}</span>
      </div>
      <div className="card__body">
        {rows.length === 0 ? (
          <EmptyState title={t('compare.noOverlap')} icon="🧩" />
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.fieldCol}>{t('detail.holdingName')}</th>
                  {funds.map((f) => (
                    <th key={f.listingCode} className={styles.fundCol}>
                      <bdi>{pickLocalized(f.nameEn, f.nameAr, lang)}</bdi>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.nameEn}>
                    <th scope="row" className={styles.fieldCol}>
                      <bdi>{pickLocalized(row.nameEn, row.nameAr, lang)}</bdi>
                      <span className={styles.heldBy}>
                        {t('compare.heldBy')}: {row.count}
                      </span>
                    </th>
                    {funds.map((f) => {
                      const w = row.weights[f.listingCode];
                      return (
                        <td key={f.listingCode} className="tnum">
                          {w === null || w === undefined ? (
                            <span className="muted">—</span>
                          ) : (
                            formatPercent(w, lang, { sign: false })
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
