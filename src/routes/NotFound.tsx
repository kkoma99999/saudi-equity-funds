import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/ui/EmptyState';

export function NotFound() {
  const { t } = useTranslation();
  return (
    <div className="container page">
      <EmptyState title="404" icon="🧭">
        <Link to="/funds">{t('compare.goToFunds')}</Link>
      </EmptyState>
    </div>
  );
}
