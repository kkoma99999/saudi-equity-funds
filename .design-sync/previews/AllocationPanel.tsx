import { AllocationPanel } from 'saudi-funds';
import { allocations } from './_fixtures';

export function Sectors() {
  return <AllocationPanel allocations={allocations} />;
}
