import { DonutChart } from 'saudi-funds';
import { donutData } from './_fixtures';

// Sector allocation of a Saudi equity fund.
export function SectorAllocation() {
  return (
    <div style={{ width: 560 }}>
      <DonutChart data={donutData} height={280} />
    </div>
  );
}

// A simpler two-slice breakdown — equities vs. cash.
export function AssetMix() {
  const assets = [
    { label: 'Equities', value: 94.2 },
    { label: 'Cash & Equivalents', value: 5.8 },
  ];
  return (
    <div style={{ width: 560 }}>
      <DonutChart data={assets} height={240} />
    </div>
  );
}
