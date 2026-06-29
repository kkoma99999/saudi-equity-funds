// Shared, realistic fixtures for the design-sync preview cards.
// Saudi local-equity funds + blue-chip holdings, so BrandLogo monograms,
// tables, and charts all render with believable data. Not uploaded — only the
// compiled _preview/<Name>.js cards are. Plain objects (esbuild strips types).

export const holdings = [
  { nameEn: 'Saudi Aramco', nameAr: 'أرامكو السعودية', weightPct: 9.1 },
  { nameEn: 'Al Rajhi Bank', nameAr: 'مصرف الراجحي', weightPct: 8.4 },
  { nameEn: 'SABIC', nameAr: 'سابك', weightPct: 7.2 },
  { nameEn: 'Saudi National Bank', nameAr: 'البنك الأهلي السعودي', weightPct: 6.5 },
  { nameEn: 'Saudi Telecom Company', nameAr: 'الاتصالات السعودية', weightPct: 5.8 },
  { nameEn: 'ACWA Power', nameAr: 'أكوا باور', weightPct: 4.9 },
  { nameEn: "Ma'aden", nameAr: 'معادن', weightPct: 4.1 },
  { nameEn: 'Almarai', nameAr: 'المراعي', weightPct: 3.6 },
  { nameEn: 'Dr. Sulaiman Al Habib', nameAr: 'سليمان الحبيب', weightPct: 3.2, estimated: true },
  { nameEn: 'Jarir Marketing', nameAr: 'جرير', weightPct: 2.7 },
  { nameEn: 'Elm Company', nameAr: 'علم', weightPct: 2.1 },
];

export const allocations = {
  bySector: [
    { labelEn: 'Banks', labelAr: 'البنوك', pct: 31.4 },
    { labelEn: 'Materials', labelAr: 'المواد الأساسية', pct: 22.8 },
    { labelEn: 'Energy', labelAr: 'الطاقة', pct: 14.2 },
    { labelEn: 'Telecom', labelAr: 'الاتصالات', pct: 9.6 },
    { labelEn: 'Healthcare', labelAr: 'الرعاية الصحية', pct: 7.1 },
    { labelEn: 'Consumer Staples', labelAr: 'السلع الاستهلاكية', pct: 6.3 },
    { labelEn: 'Utilities', labelAr: 'المرافق', pct: 4.9 },
    { labelEn: 'Other', labelAr: 'أخرى', pct: 3.7 },
  ],
  byAsset: [
    { labelEn: 'Equities', labelAr: 'الأسهم', pct: 94.2 },
    { labelEn: 'Cash & Equivalents', labelAr: 'النقد وما في حكمه', pct: 5.8 },
  ],
  byGeography: [
    { labelEn: 'Saudi Arabia', labelAr: 'السعودية', pct: 88.0 },
    { labelEn: 'GCC', labelAr: 'دول الخليج', pct: 9.5 },
    { labelEn: 'Cash', labelAr: 'النقد', pct: 2.5 },
  ],
};

const holdings2 = [
  { nameEn: 'Al Rajhi Bank', nameAr: 'مصرف الراجحي', weightPct: 8.1 },
  { nameEn: 'Saudi Aramco', nameAr: 'أرامكو السعودية', weightPct: 7.9 },
  { nameEn: 'SABIC', nameAr: 'سابك', weightPct: 6.8 },
  { nameEn: 'Saudi National Bank', nameAr: 'البنك الأهلي السعودي', weightPct: 6.0 },
  { nameEn: 'ACWA Power', nameAr: 'أكوا باور', weightPct: 4.4 },
];

export const quarters = [
  {
    quarter: 1, year: 2026, asOf: '2026-03-31',
    returnPct: 3.21, ytdPct: 7.82, oneYearPct: 14.6, threeYearPct: 38.2,
    sinceInceptionPct: 142.7, navPerUnit: 18.4231,
    holdings, allocations, fundSize: { aum: 3890000000, currency: 'SAR' },
  },
  {
    quarter: 4, year: 2025, asOf: '2025-12-31',
    returnPct: 4.05, ytdPct: 11.3, oneYearPct: 11.3, threeYearPct: 33.9,
    sinceInceptionPct: 135.1, navPerUnit: 17.8412,
    holdings: holdings2, allocations, fundSize: { aum: 3710000000, currency: 'SAR' },
  },
  {
    quarter: 3, year: 2025, asOf: '2025-09-30',
    returnPct: -1.42, ytdPct: 6.9, oneYearPct: 8.7, threeYearPct: 29.4,
    sinceInceptionPct: 126.0, navPerUnit: 17.1338,
    holdings: holdings2, allocations, fundSize: { aum: 3550000000, currency: 'SAR' },
  },
];

export const fundRajhi = {
  listingCode: '1010', internalId: '12101',
  nameEn: 'Al Rajhi Saudi Equity Fund', nameAr: 'صندوق الراجحي للأسهم السعودية',
  managerEn: 'Al Rajhi Capital', managerAr: 'الراجحي المالية',
  currency: 'SAR', shariahCompliant: 'yes', assetClass: 'EQ',
  objective: 'GROWTH', exposure: 'LOCAL', riskLevel: 4, inceptionDate: '2010-03-15',
  navPerUnit: 18.4231, ytdChangePct: 7.82, nav: 3890000000, valuationDate: '2026-03-31',
  fundSize: { aum: 3890000000, currency: 'SAR' },
  performance: {
    latestQuarterReturnPct: 3.21, ytdPct: 7.82, oneYearPct: 14.6,
    threeYearPct: 38.2, sinceInceptionPct: 142.7, asOfQuarter: 1, asOfYear: 2026,
  },
  holdings, allocations,
  source: {
    factSheetUrlEn: 'https://www.saudiexchange.sa/factsheets/1010-en.pdf',
    factSheetUrlAr: 'https://www.saudiexchange.sa/factsheets/1010-ar.pdf',
    asOf: '2026-03-31', extractedBy: 'claude-read', extractedAt: '2026-04-02',
  },
  quarters,
};

export const fundSnb = {
  listingCode: '1180', internalId: '13118',
  nameEn: 'SNB Capital Saudi Equity Fund', nameAr: 'صندوق الأهلي للأسهم السعودية',
  managerEn: 'SNB Capital', managerAr: 'الأهلي المالية',
  currency: 'SAR', shariahCompliant: 'yes', assetClass: 'EQ',
  objective: 'INCOME_GROWTH', exposure: 'LOCAL', riskLevel: 4, inceptionDate: '2006-06-01',
  navPerUnit: 24.7719, ytdChangePct: 5.41, nav: 6120000000, valuationDate: '2026-03-31',
  fundSize: { aum: 6120000000, currency: 'SAR' },
  performance: {
    latestQuarterReturnPct: 2.18, ytdPct: 5.41, oneYearPct: 11.9,
    threeYearPct: 31.5, sinceInceptionPct: 198.4, asOfQuarter: 1, asOfYear: 2026,
  },
  holdings: holdings2, allocations,
  source: {
    factSheetUrlEn: 'https://www.saudiexchange.sa/factsheets/1180-en.pdf',
    asOf: '2026-03-31', extractedBy: 'claude-api', extractedAt: '2026-04-02',
  },
  quarters: null,
};

export const fundRiyad = {
  listingCode: '1140', internalId: '14114',
  nameEn: 'Riyad Equity Fund', nameAr: 'صندوق الرياض للأسهم',
  managerEn: 'Riyad Capital', managerAr: 'الرياض المالية',
  currency: 'SAR', shariahCompliant: 'no', assetClass: 'EQ',
  objective: 'GROWTH', exposure: 'LOCAL', riskLevel: 5, inceptionDate: '2008-01-20',
  navPerUnit: 31.0042, ytdChangePct: -1.27, nav: 1420000000, valuationDate: '2026-03-31',
  fundSize: { aum: 1420000000, currency: 'SAR' },
  performance: {
    latestQuarterReturnPct: -0.94, ytdPct: -1.27, oneYearPct: 9.2,
    threeYearPct: 26.8, sinceInceptionPct: 88.6, asOfQuarter: 1, asOfYear: 2026,
  },
  holdings: [
    { nameEn: 'Saudi Aramco', nameAr: 'أرامكو السعودية', weightPct: 8.7 },
    { nameEn: 'SABIC', nameAr: 'سابك', weightPct: 7.0 },
    { nameEn: 'Al Rajhi Bank', nameAr: 'مصرف الراجحي', weightPct: 6.2 },
    { nameEn: 'Saudi Telecom Company', nameAr: 'الاتصالات السعودية', weightPct: 5.1 },
    { nameEn: 'Mobily', nameAr: 'موبايلي', weightPct: 3.4 },
  ],
  allocations,
  source: null,
  quarters: null,
};

export const funds = [fundRajhi, fundSnb, fundRiyad];

// ---- chart fixtures ----
export const barData = holdings.slice(0, 8).map((h) => ({ label: h.nameEn, value: h.weightPct }));

export const donutData = allocations.bySector.map((s) => ({ label: s.labelEn, value: s.pct }));

export const trendData = [
  { label: 'Q2 2025', value: 2.1 },
  { label: 'Q3 2025', value: -1.42 },
  { label: 'Q4 2025', value: 4.05 },
  { label: 'Q1 2026', value: 3.21 },
];

export const groupedData = [
  { period: 'YTD', rajhi: 7.82, snb: 5.41, riyad: -1.27 },
  { period: '1Y', rajhi: 14.6, snb: 11.9, riyad: 9.2 },
  { period: '3Y', rajhi: 38.2, snb: 31.5, riyad: 26.8 },
];
export const groupedSeries = [
  { key: 'rajhi', name: 'Al Rajhi Saudi Equity' },
  { key: 'snb', name: 'SNB Capital Saudi Equity' },
  { key: 'riyad', name: 'Riyad Equity' },
];

export const crumbs = [{ label: 'Al Rajhi Saudi Equity Fund' }];

export const noop = () => {};
