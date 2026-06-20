import { useTranslation } from 'react-i18next';
import { useLang } from '@/i18n/useDirection';
import styles from './Layout.module.css';

export function LanguageToggle() {
  const { t, i18n } = useTranslation();
  const lang = useLang();
  const next = lang === 'ar' ? 'en' : 'ar';

  return (
    <button
      type="button"
      className={styles.langToggle}
      onClick={() => void i18n.changeLanguage(next)}
      aria-label={t('lang.label')}
      lang={next}
    >
      {t('lang.toggle')}
    </button>
  );
}
