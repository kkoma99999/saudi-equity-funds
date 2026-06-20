import { Outlet } from 'react-router-dom';
import { useDirection } from '@/i18n/useDirection';
import { SlateNav } from './SlateNav';
import { BottomTicker } from './BottomTicker';
import styles from './Layout.module.css';

export function AppLayout() {
  // Single owner of the html lang/dir side effect for the whole app.
  useDirection();

  return (
    <>
      <SlateNav />
      <main className={styles.main}>
        <Outlet />
      </main>
      <BottomTicker />
    </>
  );
}
