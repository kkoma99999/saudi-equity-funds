/**
 * Decorative market-chrome data for the top index bar and the bottom stock
 * ticker. This is presentational only (mirrors the reference site's bars) and
 * is NOT the fund dataset. Values are representative static samples.
 */
export interface IndexTicker {
  symbol: string;
  value: number;
  changePct: number;
}

export interface StockTicker {
  symbol: string;
  price: number;
  changePct: number;
}

export const INDICES: IndexTicker[] = [
  { symbol: 'TASI', value: 11095.86, changePct: -0.08 },
  { symbol: 'MT30', value: 1479.43, changePct: -0.13 },
  { symbol: 'NomuC', value: 22983.83, changePct: -0.25 },
  { symbol: 'Sukuk', value: 913.16, changePct: -0.13 },
];

export const TICKER_STOCKS: StockTicker[] = [
  { symbol: 'SAUDI ARAMCO', price: 26.58, changePct: -1.12 },
  { symbol: 'SABIC', price: 55.5, changePct: -0.45 },
  { symbol: 'AL RAJHI', price: 96.4, changePct: 0.73 },
  { symbol: 'MAADEN', price: 62.4, changePct: 0.56 },
  { symbol: 'STC', price: 41.2, changePct: 0.29 },
  { symbol: 'SNB', price: 35.7, changePct: -0.18 },
  { symbol: 'ALINMA', price: 28.9, changePct: 1.02 },
  { symbol: 'JARIR', price: 16.34, changePct: 1.81 },
  { symbol: 'SASCO', price: 50.4, changePct: 0.3 },
  { symbol: 'SAUDI CEMENT', price: 33.42, changePct: 6.98 },
  { symbol: 'YANSAB', price: 30.48, changePct: 1.26 },
  { symbol: 'LUBEREF', price: 117.2, changePct: -4.72 },
];
