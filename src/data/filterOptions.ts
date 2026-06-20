import type {
  AssetClass,
  Currency,
  FundExposure,
  FundObjective,
  ShariahCompliant,
} from '@/types/fund';

/**
 * Fixed scope of the dataset. Asset Class and Exposure are pinned (Equity +
 * Local) and shown as disabled controls in the filter bar, matching the
 * reference screenshot. The interactive filters are below.
 */
export const FIXED_SCOPE = {
  assetClass: 'EQ' as AssetClass,
  exposure: 'LOCAL' as FundExposure,
};

/** Interactive filter option codes (labels resolved via i18n enums.*). */
export const OBJECTIVE_OPTIONS: FundObjective[] = [
  'GROWTH',
  'INCOME',
  'PRESERVATION',
  'INCOME_GROWTH',
];

export const SHARIAH_OPTIONS: ShariahCompliant[] = ['yes', 'no'];

export const CURRENCY_OPTIONS: Currency[] = ['SAR', 'USD', 'EUR', 'GBP', 'JPY'];

/** Full enumerations (used for the disabled "fixed scope" selects). */
export const ASSET_CLASS_OPTIONS: AssetClass[] = [
  'EQ',
  'BOND',
  'MM',
  'COMM',
  'RE',
  'MULTI',
  'FOF',
  'BAL',
  'OTHER',
];

export const EXPOSURE_OPTIONS: FundExposure[] = [
  'LOCAL',
  'INTL',
  'GCC',
  'US',
  'EUROPE',
  'ARAB',
  'ASIA',
];
