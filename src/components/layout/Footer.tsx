import { useTranslation } from 'react-i18next';
import styles from './Layout.module.css';

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className={styles.footer}>
      <div className="container">
        <p className={styles.disclaimer}>
          <span aria-hidden="true">⚠️</span>
          <span>{t('disclaimer.text')}</span>
        </p>
      </div>
    </footer>
  );
}
