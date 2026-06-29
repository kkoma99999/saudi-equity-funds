import { HorizontalBars } from 'saudi-funds';
import { barData } from './_fixtures';

// Top holdings by portfolio weight (default "%" unit).
export function TopHoldings() {
  return (
    <div style={{ width: 560 }}>
      <HorizontalBars data={barData} height={300} />
    </div>
  );
}

// Same chart with a non-percent unit suffix — fund AUM in SAR billions.
export function CustomUnit() {
  const aum = [
    { label: 'SNB Capital Saudi Equity', value: 6.12 },
    { label: 'Al Rajhi Saudi Equity', value: 3.89 },
    { label: 'Riyad Equity', value: 1.42 },
    { label: 'Alinma Saudi Equity', value: 0.97 },
    { label: 'Jadwa Saudi Equity', value: 0.74 },
  ];
  return (
    <div style={{ width: 560 }}>
      <HorizontalBars data={aum} height={240} unit="B" />
    </div>
  );
}
