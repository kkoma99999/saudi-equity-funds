import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { directionFor, useLang } from '@/i18n/useDirection';
import { formatPercent } from '@/lib/format';
import { colorAt } from './palette';

export interface BarDatum {
  label: string;
  value: number;
}

/** Horizontal bars, one per category (used for top-10 holdings weights). */
export function HorizontalBars({
  data,
  height,
  unit = '%',
}: {
  data: BarDatum[];
  height?: number;
  unit?: string;
}) {
  const lang = useLang();
  const rtl = directionFor(lang) === 'rtl';
  const h = height ?? Math.max(160, data.length * 34 + 24);

  return (
    <ResponsiveContainer width="100%" height={h}>
      <BarChart layout="vertical" data={data} margin={{ top: 4, right: 16, bottom: 4, left: 16 }}>
        <CartesianGrid horizontal={false} stroke="var(--border)" />
        <XAxis
          type="number"
          reversed={rtl}
          tickFormatter={(v: number) => `${v}${unit}`}
          tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
        />
        <YAxis
          type="category"
          dataKey="label"
          orientation={rtl ? 'right' : 'left'}
          width={150}
          tick={{ fill: 'var(--text)', fontSize: 12 }}
        />
        <Tooltip formatter={(v: number) => `${v}${unit}`} cursor={{ fill: 'var(--surface-sunken)' }} />
        <Bar dataKey="value" radius={3} isAnimationActive={false}>
          {data.map((_, i) => (
            <Cell key={i} fill={colorAt(i)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Grouped vertical bars: categories on X, one series per key (compare returns). */
export function GroupedBars({
  data,
  series,
  height = 280,
  hideLegend = false,
  hideXAxis = false,
}: {
  data: Array<Record<string, string | number | null>>;
  series: Array<{ key: string; name: string; color?: string }>;
  height?: number;
  /** Suppress the legend (e.g. a second chart that shares the first chart's series). */
  hideLegend?: boolean;
  /** Suppress the X-axis category labels (e.g. a single-category chart already titled above). */
  hideXAxis?: boolean;
}) {
  const lang = useLang();
  const rtl = directionFor(lang) === 'rtl';

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" />
        <XAxis
          dataKey="period"
          reversed={rtl}
          hide={hideXAxis}
          tick={{ fill: 'var(--text)', fontSize: 12 }}
        />
        <YAxis
          orientation={rtl ? 'right' : 'left'}
          tickFormatter={(v: number) => `${v}%`}
          tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
        />
        <Tooltip formatter={(v: number) => formatPercent(v, lang)} cursor={{ fill: 'var(--surface-sunken)' }} />
        {!hideLegend && <Legend />}
        {series.map((s, i) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            name={s.name}
            fill={s.color ?? colorAt(i)}
            maxBarSize={64}
            radius={2}
            isAnimationActive={false}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
