import { LanguageToggle } from 'saudi-funds';

// The toggle is white text/border on transparent (it lives in the navy nav),
// so place it on a navy backdrop to make the styling visible on the card.
export function OnNav() {
  return (
    <div
      style={{
        background: 'var(--grad-nav, #0b2942)',
        padding: '16px 20px',
        display: 'flex',
        justifyContent: 'flex-end',
        borderRadius: 8,
      }}
    >
      <LanguageToggle />
    </div>
  );
}
