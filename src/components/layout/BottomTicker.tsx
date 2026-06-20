import { useLang } from '@/i18n/useDirection';
import { TICKER_STOCKS } from '@/data/marketChrome';
import { changeTone, formatNumber, formatPercent } from '@/lib/format';
import { TickerStrip } from './TickerStrip';
import styles from './Layout.module.css';

export function BottomTicker() {
  const lang = useLang();
  return (
    <div className={styles.bottomTicker}>
      <TickerStrip durationSec={50}>
        {TICKER_STOCKS.map((s) => {
          const tone = changeTone(s.changePct);
          return (
            <span key={s.symbol} className={styles.tickerItem}>
              <span className={styles.tickerSymbol}>{s.symbol}</span>
              <span className="tnum">{formatNumber(s.price, lang)}</span>
              <span className={`tnum ${styles[`tone_${tone}`]}`}>
                {formatPercent(s.changePct, lang)}
              </span>
            </span>
          );
        })}
      </TickerStrip>
    </div>
  );
}
