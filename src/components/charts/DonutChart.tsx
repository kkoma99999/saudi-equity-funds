import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useLang } from '@/i18n/useDirection';
import { formatPercent } from '@/lib/format';
import { colorAt } from './palette';

export interface DonutDatum {
  label: string;
  value: number;
}

export function DonutChart({ data, height = 240 }: { data: DonutDatum[]; height?: number }) {
  const lang = useLang();
  if (data.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="label"
          innerRadius="55%"
          outerRadius="85%"
          paddingAngle={1}
          stroke="var(--surface)"
          isAnimationActive={false}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={colorAt(i)} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number, name: string) => [formatPercent(value, lang, { sign: false }), name]}
        />
        <Legend
          layout="vertical"
          align={lang === 'ar' ? 'left' : 'right'}
          verticalAlign="middle"
          iconType="circle"
          formatter={(value: string) => <span style={{ color: 'var(--text)' }}>{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
