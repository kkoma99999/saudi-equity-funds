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
          <span className={styles.brandMark} aria-hidden />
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
