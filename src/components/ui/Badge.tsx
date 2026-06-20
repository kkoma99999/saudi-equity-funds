import type { ReactNode } from 'react';

export function Badge({
  children,
  variant = 'default',
  title,
}: {
  children: ReactNode;
  variant?: 'default' | 'shariah' | 'accent';
  title?: string;
}) {
  const cls = variant === 'default' ? 'badge' : `badge badge--${variant}`;
  return (
    <span className={cls} title={title}>
      {children}
    </span>
  );
}
