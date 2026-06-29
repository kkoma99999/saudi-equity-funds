import { OverlapHoldings } from 'saudi-funds';
import { funds } from './_fixtures';

export function ThreeFunds() {
  return <OverlapHoldings funds={funds} />;
}
