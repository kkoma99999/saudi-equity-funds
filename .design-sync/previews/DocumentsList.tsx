import { DocumentsList } from 'saudi-funds';
import { fundRajhi } from './_fixtures';

export function FactSheets() {
  return <DocumentsList fund={fundRajhi} />;
}
