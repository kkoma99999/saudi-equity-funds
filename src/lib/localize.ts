import type { AppLanguage } from '@/i18n';

/** Pick the language-appropriate variant of a bilingual proper noun. */
export function pickLocalized(
  en: string | null | undefined,
  ar: string | null | undefined,
  lang: AppLanguage
): string {
  if (lang === 'ar') return (ar && ar.trim()) || en || '';
  return (en && en.trim()) || ar || '';
}
