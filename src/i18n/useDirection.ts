import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { baseLanguage, type AppLanguage } from './index';

export type Direction = 'ltr' | 'rtl';

export function directionFor(lng: string | undefined): Direction {
  return baseLanguage(lng) === 'ar' ? 'rtl' : 'ltr';
}

/**
 * Keeps <html lang>/<html dir> in sync with the active i18next language,
 * and returns the current base language + direction for component use.
 */
export function useDirection(): { lang: AppLanguage; dir: Direction } {
  const lang = useLang();
  const dir = directionFor(lang);

  useEffect(() => {
    const el = document.documentElement;
    el.lang = lang;
    el.dir = dir;
  }, [lang, dir]);

  return { lang, dir };
}

/** Current base language without the html-attribute side effect. */
export function useLang(): AppLanguage {
  const { i18n } = useTranslation();
  return baseLanguage(i18n.resolvedLanguage ?? i18n.language);
}
