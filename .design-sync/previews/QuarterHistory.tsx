import { QuarterHistory } from 'saudi-funds';
import { quarters } from './_fixtures';

export function SingleQuarter() {
  return <QuarterHistory quarters={[quarters[0]]} />;
}

export function MultiQuarter() {
  return <QuarterHistory quarters={quarters} />;
}
