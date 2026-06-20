/**
 * Maps the Arabic listing values harvested from the source site into the stable
 * codes used by the data contract. Used by 01-normalize-listing.ts when the
 * real scrape runs. Manager names are mapped Arabic -> English where known;
 * unknown managers keep the Arabic string for managerEn (refine later).
 */
import type {
  AssetClass,
  Currency,
  FundExposure,
  FundObjective,
  ShariahCompliant,
} from '../../../src/types/fund';

export const ASSET_CLASS_AR: Record<string, AssetClass> = {
  أسهم: 'EQ',
  'صكوك/سندات': 'BOND',
  'أسواق النقد': 'MM',
  السلع: 'COMM',
  العقارات: 'RE',
  'متعدد الأصول': 'MULTI',
  'صندوق الصناديق الاستثمارية': 'FOF',
  متوازن: 'BAL',
  الأخرى: 'OTHER',
};

export const OBJECTIVE_AR: Record<string, FundObjective> = {
  'تنمية رأس المال': 'GROWTH',
  الدخل: 'INCOME',
  'المحافظة على رأس المال': 'PRESERVATION',
  'النمو والدخل': 'INCOME_GROWTH',
  'نمو و الدخل': 'INCOME_GROWTH',
};

export const EXPOSURE_AR: Record<string, FundExposure> = {
  محلي: 'LOCAL',
  دولي: 'INTL',
  'الخليج العربي': 'GCC',
  'الولايات المتحدة الأمريكية': 'US',
  أوروبا: 'EUROPE',
  'الدول العربية': 'ARAB',
  آسيا: 'ASIA',
};

export const CURRENCY_AR: Record<string, Currency> = {
  'ريال سعودي': 'SAR',
  'دولار أمريكي': 'USD',
  يورو: 'EUR',
  'جنيه استرليني': 'GBP',
  'ين ياباني': 'JPY',
};

export function shariahFromAr(value: string): ShariahCompliant {
  const v = value.trim();
  if (v === 'موافق الشريعة' || v === 'موافق للشريعة' || v === 'نعم') return 'yes';
  if (v === 'غير موافق' || v === 'لا') return 'no';
  return 'unspecified';
}

/** Arabic fund-manager name -> English. Extend as needed. */
export const MANAGER_AR_TO_EN: Record<string, string> = {
  'شركة البلاد للاستثمار': 'ALBILAD Investment Co',
  'الراجحي المالية': 'Al Rajhi Capital',
  'الخبير المالية': 'Al-Khabeer Capital',
  'الخير كابيتال السعودية': 'Al-Khair Capital Saudi Arabia',
  'مجموعة النفيعي للاستثمار': 'Al-Nefaie Investment Group',
  'شركة الإنماء للإستثمار': 'Alinma Investment Company',
  'جدوى للإستثمار': 'Jadwa Investment',
  'شركة دراية المالية': 'Derayah Financial',
  'شركة الرياض المالية': 'Riyad Capital',
  'شركة الأهلي المالية': 'SNB Capital',
  'شركة كامكو للاستثمار': 'KAMCO Invest',
  'عوده كابيتال': 'Audi Capital',
  'مورغان ستانلي السعودية': 'Morgan Stanley Saudi Arabia',
  'جي آي بي كابيتال': 'GIB Capital',
  'شركة سيكو المالية': 'SICO Capital',
  'بلوم للإستثمار السعودية': 'Blominvest Saudi Arabia',
  'بيت التمويل السعودي الكويتي': 'Saudi Kuwaiti Finance House',
  'شركة الإمارات دبي الوطني كابيتال السعودية': 'Emirates NBD Capital KSA',
  'السعودي الفرنسي كابيتال': 'Saudi Fransi Capital',
  'إتقان كابيتال': 'Itqan Capital',
  'الجزيرة للأسواق المالية': 'AlJazira Capital',
};

export function managerEnFromAr(ar: string): string {
  return MANAGER_AR_TO_EN[ar.trim()] ?? ar.trim();
}

/** Parse a localized number string like "343,771,041.89" or "-12.6" -> number|null. */
export function parseNumber(raw: string | null | undefined): number | null {
  if (raw === null || raw === undefined) return null;
  const cleaned = raw.replace(/[٫٬]/g, (m) => (m === '٫' ? '.' : ''));
  const normalized = cleaned.replace(/[^0-9.-]/g, '');
  if (normalized === '' || normalized === '-') return null;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

/** Extract the selectedFund/{code} listing code from a detail anchor href. */
export function listingCodeFromHref(href: string): string | null {
  const m = href.match(/selectedFund\/(\w+)/);
  return m ? m[1] : null;
}
