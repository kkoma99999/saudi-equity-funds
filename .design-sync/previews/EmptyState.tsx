import { EmptyState } from 'saudi-funds';

export function NoResults() {
  return (
    <EmptyState title="No funds match your filters" icon="🔍">
      Try clearing the asset class or Shariah filter to see more results.
    </EmptyState>
  );
}

export function NoHoldings() {
  return (
    <EmptyState title="Holdings not disclosed" icon="📄">
      This fund's latest fact sheet did not publish a portfolio breakdown.
    </EmptyState>
  );
}

export function TitleOnly() {
  return <EmptyState title="Select a fund to compare" />;
}
