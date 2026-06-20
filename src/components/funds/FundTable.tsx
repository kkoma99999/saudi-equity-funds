import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import type { Fund } from '@/types/fund';
import { useLang } from '@/i18n/useDirection';
import { pickLocalized } from '@/lib/localize';
import { formatCurrency, formatDate, formatNumber } from '@/lib/format';
import { quarterReturnOf, type SortKey, type SortRule } from '@/state/filtering';
import { MAX_COMPARE } from '@/state/useFundQuery';
import { Badge } from '@/components/ui/Badge';
import { PercentValue } from '@/components/ui/values';
import styles from './FundTable.module.css';

interface ColumnDef {
  key: SortKey;
  labelKey: string;
  numeric?: boolean;
  sortable?: boolean;
}

const COLUMNS: ColumnDef[] = [
  { key: 'name', labelKey: 'table.name', sortable: true },
  { key: 'manager', labelKey: 'table.manager', sortable: true },
  { key: 'currency', labelKey: 'table.currency', sortable: true },
  { key: 'shariah', labelKey: 'table.shariah', sortable: true },
  { key: 'objective', labelKey: 'table.objective', sortable: true },
  { key: 'navPerUnit', labelKey: 'table.navPerUnit', numeric: true, sortable: true },
  { key: 'ytdChange', labelKey: 'table.ytdChange', numeric: true, sortable: true },
  { key: 'quarterReturn', labelKey: 'table.quarterReturn', numeric: true, sortable: true },
  { key: 'valuationDate', labelKey: 'table.valuationDate', sortable: true },
  { key: 'nav', labelKey: 'table.nav', numeric: true, sortable: true },
];

function sortIndicator(sort: SortRule[], key: SortKey): string {
  const idx = sort.findIndex((r) => r.id === key);
  if (idx === -1) return '';
  const arrow = sort[idx].desc ? '▼' : '▲';
  return sort.length > 1 ? `${arrow}${idx + 1}` : arrow;
}

export function FundTable({
  rows,
  sort,
  onToggleSort,
  compareIds,
  onToggleCompare,
}: {
  rows: Fund[];
  sort: SortRule[];
  onToggleSort: (key: SortKey, additive: boolean) => void;
  compareIds: string[];
  onToggleCompare: (code: string) => void;
}) {
  const { t } = useTranslation();
  const lang = useLang();
  const compareFull = compareIds.length >= MAX_COMPARE;

  return (
    <div className={styles.wrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.rankCol}>{t('table.rank')}</th>
            <th className={styles.cmpCol}>{t('table.compare')}</th>
            {COLUMNS.map((c) => {
              const ind = sortIndicator(sort, c.key);
              return (
                <th
                  key={c.key}
                  className={`${c.numeric ? styles.num : ''} ${c.sortable ? styles.sortable : ''}`}
                  aria-sort={ind ? (sort.find((r) => r.id === c.key)?.desc ? 'descending' : 'ascending') : 'none'}
                >
                  <button
                    type="button"
                    className={styles.headerBtn}
                    onClick={(e) => onToggleSort(c.key, e.shiftKey)}
                  >
                    <span>{t(c.labelKey)}</span>
                    <span className={styles.ind}>{ind}</span>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((f, i) => {
            const checked = compareIds.includes(f.listingCode);
            const qr = quarterReturnOf(f);
            return (
              <tr key={f.listingCode}>
                <td className={styles.rankCol}>{i + 1}</td>
                <td className={styles.cmpCol}>
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!checked && compareFull}
                    onChange={() => onToggleCompare(f.listingCode)}
                    aria-label={t('detail.addToCompare')}
                  />
                </td>
                <td className={styles.nameCell}>
                  <Link to={`/funds/${f.listingCode}`}>
                    <bdi>{pickLocalized(f.nameEn, f.nameAr, lang)}</bdi>
                  </Link>
                </td>
                <td>
                  <bdi>{pickLocalized(f.managerEn, f.managerAr, lang)}</bdi>
                </td>
                <td>{t(`enums.currency.${f.currency}`)}</td>
                <td>
                  {f.shariahCompliant === 'yes' ? (
                    <Badge variant="shariah">{t('enums.shariah.yes')}</Badge>
                  ) : f.shariahCompliant === 'no' ? (
                    <Badge>{t('enums.shariah.no')}</Badge>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
                <td>{t(`enums.objective.${f.objective}`)}</td>
                <td className={styles.num}>{formatNumber(f.navPerUnit, lang, 4)}</td>
                <td className={styles.num}>
                  <PercentValue points={f.ytdChangePct} />
                </td>
                <td className={styles.num}>
                  {qr === null ? <span className="muted">—</span> : <PercentValue points={qr} />}
                </td>
                <td className={styles.num}>{formatDate(f.valuationDate, lang)}</td>
                <td className={styles.num}>{formatCurrency(f.nav, lang, f.currency)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
