import { HoldingsPanel } from 'saudi-funds';
import { holdings } from './_fixtures';

export function Top10() {
  return <HoldingsPanel holdings={holdings} />;
}
