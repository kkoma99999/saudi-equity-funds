import { Badge } from 'saudi-funds';

export function Default() {
  return <Badge>Local Equity</Badge>;
}

export function Accent() {
  return <Badge variant="accent">Shariah-compliant</Badge>;
}

export function InContext() {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
      <Badge variant="accent">Equity</Badge>
      <Badge>Local</Badge>
      <Badge>Growth</Badge>
      <Badge>SAR</Badge>
    </div>
  );
}
