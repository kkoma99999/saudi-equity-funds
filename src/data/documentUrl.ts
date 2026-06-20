import type { Fund } from '@/types/fund';

const ORIGIN = 'https://www.saudiexchange.sa';

/**
 * Build a link to a fund's original document on the source site.
 *
 * Fact-sheet / statement / terms PDFs live at a predictable path keyed by the
 * fund's internalId (which differs from listingCode). When we have already
 * downloaded a copy (sampled funds), prefer the local copy stored under
 * /pdfs for reliable, session-free access; otherwise fall back to the source
 * URL captured during extraction.
 */
export function factSheetUrl(fund: Fund, lang: 'en' | 'ar'): string | null {
  if (fund.source) {
    const url = lang === 'ar' ? fund.source.factSheetUrlAr : fund.source.factSheetUrlEn;
    if (url) return absolutize(url);
  }
  return null;
}

function absolutize(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('/pdfs/')) return url; // local copy in public/
  return ORIGIN + (url.startsWith('/') ? url : `/${url}`);
}
