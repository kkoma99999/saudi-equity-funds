import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import styles from './Layout.module.css';

export interface Crumb {
  label: ReactNode;
  to?: string;
}

export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  const { t } = useTranslation();
  const items: Crumb[] = [
    { label: t('breadcrumb.home'), to: '/funds' },
    { label: t('breadcrumb.markets') },
    { label: t('breadcrumb.funds') },
    ...trail,
  ];

  return (
    <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
      <div className="container">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <Fragment key={i}>
              {c.to && !last ? (
                <Link to={c.to} className={styles.crumbLink}>
                  {c.label}
                </Link>
              ) : (
                <span className={last ? styles.crumbCurrent : styles.crumb}>{c.label}</span>
              )}
              {!last && <span className={styles.crumbSep} aria-hidden>›</span>}
            </Fragment>
          );
        })}
      </div>
    </nav>
  );
}
