import { useLang } from '@/i18n/useDirection';
import { changeTone, formatNumber, formatPercent } from '@/lib/format';

/** A signed percent change with up/down/flat coloring. */
export function PercentValue({
  points,
  fractionDigits = 2,
  sign = true,
}: {
  points: number | null | undefined;
  fractionDigits?: number;
  sign?: boolean;
}) {
  const lang = useLang();
  const tone = changeTone(points);
  return (
    <span className={`tnum val-${tone}`}>
      {formatPercent(points, lang, { sign, fractionDigits })}
    </span>
  );
}

/** A plain grouped number. */
export function NumberValue({
  value,
  fractionDigits = 2,
}: {
  value: number | null | undefined;
  fractionDigits?: number;
}) {
  const lang = useLang();
  return <span className="tnum">{formatNumber(value, lang, fractionDigits)}</span>;
}
