import { FundTable } from 'saudi-funds';
import { funds, noop } from './_fixtures';

export function Default() {
  return (
    <FundTable
      rows={funds}
      sort={[{ id: 'name', desc: false }]}
      onToggleSort={noop}
      compareIds={[]}
      onToggleCompare={noop}
    />
  );
}

export function WithCompareSelected() {
  return (
    <FundTable
      rows={funds}
      sort={[{ id: 'ytdChange', desc: true }]}
      onToggleSort={noop}
      compareIds={['1010']}
      onToggleCompare={noop}
    />
  );
}
