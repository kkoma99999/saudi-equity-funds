import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';
import { LanguageToggle } from './LanguageToggle';
import styles from './Layout.module.css';

export function SlateNav() {
  const { t } = useTranslation();

  return (
    <header className={styles.nav}>
      <div className={`container ${styles.navInner}`}>
        <NavLink to="/funds" className={styles.brand}>
          <span className={styles.brandMark} aria-hidden>
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="13" width="3.6" height="8" rx="1.2" fill="var(--teal-300)" />
              <rect x="9.2" y="8" width="3.6" height="13" rx="1.2" fill="var(--teal)" />
              <rect x="15.4" y="3.5" width="3.6" height="17.5" rx="1.2" fill="var(--gold)" />
              <path
                d="M3 11.5 L10 8 L16 9.5 L21 3.5"
                stroke="#ffffff"
                strokeOpacity="0.85"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className={styles.brandText}>{t('app.brand')}</span>
        </NavLink>

        <nav className={styles.menu} aria-label={t('nav.markets')}>
          <NavLink
            to="/funds"
            className={({ isActive }) => (isActive ? `${styles.menuItem} ${styles.menuItemActive}` : styles.menuItem)}
          >
            {t('nav.funds')}
          </NavLink>
          <NavLink
            to="/best"
            className={({ isActive }) => (isActive ? `${styles.menuItem} ${styles.menuItemActive}` : styles.menuItem)}
          >
            {t('nav.best')}
          </NavLink>
          <NavLink
            to="/compare"
            className={({ isActive }) => (isActive ? `${styles.menuItem} ${styles.menuItemActive}` : styles.menuItem)}
          >
            {t('nav.compare')}
          </NavLink>
          <LanguageToggle />
        </nav>
      </div>
    </header>
  );
}
