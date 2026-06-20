import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { directionFor, useLang } from '@/i18n/useDirection';
import { formatPercent } from '@/lib/format';
import { colorAt } from './palette';

export interface TrendPoint {
  label: string;
  value: number | null;
}

/** Line chart of a single percent-series across labelled periods (e.g. quarters). */
export function TrendLine({ data, height = 240 }: { data: TrendPoint[]; height?: number }) {
  const lang = useLang();
  const rtl = directionFor(lang) === 'rtl';
  if (data.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 16, bottom: 4, left: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" />
        <XAxis dataKey="label" reversed={rtl} tick={{ fill: 'var(--text)', fontSize: 12 }} />
        <YAxis
          orientation={rtl ? 'right' : 'left'}
          tickFormatter={(v: number) => `${v}%`}
          tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
        />
        <ReferenceLine y={0} stroke="var(--border-strong)" />
        <Tooltip formatter={(v: number) => formatPercent(v, lang)} />
        <Line
          type="monotone"
          dataKey="value"
          stroke={colorAt(0)}
          strokeWidth={2}
          dot={{ r: 3 }}
          connectNulls
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
