import { CompareTable } from 'saudi-funds';
import { funds, noop } from './_fixtures';

export function ThreeFunds() {
  return <CompareTable funds={funds} onRemove={noop} />;
}
