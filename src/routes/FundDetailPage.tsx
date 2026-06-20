import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { useFunds } from '@/data/useFunds';
import { useLang } from '@/i18n/useDirection';
import { pickLocalized } from '@/lib/localize';
import { useFundQuery } from '@/state/useFundQuery';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { FundHeader } from '@/components/detail/FundHeader';
import { PerformancePanel } from '@/components/detail/PerformancePanel';
import { QuarterHistory } from '@/components/detail/QuarterHistory';
import { DocumentsList } from '@/components/detail/DocumentsList';
import { EmptyState } from '@/components/ui/EmptyState';
import detail from '@/components/detail/detail.module.css';

export function FundDetailPage() {
  const { t } = useTranslation();
  const lang = useLang();
  const { listingCode = '' } = useParams();
  const state = useFunds();
  const { isComparing, toggleCompare } = useFundQuery();

  if (state.status === 'loading') {
    return (
      <div className="container page">
        <EmptyState title={t('common.loading')} icon="⏳" />
      </div>
    );
  }
  if (state.status === 'error') {
    return (
      <div className="container page">
        <EmptyState title="Error" icon="⚠️">
          {state.error}
        </EmptyState>
      </div>
    );
  }

  const fund = state.data.byCode.get(listingCode);
  if (!fund) {
    return (
      <div className="container page">
        <EmptyState title={t('detail.notFound')} icon="🔍">
          <Link to="/funds">{t('detail.back')}</Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <>
      <Breadcrumbs
        trail={[
          { label: t('breadcrumb.mutualFunds'), to: '/funds' },
          { label: pickLocalized(fund.nameEn, fund.nameAr, lang) },
        ]}
      />
      <div className="container page">
        <Link to="/funds" className={detail.backLink}>
          ← {t('detail.back')}
        </Link>

        <FundHeader
          fund={fund}
          inCompare={isComparing(fund.listingCode)}
          onToggleCompare={() => toggleCompare(fund.listingCode)}
        />

        <PerformancePanel fund={fund} />

        <div style={{ height: 'var(--sp-5)' }} />

        {fund.quarters && fund.quarters.length > 0 ? (
          <QuarterHistory quarters={fund.quarters} />
        ) : (
          <div className="card">
            <EmptyState title={t('detail.comingSoonTitle')} icon="🗂️">
              {t('detail.comingSoon')}
            </EmptyState>
          </div>
        )}

        <div style={{ height: 'var(--sp-5)' }} />
        <DocumentsList fund={fund} />
      </div>
    </>
  );
}
