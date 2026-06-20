import { useTranslation } from 'react-i18next';
import type { Fund } from '@/types/fund';
import { factSheetUrl } from '@/data/documentUrl';
import styles from './detail.module.css';

export function DocumentsList({ fund }: { fund: Fund }) {
  const { t } = useTranslation();
  const en = factSheetUrl(fund, 'en');
  const ar = factSheetUrl(fund, 'ar');
  if (!en && !ar) return null;

  return (
    <section className="card">
      <div className="card__head">
        <span className="card__title">{t('detail.documents')}</span>
      </div>
      <div className="card__body">
        <ul className={styles.docList}>
          {en && (
            <li>
              <a href={en} target="_blank" rel="noreferrer noopener">
                📄 {t('detail.viewFactSheet')}
              </a>
            </li>
          )}
          {ar && (
            <li>
              <a href={ar} target="_blank" rel="noreferrer noopener">
                📄 {t('detail.viewFactSheetAr')}
              </a>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
