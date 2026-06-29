import { TrendLine } from 'saudi-funds';
import { trendData } from './_fixtures';

// Quarterly returns trend (crosses the zero reference line).
export function QuarterlyReturns() {
  return (
    <div style={{ width: 560 }}>
      <TrendLine data={trendData} height={260} />
    </div>
  );
}

// A longer NAV-return series with a gap that connectNulls bridges.
export function WithGap() {
  const data = [
    { label: 'Q1 2025', value: 1.8 },
    { label: 'Q2 2025', value: 2.1 },
    { label: 'Q3 2025', value: null },
    { label: 'Q4 2025', value: 4.05 },
    { label: 'Q1 2026', value: 3.21 },
  ];
  return (
    <div style={{ width: 560 }}>
      <TrendLine data={data} height={260} />
    </div>
  );
}
