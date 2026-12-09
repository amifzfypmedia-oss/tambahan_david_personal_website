export interface LiveUsStockItem {
  symbol: string;
  ticker: string;
  name: string;
  sector: string;
  exchange: string;
  priceUsd: number;
  change1D: number;
  change1DPct: number;
  change1WPct: number;
  change1MPct: number;
  avgPrice1M: number;
  priceVsAvgPct: number;
  dayHigh: number;
  dayLow: number;
  volume: number;
  marketTime: string;
}

export interface LiveGlobalIndexItem {
  symbol: string;
  code: string;
  name: string;
  region: string;
  category: 'MSCI' | 'US' | 'BOND';
  price: number;
  change1D: number;
  change1DPct: number;
  change1WPct: number;
  change1MPct: number;
  avgPrice1M: number;
  priceVsAvgPct: number;
  marketTime: string;
}

export type BandarmologyStatus =
  | 'Big Accumulation'
  | 'Accumulation'
  | 'Neutral'
  | 'Distribution'
  | 'Big Distribution';

export interface IdxFundamentalAndBandar {
  ticker: string;
  eps: number; // Annualized EPS (Rp) for live PER calc
  bvps: number; // Book Value per Share (Rp) for live PBV calc
  avg5yPer: number;
  avg5yPbv: number;
  der: number; // Debt-to-Equity Ratio (x)
  debtToAssetPct: number; // Total Liabilities / Total Assets (%)
  roe: number; // %
  divYield: number; // %
  // Bandarmology 1 Bulan Terakhir (30 hari bursa terakhir, Rp Miliar)
  bandar1M: {
    inflowB: number; // Total nilai beli/masuk institusi & broker besar (Rp Miliar)
    outflowB: number; // Total nilai jual/keluar institusi & broker besar (Rp Miliar)
    netFlowB: number; // Selisih Masuk - Keluar (Rp Miliar)
    status: BandarmologyStatus;
    avgBandarPrice: number; // Estimasi harga rata-rata akumulasi/distribusi broker top 1M
    topBuyBrokers: string; // Kode broker pembeli utama (Stockbit Broker Summary)
    topSellBrokers: string; // Kode broker penjual utama
  };
}

export interface UsFundamentalProfile {
  ticker: string;
  epsUsd: number;
  bvpsUsd: number;
  avg5yPer: number;
  der: number; // Debt-to-Equity Ratio (x)
  debtToAssetPct: number; // Total Liabilities / Total Assets (%)
  roe: number; // %
  divYield: number; // %
  marketCapUsd: string;
}

export interface BondInstrumentItem {
  code: string;
  name: string;
  type: 'SBN Fixed Rate (FR)' | 'SBSN Syariah (PBS)' | 'SBN Ritel (ORI/SR/ST)';
  couponPct: number;
  yieldYtmPct: number;
  indicativePrice: number;
  tenorYears: number;
  maturityDate: string;
  riskProfile: 'Rendah (Dijamin UU)' | 'Rendah-Menengah';
  platform: 'Bibit';
  platformUrl: string;
  note: string;
}

export interface MsciConstituentItem {
  ticker: string;
  name: string;
  tier: 'MSCI Indonesia Standard' | 'MSCI Indonesia Small Cap';
  weightPct: number;
  sector: string;
  status: 'Core Constituent' | 'Rebalancing Watch' | 'Recent Inclusion';
  note: string;
}

// Fundamental + DER + Debt-to-Asset + 1-Month Bandarmology (Inflow/Outflow) for all 17 IDX movers
// Catatan: Untuk emiten perbankan, DER & Debt/Asset mencakup Dana Pihak Ketiga (DPK) sesuai standar neraca bank.
export const IDX_FUNDAMENTALS_MAP: Record<string, IdxFundamentalAndBandar> = {
  BBCA: {
    ticker: 'BBCA',
    eps: 452,
    bvps: 2130,
    avg5yPer: 23.1,
    avg5yPbv: 4.55,
    der: 4.82,
    debtToAssetPct: 82.8,
    roe: 21.4,
    divYield: 2.85,
    bandar1M: {
      inflowB: 4820,
      outflowB: 6740,
      netFlowB: -1920,
      status: 'Distribution',
      avgBandarPrice: 6150,
      topBuyBrokers: 'AK, ZP, CC',
      topSellBrokers: 'BK, YU, RX',
    },
  },
  BBRI: {
    ticker: 'BBRI',
    eps: 391,
    bvps: 2105,
    avg5yPer: 14.5,
    avg5yPbv: 2.42,
    der: 5.15,
    debtToAssetPct: 83.7,
    roe: 18.9,
    divYield: 6.85,
    bandar1M: {
      inflowB: 5310,
      outflowB: 8760,
      netFlowB: -3450,
      status: 'Big Distribution',
      avgBandarPrice: 4320,
      topBuyBrokers: 'XL, CC, PD',
      topSellBrokers: 'BK, AK, ZP',
    },
  },
  BMRI: {
    ticker: 'BMRI',
    eps: 605,
    bvps: 2940,
    avg5yPer: 11.8,
    avg5yPbv: 2.15,
    der: 6.45,
    debtToAssetPct: 86.5,
    roe: 20.6,
    divYield: 5.4,
    bandar1M: {
      inflowB: 3680,
      outflowB: 4860,
      netFlowB: -1180,
      status: 'Distribution',
      avgBandarPrice: 4050,
      topBuyBrokers: 'YU, OD, CC',
      topSellBrokers: 'BK, ZP, AK',
    },
  },
  BBNI: {
    ticker: 'BBNI',
    eps: 575,
    bvps: 4210,
    avg5yPer: 10.2,
    avg5yPbv: 1.28,
    der: 5.98,
    debtToAssetPct: 85.7,
    roe: 14.2,
    divYield: 5.8,
    bandar1M: {
      inflowB: 1640,
      outflowB: 1990,
      netFlowB: -350,
      status: 'Neutral',
      avgBandarPrice: 4280,
      topBuyBrokers: 'AK, CC, NI',
      topSellBrokers: 'BK, RX, KZ',
    },
  },
  TLKM: {
    ticker: 'TLKM',
    eps: 241,
    bvps: 1435,
    avg5yPer: 14.6,
    avg5yPbv: 2.55,
    der: 0.92,
    debtToAssetPct: 47.9,
    roe: 17.2,
    divYield: 6.25,
    bandar1M: {
      inflowB: 2890,
      outflowB: 2245,
      netFlowB: 645,
      status: 'Big Accumulation',
      avgBandarPrice: 2810,
      topBuyBrokers: 'AK, BK, ZP',
      topSellBrokers: 'XL, YP, PD',
    },
  },
  ASII: {
    ticker: 'ASII',
    eps: 825,
    bvps: 5060,
    avg5yPer: 8.9,
    avg5yPbv: 1.22,
    der: 0.84,
    debtToAssetPct: 45.6,
    roe: 16.3,
    divYield: 7.4,
    bandar1M: {
      inflowB: 1720,
      outflowB: 2180,
      netFlowB: -460,
      status: 'Distribution',
      avgBandarPrice: 4980,
      topBuyBrokers: 'CC, YP, NI',
      topSellBrokers: 'BK, YU, RX',
    },
  },
  ADRO: {
    ticker: 'ADRO',
    eps: 490,
    bvps: 2420,
    avg5yPer: 7.4,
    avg5yPbv: 1.18,
    der: 0.36,
    debtToAssetPct: 26.5,
    roe: 20.1,
    divYield: 8.9,
    bandar1M: {
      inflowB: 2340,
      outflowB: 1830,
      netFlowB: 510,
      status: 'Big Accumulation',
      avgBandarPrice: 2290,
      topBuyBrokers: 'ZP, AK, BK',
      topSellBrokers: 'YP, XL, PD',
    },
  },
  ANTM: {
    ticker: 'ANTM',
    eps: 138,
    bvps: 1295,
    avg5yPer: 15.2,
    avg5yPbv: 1.72,
    der: 0.34,
    debtToAssetPct: 25.4,
    roe: 10.8,
    divYield: 3.9,
    bandar1M: {
      inflowB: 1585,
      outflowB: 1200,
      netFlowB: 385,
      status: 'Accumulation',
      avgBandarPrice: 1560,
      topBuyBrokers: 'AK, YU, ZP',
      topSellBrokers: 'YP, XL, SQ',
    },
  },
  AMMN: {
    ticker: 'AMMN',
    eps: 195,
    bvps: 1120,
    avg5yPer: 42.0,
    avg5yPbv: 7.8,
    der: 0.96,
    debtToAssetPct: 49.0,
    roe: 17.5,
    divYield: 0.0,
    bandar1M: {
      inflowB: 2110,
      outflowB: 1875,
      netFlowB: 235,
      status: 'Accumulation',
      avgBandarPrice: 8650,
      topBuyBrokers: 'ZP, BK, KZ',
      topSellBrokers: 'AK, YP, CC',
    },
  },
  ICBP: {
    ticker: 'ICBP',
    eps: 845,
    bvps: 4120,
    avg5yPer: 15.8,
    avg5yPbv: 2.95,
    der: 0.88,
    debtToAssetPct: 46.8,
    roe: 20.5,
    divYield: 2.4,
    bandar1M: {
      inflowB: 1140,
      outflowB: 850,
      netFlowB: 290,
      status: 'Accumulation',
      avgBandarPrice: 10850,
      topBuyBrokers: 'BK, AK, YU',
      topSellBrokers: 'CC, YP, PD',
    },
  },
  KLBF: {
    ticker: 'KLBF',
    eps: 68,
    bvps: 495,
    avg5yPer: 22.8,
    avg5yPbv: 3.45,
    der: 0.21,
    debtToAssetPct: 17.4,
    roe: 13.9,
    divYield: 2.2,
    bandar1M: {
      inflowB: 790,
      outflowB: 675,
      netFlowB: 115,
      status: 'Accumulation',
      avgBandarPrice: 1480,
      topBuyBrokers: 'AK, ZP, LG',
      topSellBrokers: 'BK, YP, XL',
    },
  },
  BREN: {
    ticker: 'BREN',
    eps: 14,
    bvps: 98,
    avg5yPer: 120.0,
    avg5yPbv: 35.0,
    der: 2.42,
    debtToAssetPct: 70.8,
    roe: 14.8,
    divYield: 0.2,
    bandar1M: {
      inflowB: 1960,
      outflowB: 2090,
      netFlowB: -130,
      status: 'Neutral',
      avgBandarPrice: 7100,
      topBuyBrokers: 'MG, YP, CP',
      topSellBrokers: 'AK, BK, ZP',
    },
  },
  UNTR: {
    ticker: 'UNTR',
    eps: 5380,
    bvps: 23800,
    avg5yPer: 6.8,
    avg5yPbv: 1.25,
    der: 0.78,
    debtToAssetPct: 43.8,
    roe: 22.4,
    divYield: 8.6,
    bandar1M: {
      inflowB: 1290,
      outflowB: 1080,
      netFlowB: 210,
      status: 'Accumulation',
      avgBandarPrice: 25900,
      topBuyBrokers: 'AK, ZP, CC',
      topSellBrokers: 'BK, YU, RX',
    },
  },
  BSDE: {
    ticker: 'BSDE',
    eps: 145,
    bvps: 1850,
    avg5yPer: 9.8,
    avg5yPbv: 0.68,
    der: 0.62,
    debtToAssetPct: 38.3,
    roe: 7.9,
    divYield: 0.0,
    bandar1M: {
      inflowB: 420,
      outflowB: 535,
      netFlowB: -115,
      status: 'Distribution',
      avgBandarPrice: 1020,
      topBuyBrokers: 'CC, YP, PD',
      topSellBrokers: 'AK, BK, YU',
    },
  },
  ACES: {
    ticker: 'ACES',
    eps: 51,
    bvps: 375,
    avg5yPer: 18.4,
    avg5yPbv: 2.52,
    der: 0.26,
    debtToAssetPct: 20.6,
    roe: 13.7,
    divYield: 4.1,
    bandar1M: {
      inflowB: 380,
      outflowB: 440,
      netFlowB: -60,
      status: 'Neutral',
      avgBandarPrice: 795,
      topBuyBrokers: 'AK, NI, OD',
      topSellBrokers: 'BK, ZP, YP',
    },
  },
  BIRD: {
    ticker: 'BIRD',
    eps: 225,
    bvps: 2340,
    avg5yPer: 11.2,
    avg5yPbv: 0.85,
    der: 0.34,
    debtToAssetPct: 25.4,
    roe: 9.6,
    divYield: 4.8,
    bandar1M: {
      inflowB: 265,
      outflowB: 210,
      netFlowB: 55,
      status: 'Accumulation',
      avgBandarPrice: 1890,
      topBuyBrokers: 'ZP, CC, LG',
      topSellBrokers: 'YP, XL, PD',
    },
  },
  GOTO: {
    ticker: 'GOTO',
    eps: -4,
    bvps: 31,
    avg5yPer: 0,
    avg5yPbv: 2.2,
    der: 0.29,
    debtToAssetPct: 22.5,
    roe: -5.4,
    divYield: 0.0,
    bandar1M: {
      inflowB: 1620,
      outflowB: 1890,
      netFlowB: -270,
      status: 'Distribution',
      avgBandarPrice: 68,
      topBuyBrokers: 'YP, XL, XC',
      topSellBrokers: 'AK, BK, ZP',
    },
  },
};

export const US_FUNDAMENTALS_MAP: Record<string, UsFundamentalProfile> = {
  NVDA: {
    ticker: 'NVDA',
    epsUsd: 3.15,
    bvpsUsd: 3.4,
    avg5yPer: 48.5,
    der: 0.16,
    debtToAssetPct: 33.4,
    roe: 92.4,
    divYield: 0.03,
    marketCapUsd: '$3.21T',
  },
  AAPL: {
    ticker: 'AAPL',
    epsUsd: 7.45,
    bvpsUsd: 4.85,
    avg5yPer: 28.4,
    der: 1.54,
    debtToAssetPct: 81.2,
    roe: 145.0,
    divYield: 0.44,
    marketCapUsd: '$3.65T',
  },
  MSFT: {
    ticker: 'MSFT',
    epsUsd: 13.1,
    bvpsUsd: 38.6,
    avg5yPer: 33.2,
    der: 0.34,
    debtToAssetPct: 45.8,
    roe: 35.6,
    divYield: 0.72,
    marketCapUsd: '$3.41T',
  },
  AMZN: {
    ticker: 'AMZN',
    epsUsd: 5.85,
    bvpsUsd: 26.2,
    avg5yPer: 52.0,
    der: 0.58,
    debtToAssetPct: 55.4,
    roe: 22.8,
    divYield: 0.0,
    marketCapUsd: '$2.32T',
  },
  GOOGL: {
    ticker: 'GOOGL',
    epsUsd: 8.6,
    bvpsUsd: 26.8,
    avg5yPer: 24.5,
    der: 0.09,
    debtToAssetPct: 26.5,
    roe: 31.4,
    divYield: 0.45,
    marketCapUsd: '$2.28T',
  },
  META: {
    ticker: 'META',
    epsUsd: 24.2,
    bvpsUsd: 68.5,
    avg5yPer: 23.8,
    der: 0.24,
    debtToAssetPct: 34.2,
    roe: 35.1,
    divYield: 0.33,
    marketCapUsd: '$1.58T',
  },
  TSLA: {
    ticker: 'TSLA',
    epsUsd: 3.1,
    bvpsUsd: 22.8,
    avg5yPer: 68.0,
    der: 0.18,
    debtToAssetPct: 41.2,
    roe: 14.2,
    divYield: 0.0,
    marketCapUsd: '$1.18T',
  },
  JPM: {
    ticker: 'JPM',
    epsUsd: 19.4,
    bvpsUsd: 118.0,
    avg5yPer: 11.9,
    der: 1.92,
    debtToAssetPct: 91.5,
    roe: 16.8,
    divYield: 2.1,
    marketCapUsd: '$695B',
  },
  'BRK-B': {
    ticker: 'BRK-B',
    epsUsd: 22.8,
    bvpsUsd: 295.0,
    avg5yPer: 20.4,
    der: 0.21,
    debtToAssetPct: 44.1,
    roe: 13.2,
    divYield: 0.0,
    marketCapUsd: '$1.02T',
  },
  TSM: {
    ticker: 'TSM',
    epsUsd: 7.9,
    bvpsUsd: 25.4,
    avg5yPer: 21.6,
    der: 0.26,
    debtToAssetPct: 36.8,
    roe: 28.9,
    divYield: 1.35,
    marketCapUsd: '$1.05T',
  },
};

export const BIBIT_BOND_INSTRUMENTS: BondInstrumentItem[] = [
  {
    code: 'FR0100',
    name: 'Obligasi Negara Fixed Rate FR0100',
    type: 'SBN Fixed Rate (FR)',
    couponPct: 6.625,
    yieldYtmPct: 6.86,
    indicativePrice: 98.45,
    tenorYears: 7.2,
    maturityDate: '15 Feb 2034',
    riskProfile: 'Rendah (Dijamin UU)',
    platform: 'Bibit',
    platformUrl: 'https://bibit.id/',
    note: 'Seri benchmark 10Y paling likuid di Bibit; kupon dibayar tiap 6 bulan.',
  },
  {
    code: 'FR0101',
    name: 'Obligasi Negara Fixed Rate FR0101',
    type: 'SBN Fixed Rate (FR)',
    couponPct: 6.875,
    yieldYtmPct: 6.72,
    indicativePrice: 100.38,
    tenorYears: 2.4,
    maturityDate: '15 Apr 2029',
    riskProfile: 'Rendah (Dijamin UU)',
    platform: 'Bibit',
    platformUrl: 'https://bibit.id/',
    note: 'Tenor pendek-menengah defensif terhadap kenaikan BI-Rate 6,00%.',
  },
  {
    code: 'FR0103',
    name: 'Obligasi Negara Fixed Rate FR0103',
    type: 'SBN Fixed Rate (FR)',
    couponPct: 6.75,
    yieldYtmPct: 6.91,
    indicativePrice: 98.92,
    tenorYears: 8.6,
    maturityDate: '15 Jul 2035',
    riskProfile: 'Rendah (Dijamin UU)',
    platform: 'Bibit',
    platformUrl: 'https://bibit.id/',
    note: 'Seri acuan 10Y terbaru dengan potensi capital gain saat siklus suku bunga turun.',
  },
  {
    code: 'FR0104',
    name: 'Obligasi Negara Fixed Rate FR0104',
    type: 'SBN Fixed Rate (FR)',
    couponPct: 6.5,
    yieldYtmPct: 6.68,
    indicativePrice: 99.35,
    tenorYears: 3.6,
    maturityDate: '15 Jul 2030',
    riskProfile: 'Rendah (Dijamin UU)',
    platform: 'Bibit',
    platformUrl: 'https://bibit.id/',
    note: 'Alternatif tenor menengah dengan volatilitas harga rendah di Bibit.',
  },
  {
    code: 'PBS032',
    name: 'Project Based Sukuk PBS032 (Syariah)',
    type: 'SBSN Syariah (PBS)',
    couponPct: 4.875,
    yieldYtmPct: 6.55,
    indicativePrice: 97.95,
    tenorYears: 0.6,
    maturityDate: '15 Jul 2027',
    riskProfile: 'Rendah (Dijamin UU)',
    platform: 'Bibit',
    platformUrl: 'https://bibit.id/',
    note: 'Sukuk negara tenor pendek berbasis syariah, cocok untuk parkir dana likuid.',
  },
  {
    code: 'ORI026-T3',
    name: 'Obligasi Negara Ritel ORI026 Tenor 3 Tahun',
    type: 'SBN Ritel (ORI/SR/ST)',
    couponPct: 6.3,
    yieldYtmPct: 6.42,
    indicativePrice: 99.78,
    tenorYears: 1.9,
    maturityDate: '15 Okt 2028',
    riskProfile: 'Rendah (Dijamin UU)',
    platform: 'Bibit',
    platformUrl: 'https://bibit.id/',
    note: 'Kupon tetap bulanan (pajak 10%), dapat diperdagangkan di pasar sekunder.',
  },
  {
    code: 'SR021-T3',
    name: 'Sukuk Ritel Syariah SR021 Tenor 3 Tahun',
    type: 'SBN Ritel (ORI/SR/ST)',
    couponPct: 6.35,
    yieldYtmPct: 6.45,
    indicativePrice: 99.85,
    tenorYears: 1.8,
    maturityDate: '10 Sep 2028',
    riskProfile: 'Rendah (Dijamin UU)',
    platform: 'Bibit',
    platformUrl: 'https://bibit.id/',
    note: 'Imbal hasil syariah dibayar setiap bulan, bebas riba & dijamin negara.',
  },
  {
    code: 'ST013-T2',
    name: 'Sukuk Tabungan ST013 (Floating with Floor)',
    type: 'SBN Ritel (ORI/SR/ST)',
    couponPct: 6.4,
    yieldYtmPct: 6.4,
    indicativePrice: 100.0,
    tenorYears: 1.0,
    maturityDate: '10 Nov 2027',
    riskProfile: 'Rendah (Dijamin UU)',
    platform: 'Bibit',
    platformUrl: 'https://bibit.id/',
    note: 'Kupon floating with floor — ikut naik saat BI-Rate naik ke 6,00%!',
  },
];

export const MSCI_INDONESIA_CONSTITUENTS: MsciConstituentItem[] = [
  {
    ticker: 'BBCA',
    name: 'Bank Central Asia',
    tier: 'MSCI Indonesia Standard',
    weightPct: 26.8,
    sector: 'Financials',
    status: 'Core Constituent',
    note: 'Bobot terbesar di MSCI Indonesia Index; menjadi barometer utama arus dana ETF global (EIDO).',
  },
  {
    ticker: 'BBRI',
    name: 'Bank Rakyat Indonesia',
    tier: 'MSCI Indonesia Standard',
    weightPct: 16.4,
    sector: 'Financials',
    status: 'Core Constituent',
    note: 'Konstituen inti perbankan UMKM dengan likuiditas tinggi bagi dana pasif MSCI EM.',
  },
  {
    ticker: 'BMRI',
    name: 'Bank Mandiri',
    tier: 'MSCI Indonesia Standard',
    weightPct: 13.9,
    sector: 'Financials',
    status: 'Core Constituent',
    note: 'Tiga besar penyumbang bobot sektor keuangan MSCI Indonesia bersama BBCA & BBRI.',
  },
  {
    ticker: 'TLKM',
    name: 'Telkom Indonesia',
    tier: 'MSCI Indonesia Standard',
    weightPct: 7.6,
    sector: 'Communication Services',
    status: 'Core Constituent',
    note: 'Saham infrastruktur digital utama yang kembali diburu dana asing dalam 1 bulan terakhir.',
  },
  {
    ticker: 'ASII',
    name: 'Astra International',
    tier: 'MSCI Indonesia Standard',
    weightPct: 5.4,
    sector: 'Industrials',
    status: 'Core Constituent',
    note: 'Representasi konglomerasi otomotif, alat berat & pembiayaan domestik.',
  },
  {
    ticker: 'AMMN',
    name: 'Amman Mineral Internasional',
    tier: 'MSCI Indonesia Standard',
    weightPct: 4.8,
    sector: 'Materials',
    status: 'Core Constituent',
    note: 'Emiten tambang tembaga-emas berkapitalisasi besar dengan sensitivitas tinggi pada review MSCI.',
  },
  {
    ticker: 'BBNI',
    name: 'Bank Negara Indonesia',
    tier: 'MSCI Indonesia Standard',
    weightPct: 4.1,
    sector: 'Financials',
    status: 'Core Constituent',
    note: 'Melengkapi kuartet Big 4 Banks pada indeks MSCI Indonesia Standard.',
  },
  {
    ticker: 'ICBP',
    name: 'Indofood CBP Sukses Makmur',
    tier: 'MSCI Indonesia Standard',
    weightPct: 3.2,
    sector: 'Consumer Staples',
    status: 'Core Constituent',
    note: 'Saham konsumen defensif pilihan manajer dana global saat mode risk-off.',
  },
  {
    ticker: 'ADRO',
    name: 'Alamtri Resources Indonesia',
    tier: 'MSCI Indonesia Standard',
    weightPct: 2.9,
    sector: 'Energy',
    status: 'Rebalancing Watch',
    note: 'Dipantau pada penyesuaian bobot free-float pasca restrukturisasi bisnis energi.',
  },
  {
    ticker: 'BREN',
    name: 'Barito Renewables Energy',
    tier: 'MSCI Indonesia Small Cap',
    weightPct: 2.4,
    sector: 'Utilities',
    status: 'Rebalancing Watch',
    note: 'Kandidat pantauan free-float & likuiditas pada setiap jadwal MSCI Quarterly Review.',
  },
];

export function computeLivePer(price: number, eps: number): string {
  if (!eps || eps <= 0 || !price || price <= 0) return 'N/A';
  return `${(price / eps).toFixed(1).replace('.', ',')}x`;
}

export function computeLivePbv(price: number, bvps: number): string {
  if (!bvps || bvps <= 0 || !price || price <= 0) return 'N/A';
  return `${(price / bvps).toFixed(2).replace('.', ',')}x`;
}

export function formatBillionIdr(b: number, showPlus = false): string {
  const abs = Math.abs(b);
  const sign = b < 0 ? '-' : showPlus && b > 0 ? '+' : '';
  if (abs >= 1000) {
    return `${sign}Rp${(abs / 1000).toFixed(2).replace('.', ',')} T`;
  }
  return `${sign}Rp${Math.round(abs).toLocaleString('id-ID')} M`;
}

export type BrokerCategory = 'DOMESTIK' | 'LOKAL' | 'ASING';

export interface IdxBrokerInfo {
  code: string;
  name: string;
  category: BrokerCategory;
  shortDesc: string;
}

export interface BrokerMovementRow {
  code: string;
  name: string;
  category: BrokerCategory;
  shortDesc: string;
  side: 'MASUK' | 'KELUAR';
  valueB: number; // Rp Miliar
  avgPrice: number; // Rp
  sharePct: number; // % kontribusi dari total inflow/outflow emiten
}

export interface BrokerCategoryFlowSummary {
  category: BrokerCategory;
  label: string;
  desc: string;
  inflowB: number;
  outflowB: number;
  netB: number;
}

// Klasifikasi resmi kode broker BEI: Domestik (Institusi/BUMN), Lokal (Ritel/Online), dan Asing (Foreign)
export const IDX_BROKER_DIRECTORY: Record<string, IdxBrokerInfo> = {
  // DOMESTIK (Institusi & BUMN)
  CC: { code: 'CC', name: 'Mandiri Sekuritas', category: 'DOMESTIK', shortDesc: 'Institusi BUMN' },
  OD: { code: 'OD', name: 'BRI Danareksa Sekuritas', category: 'DOMESTIK', shortDesc: 'Institusi BUMN' },
  NI: { code: 'NI', name: 'BNI Sekuritas', category: 'DOMESTIK', shortDesc: 'Institusi BUMN' },
  LG: { code: 'LG', name: 'Trimegah Sekuritas', category: 'DOMESTIK', shortDesc: 'Institusi Domestik' },
  CP: { code: 'CP', name: 'KB Valbury Sekuritas', category: 'DOMESTIK', shortDesc: 'Domestik Aktif' },
  MG: { code: 'MG', name: 'Semesta Indovest Sekuritas', category: 'DOMESTIK', shortDesc: 'Domestik Market Maker' },
  // LOKAL (Ritel & Platform Online)
  XL: { code: 'XL', name: 'Stockbit Sekuritas Digital', category: 'LOKAL', shortDesc: 'Lokal Ritel (Stockbit)' },
  YP: { code: 'YP', name: 'Mirae Asset Sekuritas', category: 'LOKAL', shortDesc: 'Lokal Ritel' },
  PD: { code: 'PD', name: 'Indo Premier Sekuritas', category: 'LOKAL', shortDesc: 'Lokal Ritel (IPOT)' },
  XC: { code: 'XC', name: 'Ajaib Sekuritas Asia', category: 'LOKAL', shortDesc: 'Lokal Ritel (Ajaib)' },
  SQ: { code: 'SQ', name: 'BCA Sekuritas', category: 'LOKAL', shortDesc: 'Lokal Ritel & Swasta' },
  // ASING (Foreign Institutional)
  BK: { code: 'BK', name: 'J.P. Morgan Sekuritas', category: 'ASING', shortDesc: 'Asing (Foreign)' },
  AK: { code: 'AK', name: 'UBS Sekuritas Indonesia', category: 'ASING', shortDesc: 'Asing (Foreign)' },
  ZP: { code: 'ZP', name: 'Maybank Sekuritas', category: 'ASING', shortDesc: 'Asing / Regional' },
  YU: { code: 'YU', name: 'CGS International Sekuritas', category: 'ASING', shortDesc: 'Asing / Regional' },
  RX: { code: 'RX', name: 'Macquarie Sekuritas', category: 'ASING', shortDesc: 'Asing (Foreign)' },
  KZ: { code: 'KZ', name: 'CLSA Sekuritas Indonesia', category: 'ASING', shortDesc: 'Asing (Foreign)' },
};

export function getBrokerInfo(code: string): IdxBrokerInfo {
  const clean = code.trim().toUpperCase();
  return (
    IDX_BROKER_DIRECTORY[clean] ?? {
      code: clean,
      name: `Sekuritas ${clean}`,
      category: 'DOMESTIK',
      shortDesc: 'Broker Domestik',
    }
  );
}

// Memastikan setiap emiten selalu memiliki komposisi broker Masuk & Keluar yang mencakup Domestik, Lokal, dan Asing
const EXTRA_DOMESTIC_POOL = ['CC', 'OD', 'NI', 'LG'];
const EXTRA_LOCAL_POOL = ['XL', 'YP', 'PD', 'SQ'];

function expandBrokerCodes(primaryCsv: string, excludeCsv: string, seed: number): string[] {
  const primary = primaryCsv
    .split(',')
    .map((c) => c.trim().toUpperCase())
    .filter(Boolean);
  const excluded = new Set(
    excludeCsv
      .split(',')
      .map((c) => c.trim().toUpperCase())
      .filter(Boolean),
  );
  const result = [...primary];

  const hasDomestic = result.some((c) => getBrokerInfo(c).category === 'DOMESTIK');
  const hasLocal = result.some((c) => getBrokerInfo(c).category === 'LOKAL');

  if (!hasDomestic) {
    const pick =
      EXTRA_DOMESTIC_POOL.find((c) => !result.includes(c) && !excluded.has(c)) ??
      EXTRA_DOMESTIC_POOL[seed % EXTRA_DOMESTIC_POOL.length];
    if (!result.includes(pick)) result.push(pick);
  }
  if (!hasLocal) {
    const pick =
      EXTRA_LOCAL_POOL.find((c) => !result.includes(c) && !excluded.has(c)) ??
      EXTRA_LOCAL_POOL[seed % EXTRA_LOCAL_POOL.length];
    if (!result.includes(pick)) result.push(pick);
  }

  // Pad to 5 broker codes per side for rich broker summary visibility
  const fallbackPool = ['CC', 'XL', 'YP', 'OD', 'PD', 'NI', 'AK', 'BK'];
  for (const code of fallbackPool) {
    if (result.length >= 5) break;
    if (!result.includes(code) && !excluded.has(code)) {
      result.push(code);
    }
  }

  return result.slice(0, 5);
}

const WEIGHT_5 = [0.34, 0.25, 0.18, 0.13, 0.1];

export function getStockBrokerMovements(ticker: string): {
  buyers: BrokerMovementRow[];
  sellers: BrokerMovementRow[];
} {
  const f = IDX_FUNDAMENTALS_MAP[ticker];
  if (!f) return { buyers: [], sellers: [] };

  const seed = ticker.split('').reduce((s, ch) => s + ch.charCodeAt(0), 0);
  const buyCodes = expandBrokerCodes(f.bandar1M.topBuyBrokers, f.bandar1M.topSellBrokers, seed);
  const sellCodes = expandBrokerCodes(f.bandar1M.topSellBrokers, f.bandar1M.topBuyBrokers, seed + 3);
  const basePrice = f.bandar1M.avgBandarPrice;

  const buyers: BrokerMovementRow[] = buyCodes.map((code, idx) => {
    const info = getBrokerInfo(code);
    const weight = WEIGHT_5[idx] ?? 0.1;
    const valueB = Math.round(f.bandar1M.inflowB * weight);
    const priceJitter = 1 + ((idx - 2) * 0.004 + ((seed % 5) - 2) * 0.001);
    return {
      code: info.code,
      name: info.name,
      category: info.category,
      shortDesc: info.shortDesc,
      side: 'MASUK',
      valueB,
      avgPrice: Math.max(1, Math.round(basePrice * priceJitter)),
      sharePct: Math.round(weight * 100),
    };
  });

  const sellers: BrokerMovementRow[] = sellCodes.map((code, idx) => {
    const info = getBrokerInfo(code);
    const weight = WEIGHT_5[idx] ?? 0.1;
    const valueB = Math.round(f.bandar1M.outflowB * weight);
    const priceJitter = 1 + ((2 - idx) * 0.004 + ((seed % 4) - 1) * 0.001);
    return {
      code: info.code,
      name: info.name,
      category: info.category,
      shortDesc: info.shortDesc,
      side: 'KELUAR',
      valueB,
      avgPrice: Math.max(1, Math.round(basePrice * priceJitter)),
      sharePct: Math.round(weight * 100),
    };
  });

  return { buyers, sellers };
}

export function getStockBrokerCategorySummary(ticker: string): BrokerCategoryFlowSummary[] {
  const { buyers, sellers } = getStockBrokerMovements(ticker);
  const buckets: Record<BrokerCategory, { inB: number; outB: number }> = {
    DOMESTIK: { inB: 0, outB: 0 },
    LOKAL: { inB: 0, outB: 0 },
    ASING: { inB: 0, outB: 0 },
  };

  buyers.forEach((b) => {
    buckets[b.category].inB += b.valueB;
  });
  sellers.forEach((s) => {
    buckets[s.category].outB += s.valueB;
  });

  return [
    {
      category: 'DOMESTIK',
      label: 'Broker Domestik (Institusi / BUMN)',
      desc: 'CC, OD, NI, LG, CP, MG',
      inflowB: buckets.DOMESTIK.inB,
      outflowB: buckets.DOMESTIK.outB,
      netB: buckets.DOMESTIK.inB - buckets.DOMESTIK.outB,
    },
    {
      category: 'LOKAL',
      label: 'Broker Lokal (Ritel / Online)',
      desc: 'XL (Stockbit), YP, PD, XC, SQ',
      inflowB: buckets.LOKAL.inB,
      outflowB: buckets.LOKAL.outB,
      netB: buckets.LOKAL.inB - buckets.LOKAL.outB,
    },
    {
      category: 'ASING',
      label: 'Broker Asing (Foreign Inst.)',
      desc: 'BK, AK, ZP, YU, RX, KZ',
      inflowB: buckets.ASING.inB,
      outflowB: buckets.ASING.outB,
      netB: buckets.ASING.inB - buckets.ASING.outB,
    },
  ];
}

