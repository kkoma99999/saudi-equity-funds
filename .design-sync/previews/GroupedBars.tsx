import { GroupedBars } from 'saudi-funds';
import { groupedData, groupedSeries } from './_fixtures';

// Compare three funds' returns across YTD / 1Y / 3Y periods.
export function ReturnsByPeriod() {
  return (
    <div style={{ width: 560 }}>
      <GroupedBars data={groupedData} series={groupedSeries} height={300} />
    </div>
  );
}

// Same data without the legend (e.g. a second chart sharing the first's series).
export function NoLegend() {
  return (
    <div style={{ width: 560 }}>
      <GroupedBars data={groupedData} series={groupedSeries} height={260} hideLegend />
    </div>
  );
}
