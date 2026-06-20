import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Fund } from '@/types/fund';
import { useLang } from '@/i18n/useDirection';
import { pickLocalized } from '@/lib/localize';
import { formatCurrency, formatDate, formatNumber } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import styles from './detail.module.css';

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className={styles.stat}>
      <span className={styles.statLabel}>{label}</span>
      <span className={styles.statValue}>{value}</span>
    </div>
  );
}

export function FundHeader({
  fund,
  inCompare,
  onToggleCompare,
}: {
  fund: Fund;
  inCompare: boolean;
  onToggleCompare: () => void;
}) {
  const { t } = useTranslation();
  const lang = useLang();
  const aum = fund.fundSize?.aum ?? fund.nav;

  return (
    <header className={styles.header}>
      <div className={styles.headTop}>
        <div>
          <h1 className={styles.title}>
            <bdi>{pickLocalized(fund.nameEn, fund.nameAr, lang)}</bdi>
          </h1>
          <p className={styles.manager}>
            <bdi>{pickLocalized(fund.managerEn, fund.managerAr, lang)}</bdi>
          </p>
          <div className={styles.badges}>
            <Badge variant="accent">{t(`enums.assetClass.${fund.assetClass}`)}</Badge>
            <Badge>{t(`enums.exposure.${fund.exposure}`)}</Badge>
            <Badge>{t(`enums.objective.${fund.objective}`)}</Badge>
            {fund.shariahCompliant === 'yes' && (
              <Badge variant="shariah">{t('filters.shariah')}</Badge>
            )}
            <Badge>{t(`enums.currency.${fund.currency}`)}</Badge>
          </div>
        </div>
        <button
          type="button"
          className={`btn ${inCompare ? 'btn--ghost' : ''}`}
          onClick={onToggleCompare}
        >
          {inCompare ? `✓ ${t('detail.inCompare')}` : `+ ${t('detail.addToCompare')}`}
        </button>
      </div>

      <div className={styles.statGrid}>
        <Stat label={t('detail.navPerUnit')} value={<span className="tnum">{formatNumber(fund.navPerUnit, lang, 4)}</span>} />
        <Stat label={t('detail.aum')} value={<span className="tnum">{formatCurrency(aum, lang, fund.currency)}</span>} />
        <Stat
          label={t('detail.inception')}
          value={fund.inceptionDate ? formatDate(fund.inceptionDate, lang) : '—'}
        />
        <Stat label={t('detail.risk')} value={fund.riskLevel ?? '—'} />
        <Stat label={t('detail.valuationDate')} value={formatDate(fund.valuationDate, lang)} />
      </div>
    </header>
  );
}
