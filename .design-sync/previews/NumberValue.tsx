import { NumberValue } from 'saudi-funds';

const row = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: 24,
  minWidth: 220,
} as const;

export function FundMetrics() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={row}>
        <span style={{ color: 'var(--text-muted)' }}>NAV per unit</span>
        <NumberValue value={18.4231} fractionDigits={4} />
      </div>
      <div style={row}>
        <span style={{ color: 'var(--text-muted)' }}>Fund size (M)</span>
        <NumberValue value={3890.5} />
      </div>
      <div style={row}>
        <span style={{ color: 'var(--text-muted)' }}>Units outstanding</span>
        <NumberValue value={12480000} fractionDigits={0} />
      </div>
      <div style={row}>
        <span style={{ color: 'var(--text-muted)' }}>Expense ratio</span>
        <NumberValue value={null} />
      </div>
    </div>
  );
}

export function Precision() {
  return (
    <div style={{ display: 'flex', gap: 20, alignItems: 'baseline' }}>
      <NumberValue value={1234.5} fractionDigits={0} />
      <NumberValue value={1234.5} fractionDigits={2} />
      <NumberValue value={1234.5} fractionDigits={4} />
    </div>
  );
}
