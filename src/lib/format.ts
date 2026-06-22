/**
 * Centralized locale-aware formatting.
 *
 * Policy: numbers use LATIN digits in both locales (ar-SA-u-nu-latn) for
 * financial readability and consistent column alignment. Dates are Gregorian,
 * localized. All percent values in the data are stored as percent POINTS
 * (e.g. 8.4 means 8.4%), not fractions.
 */
import type { AppLanguage } from '@/i18n';

function localeTag(lang: AppLanguage): string {
  // Force Latin (Western) digits even for Arabic.
  return lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US';
}

/** Grouped number with fixed fraction digits. */
export function formatNumber(
  value: number | null | undefined,
  lang: AppLanguage,
  fractionDigits = 2
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return new Intl.NumberFormat(localeTag(lang), {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

/** Large currency-like figure (fund size / AUM), grouped, no decimals by default. */
export function formatCurrency(
  value: number | null | undefined,
  lang: AppLanguage,
  currency = 'SAR',
  fractionDigits = 0
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return new Intl.NumberFormat(localeTag(lang), {
    style: 'currency',
    currency,
    currencyDisplay: 'code',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

/** Compact currency for tight columns: "SAR 3.89B" / "SAR 194.81M". Latin digits. */
export function formatCompactCurrency(
  value: number | null | undefined,
  lang: AppLanguage,
  currency = 'SAR'
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const abs = Math.abs(value);
  const compact = (v: number) =>
    new Intl.NumberFormat(localeTag(lang), {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(v);
  if (abs >= 1e9) return `${currency} ${compact(value / 1e9)}B`;
  if (abs >= 1e6) return `${currency} ${compact(value / 1e6)}M`;
  return formatCurrency(value, lang, currency);
}

/** Percent points -> "+8.40%" / "-1.20%". Sign is explicit for changes. */
export function formatPercent(
  points: number | null | undefined,
  lang: AppLanguage,
  { sign = true, fractionDigits = 2 }: { sign?: boolean; fractionDigits?: number } = {}
): string {
  if (points === null || points === undefined || Number.isNaN(points)) return '—';
  const formatted = new Intl.NumberFormat(localeTag(lang), {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
    signDisplay: sign ? 'exceptZero' : 'auto',
  }).format(points);
  return `${formatted}%`;
}

/** Direction of a change value, for color classes. */
export function changeTone(value: number | null | undefined): 'up' | 'down' | 'flat' {
  if (value === null || value === undefined || Number.isNaN(value) || value === 0) return 'flat';
  return value > 0 ? 'up' : 'down';
}

/** ISO date -> localized Gregorian date. */
export function formatDate(iso: string | null | undefined, lang: AppLanguage): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(localeTag(lang), {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  }).format(d);
}

/** Quarter label, e.g. "Q1 2026". */
export function quarterLabel(quarter: number, year: number): string {
  return `Q${quarter} ${year}`;
}
