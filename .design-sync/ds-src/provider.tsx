import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n';

/**
 * Wraps any design-system component with the contexts it expects at runtime:
 *  - the i18n instance (react-i18next) so `useTranslation` / `useLang` resolve,
 *  - a router (react-router-dom) so `NavLink` / `Link` / `useNavigate` /
 *    `useSearchParams` / `<Outlet/>` work.
 *
 * The components are authored for the app's real providers; this is the minimal
 * equivalent used when rendering a component in isolation (preview cards, and
 * any design built from this library on claude.ai/design).
 */
export function DesignSystemProvider({ children }: { children: ReactNode }) {
  return (
    <I18nextProvider i18n={i18n}>
      <MemoryRouter>{children}</MemoryRouter>
    </I18nextProvider>
  );
}
