import type { ReactNode } from 'react';
import styles from './TickerStrip.module.css';

/**
 * Seamless horizontal marquee. Renders its children twice so the loop is
 * continuous. Direction-agnostic: it scrolls toward the inline-start edge.
 */
export function TickerStrip({
  children,
  durationSec = 40,
  className,
}: {
  children: ReactNode;
  durationSec?: number;
  className?: string;
}) {
  return (
    <div className={`${styles.viewport} ${className ?? ''}`} aria-hidden>
      <div className={styles.track} style={{ animationDuration: `${durationSec}s` }}>
        <div className={styles.group}>{children}</div>
        <div className={styles.group}>{children}</div>
      </div>
    </div>
  );
}
