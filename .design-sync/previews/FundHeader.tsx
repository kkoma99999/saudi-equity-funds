import { FundHeader } from 'saudi-funds';
import { fundRajhi, noop } from './_fixtures';

export function Default() {
  return <FundHeader fund={fundRajhi} inCompare={false} onToggleCompare={noop} />;
}

export function InCompare() {
  return <FundHeader fund={fundRajhi} inCompare={true} onToggleCompare={noop} />;
}
