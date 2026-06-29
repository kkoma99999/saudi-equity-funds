import { PercentValue } from 'saudi-funds';

const row = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: 24,
  minWidth: 200,
} as const;

export function Returns() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={row}>
        <span style={{ color: 'var(--text-muted)' }}>1-year</span>
        <PercentValue points={7.82} />
      </div>
      <div style={row}>
        <span style={{ color: 'var(--text-muted)' }}>Quarter</span>
        <PercentValue points={-1.27} />
      </div>
      <div style={row}>
        <span style={{ color: 'var(--text-muted)' }}>YTD</span>
        <PercentValue points={0} />
      </div>
      <div style={row}>
        <span style={{ color: 'var(--text-muted)' }}>3-year</span>
        <PercentValue points={null} />
      </div>
    </div>
  );
}

export function SignVariants() {
  return (
    <div style={{ display: 'flex', gap: 20, alignItems: 'baseline' }}>
      <PercentValue points={12.5} />
      <PercentValue points={12.5} sign={false} />
      <PercentValue points={-3.4} fractionDigits={1} />
    </div>
  );
}
