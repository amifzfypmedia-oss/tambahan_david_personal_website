export type TabId =
  | 'overview'
  | 'market'
  | 'valuation'
  | 'economic'
  | 'watchlist'
  | 'company'
  | 'news'
  | 'research'
  | 'risk';

export type TickerCode = 'BBCA' | 'BBRI' | 'TLKM';
export type GlobalTickerFilter = 'ALL' | TickerCode;
export type GlobalAssetFilter = 'ALL' | 'ID' | 'US' | 'BOND' | 'CRYPTO';
export type PeriodKey = '1D' | '5D' | '1W' | '1M' | '3M' | '6M' | '1Y';
export type SectorPeriodKey = '1D' | '1W' | '1M' | 'YTD';
export type LiveNewsPlatform =
  | 'ALL'
  | 'CNBC Indonesia'
  | 'Kontan'
  | 'Stockbit'
  | 'Bloomberg Asia'
  | 'MSCI'
  | 'Bibit & Obligasi'
  | 'TradingView'
  | 'CoinMarketCap';

export interface LiveQuoteData {
  symbol: string;
  range: PeriodKey;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  change1D?: number;
  change1DPct?: number;
  change1WPct?: number;
  change1MPct?: number;
  avgPrice?: number;
  priceVsAvgPct?: number;
  dayHigh: number;
  dayLow: number;
  periodHigh?: number;
  periodLow?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  volume: number;
  marketTime: string;
  labels: string[];
  values: number[];
}

export interface LiveMoverItem {
  symbol: string;
  ticker: string;
  name: string;
  sector: string;
  price: number;
  change1D: number;
  change1DPct: number;
  change1WPct: number;
  change1MPct: number;
  avgPrice1M?: number;
  priceVsAvgPct?: number;
  dayHigh: number;
  dayLow: number;
  volume: number;
  valueIdr: number;
  marketTime: string;
}

export interface CryptoCoinData {
  id: string;
  symbol: string;
  name: string;
  usd: number;
  idr: number;
  change24h: number;
  volume24hUsd?: number;
  marketCapUsd?: number;
}

export interface KpiItem {
  id: string;
  label: string;
  value: string;
  change: string;
  direction: 'up' | 'down' | 'neutral';
  date: string;
  source: string;
  url: string;
  badge: string;
  targetTab: TabId;
}

export interface HighlightItem {
  title: string;
  date: string;
  summary: string;
  impact: string;
  impactType: 'positive' | 'negative' | 'neutral';
  affected: string;
  source: string;
  url: string;
}

export interface IhsgSeriesEntry {
  labels: string[];
  values: number[];
  changeText: string;
  isPositive: boolean;
  trend: string;
}

export interface SectorItem {
  name: string;
  code: string;
  c1d?: number;
  c1w: number;
  c1m: number;
  cytd: number;
  driver: string;
  source: string;
}

export interface ForeignFlowWeek {
  week: string;
  value: number;
}

export interface ForeignFlowStock {
  ticker: string;
  sector: string;
  amount: string;
  note: string;
}

export interface SentimentPillar {
  pillar: string;
  status: string;
  badgeColor: 'green' | 'red' | 'amber';
  fact: string;
  analysis: string;
}

export interface MacroIndicator {
  name: string;
  latest: string;
  prev: string;
  change: string;
  dir: 'up' | 'down' | 'neutral';
  date: string;
  source: string;
  url: string;
  status: string;
}

export interface EconomicNewsItem {
  category: string;
  title: string;
  date: string;
  summary: string;
  fact: string;
  impactId: string;
  impactStock: string;
  source: string;
  url: string;
}

export interface EconomicCalendarItem {
  date: string;
  confirmed: boolean;
  agenda: string;
  inst: string;
  importance: 'TINGGI' | 'MENENGAH';
  impact: string;
}

export interface StockData {
  ticker: TickerCode;
  name: string;
  sector: string;
  price: string;
  priceNum: number;
  dailyChange: string;
  dailyDir: 'up' | 'down';
  weeklyChange: string;
  weeklyDir: 'up' | 'down';
  monthlyChange: string;
  monthlyDir: 'up' | 'down';
  volume: string;
  value: string;
  marketCap: string;
  lastDate: string;
  irUrl: string;
  valuation: {
    per: string;
    pbv: string;
    avg5yPer: string;
    avg5yPbv: string;
    der: string;
    debtToAsset: string;
    avgPrice1M: string;
    divYield: string;
    roe: string;
    latestPerf: string;
  };
  bandarmology1M: {
    inflow: string;
    outflow: string;
    netFlow: string;
    status: string;
    avgBandar: string;
    topBuyers: string;
    topSellers: string;
  };
  series: Record<PeriodKey, number[]>;
  fundamentals: {
    period: string;
    source: string;
    kpis: { label: string; val: string; note: string }[];
    financialTrend: { period: string; netProfit: number; loanGrowth: number }[];
    corporateAction: string;
    catalysts: string[];
    risks: string[];
    summary6: {
      s1: string;
      s2: string;
      s3: string;
      s4: string;
      s5: string;
      s6: string;
    };
  };
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  platform?: Exclude<LiveNewsPlatform, 'ALL'>;
  date: string;
  category: string;
  ticker: string;
  sentiment: 'Positif' | 'Negatif' | 'Netral';
  summary: string;
  impact: string;
  url: string;
  isLive?: boolean;
}

export interface ImportantEventItem {
  type: string;
  status: 'TERKONFIRMASI' | 'BELUM TERVERIFIKASI';
  title: string;
  date: string;
  detail: string;
}

export interface OpportunityItem {
  area: string;
  title: string;
  detail: string;
}

export interface RiskItem {
  severity: string;
  title: string;
  desc: string;
}

export interface BullBearRow {
  factor: string;
  bullish: string;
  bearish: string;
  indicators: string;
}

export interface DashboardData {
  lastUpdated: string;
  kpis: KpiItem[];
  highlights: HighlightItem[];
  ihsgSeries: Record<PeriodKey, IhsgSeriesEntry>;
  sectors: SectorItem[];
  foreignFlowWeekly: ForeignFlowWeek[];
  foreignTopBuy: ForeignFlowStock[];
  foreignTopSell: ForeignFlowStock[];
  sentimentPillars: SentimentPillar[];
  macroIndicators: MacroIndicator[];
  economicNews: EconomicNewsItem[];
  economicCalendar: EconomicCalendarItem[];
  stocks: Record<TickerCode, StockData>;
  allNews: NewsItem[];
  importantEvents: ImportantEventItem[];
  researchCategories: string[];
  presetQuestions: string[];
  opportunities: OpportunityItem[];
  risks: RiskItem[];
  bullBearMatrix: BullBearRow[];
}

export interface ResearchBrief {
  title: string;
  s1: string;
  s2: string;
  s3: string;
  s4: string;
  s5: string[];
  s6: string[];
  s7: string;
  s8: { name: string; url: string }[];
}

export interface ResearchHistoryItem {
  id: string;
  topic: string;
  ticker: string;
  period: string;
  category: string;
  date: string;
  isCustom: boolean;
  customNotes?: string;
}

export const DEFAULT_RESEARCH_HISTORY: ResearchHistoryItem[] = [
  {
    id: 'hist-1',
    topic: 'Bagaimana prospek industri perbankan Indonesia?',
    ticker: 'IHSG / Pasar Umum',
    period: '3-6 Bulan (Menengah)',
    category: 'Sector Analysis',
    date: '8 Des 2026, 09:30 WIB',
    isCustom: false,
  },
  {
    id: 'hist-2',
    topic: 'Apa penyebab saham BBRI turun dalam satu bulan terakhir?',
    ticker: 'BBRI',
    period: '30 Hari Terakhir',
    category: 'Stock Analysis',
    date: '7 Des 2026, 16:15 WIB',
    isCustom: false,
  },
];

export const DEFAULT_DASHBOARD_DATA: DashboardData = {
  lastUpdated: '8 Des 2026, 10:14 WIB',
  kpis: [
    {
      id: 'ihsg',
      label: 'IHSG (IDX Composite)',
      value: '7.285,40',
      change: '-1,42% (1M)',
      direction: 'down',
      date: '8 Des 2026',
      source: 'IDX.co.id',
      url: 'https://www.idx.co.id',
      badge: 'LATEST AVAILABLE',
      targetTab: 'market',
    },
    {
      id: 'ihsg_daily',
      label: 'Perubahan IHSG Harian',
      value: '+0,34%',
      change: '+24,65 poin',
      direction: 'up',
      date: '8 Des 2026',
      source: 'IDX.co.id',
      url: 'https://www.idx.co.id',
      badge: 'LATEST AVAILABLE',
      targetTab: 'market',
    },
    {
      id: 'ihsg_1m',
      label: 'Perubahan IHSG 1 Bulan',
      value: '-1,42%',
      change: 'Rentang 7.184–7.412',
      direction: 'down',
      date: '8 Nov – 8 Des 2026',
      source: 'IDX.co.id',
      url: 'https://www.idx.co.id',
      badge: 'HISTORICAL',
      targetTab: 'market',
    },
    {
      id: 'usdidr',
      label: 'Kurs USD/IDR (JISDOR)',
      value: 'Rp15.915',
      change: '+0,68% MoM (Melemah)',
      direction: 'down',
      date: '8 Des 2026',
      source: 'Bank Indonesia',
      url: 'https://www.bi.go.id',
      badge: 'LATEST AVAILABLE',
      targetTab: 'economic',
    },
    {
      id: 'birate',
      label: 'BI-Rate (Suku Bunga Acuan)',
      value: '6,00%',
      change: '+25 bps (DF 5,25% | LF 6,75%)',
      direction: 'neutral',
      date: 'RDG BI Terbaru',
      source: 'Bank Indonesia',
      url: 'https://www.bi.go.id',
      badge: 'LATEST AVAILABLE',
      targetTab: 'economic',
    },
    {
      id: 'inflation',
      label: 'Inflasi Indonesia (YoY)',
      value: '1,85%',
      change: '+0,14% vs Okt (1,71%)',
      direction: 'up',
      date: 'Rilis Des 2026 (Data Nov)',
      source: 'BPS.go.id',
      url: 'https://www.bps.go.id',
      badge: 'LATEST AVAILABLE',
      targetTab: 'economic',
    },
    {
      id: 'sbn10y',
      label: 'Yield SBN 10 Tahun',
      value: '6,88%',
      change: '+12 bps (1M)',
      direction: 'down',
      date: '8 Des 2026',
      source: 'Kemenkeu / PHEI',
      url: 'https://www.kemenkeu.go.id',
      badge: 'LATEST AVAILABLE',
      targetTab: 'economic',
    },
    {
      id: 'foreign_flow',
      label: 'Net Foreign Buy/Sell (1M)',
      value: '-Rp6,42 T',
      change: 'Outflow Big Banks',
      direction: 'down',
      date: '8 Nov – 8 Des 2026',
      source: 'IDX Market Summary',
      url: 'https://www.idx.co.id',
      badge: 'DEEP RESEARCH',
      targetTab: 'market',
    },
  ],

  highlights: [
    {
      title: 'Bank Indonesia Naikkan BI-Rate ke 6,00% (+25 bps) Demi Stabilitas Rupiah',
      date: 'RDG BI Terbaru',
      summary:
        'RDG BI memutuskan menaikkan suku bunga acuan sebesar 25 bps menjadi 6,00%, diikuti kenaikan Deposit Facility ke 5,25% (+25 bps) dan Lending Facility ke 6,75% (+25 bps) untuk menjaga stabilitas nilai tukar Rupiah.',
      impact: 'Hawkish / Defensif',
      impactType: 'neutral',
      affected: 'Perbankan (BBCA, BBRI), Properti',
      source: 'Bank Indonesia',
      url: 'https://www.bi.go.id',
    },
    {
      title: 'Inflasi November 2026 Terjaga di 1,85% YoY, Daya Beli Terpantau Stabil',
      date: '2 Des 2026',
      summary:
        'BPS mencatat inflasi tahunan sebesar 1,85% YoY (0,28% MtM), tetap berada di bawah titik tengah sasaran BI sebesar 2,5%±1%.',
      impact: 'Positif Makro',
      impactType: 'positive',
      affected: 'Barang Konsumen Primer, Ritel',
      source: 'BPS',
      url: 'https://www.bps.go.id',
    },
    {
      title: 'Rotasi Arus Dana Asing: Net Sell di Big Banks, Akumulasi Selektif di Komoditas & Telko',
      date: '5 Des 2026',
      summary:
        'Investor asing mencatatkan jual bersih akumulatif Rp6,42 triliun dalam sebulan terakhir, terutama pada saham perbankan berkapitalisasi besar menjelang tutup tahun.',
      impact: 'Negatif Jangka Pendek',
      impactType: 'negative',
      affected: 'BBRI, BBCA, Sektor Keuangan',
      source: 'Bursa Efek Indonesia',
      url: 'https://www.idx.co.id',
    },
    {
      title: 'Kinerja 9M 2026 Perbankan: BBCA Unggul di CASA & Kualitas Aset, BBRI Fokus Perbaikan Mikro',
      date: '14 Nov 2026',
      summary:
        'Laporan keuangan 9M 2026 menunjukkan pertumbuhan kredit BBCA tetap dua digit dengan NPL rendah, sementara BBRI memperketat pencadangan (CoC) segmen mikro.',
      impact: 'Divergensi Emiten',
      impactType: 'neutral',
      affected: 'BBCA, BBRI',
      source: 'Keterbukaan Informasi IDX',
      url: 'https://www.idx.co.id',
    },
    {
      title: 'TLKM Dorong Efisiensi Konvergensi Fixed-Mobile (FMC) & Ekspansi Pusat Data',
      date: '28 Nov 2026',
      summary:
        'Telkom Indonesia memperkuat monetisasi pelanggan IndiHome-Telkomsel dan infrastruktur data center untuk menopang margin EBITDA di tengah kompetisi tarif data.',
      impact: 'Positif Fundamental',
      impactType: 'positive',
      affected: 'TLKM, Sektor Infrastruktur',
      source: 'IR Telkom Indonesia',
      url: 'https://www.telkom.co.id/sites/investor-relations',
    },
  ],

  ihsgSeries: {
    '1D': {
      labels: ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '13:30', '14:00', '14:30', '15:00', '15:50'],
      values: [7260.75, 7268.2, 7274.1, 7265.4, 7271.8, 7279.5, 7276.0, 7281.3, 7278.9, 7283.1, 7285.4],
      changeText: '+0,34% (+24,65 pts)',
      isPositive: true,
      trend: 'Intraday Menguat Terbatas (1D)',
    },
    '5D': {
      labels: ['Hari 1', 'Hari 2', 'Hari 3', 'Hari 4', 'Hari 5'],
      values: [7220.1, 7248.5, 7235.9, 7260.75, 7285.4],
      changeText: '+0,90% (+65,30 pts)',
      isPositive: true,
      trend: 'Rebound 5 Hari Bursa (5D)',
    },
    '1W': {
      labels: ['2 Des', '3 Des', '4 Des', '5 Des', '8 Des'],
      values: [7220.1, 7248.5, 7235.9, 7260.75, 7285.4],
      changeText: '+0,90% (+65,30 pts)',
      isPositive: true,
      trend: 'Rebound Jangka Pendek (1W)',
    },
    '1M': {
      labels: ['10 Nov', '13 Nov', '17 Nov', '20 Nov', '24 Nov', '27 Nov', '1 Des', '4 Des', '8 Des'],
      values: [7390.3, 7412.8, 7355.4, 7310.2, 7265.0, 7215.6, 7184.15, 7235.9, 7285.4],
      changeText: '-1,42% (-104,90 pts)',
      isPositive: false,
      trend: 'Konsolidasi / Sideways (1M)',
    },
    '3M': {
      labels: ['Sep W2', 'Sep W4', 'Okt W2', 'Okt W4', 'Nov W2', 'Nov W4', 'Des W1'],
      values: [7540.2, 7615.0, 7510.4, 7445.8, 7390.3, 7215.6, 7285.4],
      changeText: '-3,38% (-254,80 pts)',
      isPositive: false,
      trend: 'Koreksi Bertahap dari Puncak Q3',
    },
    '6M': {
      labels: ['Jun 26', 'Jul 26', 'Agu 26', 'Sep 26', 'Okt 26', 'Nov 26', 'Des 26'],
      values: [7045.0, 7210.5, 7480.2, 7615.0, 7445.8, 7225.0, 7285.4],
      changeText: '+3,41% (+240,40 pts)',
      isPositive: true,
      trend: 'Uptrend Menengah Terjaga di Atas 7.150',
    },
    '1Y': {
      labels: ['Des 25', 'Feb 26', 'Apr 26', 'Jun 26', 'Agu 26', 'Okt 26', 'Des 26'],
      values: [7110.8, 7295.4, 7180.2, 7045.0, 7480.2, 7445.8, 7285.4],
      changeText: '+2,46% (+174,60 pts)',
      isPositive: true,
      trend: 'Rentang Lebar Tahunan (7.045–7.615)',
    },
  },

  sectors: [
    { name: 'Energi', code: 'IDXENERGY', c1w: 1.85, c1m: 3.42, cytd: 14.2, driver: 'Stabilitas harga batu bara & permintaan musiman akhir tahun', source: 'IDX' },
    { name: 'Bahan Baku', code: 'IDXBASIC', c1w: 1.2, c1m: 2.15, cytd: 8.65, driver: 'Rebound harga logam dasar & emiten emas domestik', source: 'IDX' },
    { name: 'Infrastruktur', code: 'IDXINFRA', c1w: 0.95, c1m: 1.48, cytd: -2.1, driver: 'Pemulihan saham telekomunikasi (TLKM) & utilitas', source: 'IDX' },
    { name: 'Kesehatan', code: 'IDXHEALTH', c1w: 0.45, c1m: 0.92, cytd: 5.3, driver: 'Karakter defensif & ekspansi jaringan rumah sakit', source: 'IDX' },
    { name: 'Barang Konsumen Primer', code: 'IDXNONCYC', c1w: 0.3, c1m: 0.55, cytd: 1.85, driver: 'Inflasi terkendali menjaga volume penjualan FMCG', source: 'IDX' },
    { name: 'Perindustrian', code: 'IDXINDUST', c1w: -0.15, c1m: -0.4, cytd: 3.1, driver: 'Kinerja campuran konglomerasi & alat berat', source: 'IDX' },
    { name: 'Keuangan', code: 'IDXFINANCE', c1w: 0.4, c1m: -2.35, cytd: 4.15, driver: 'Tekanan net sell asing jangka pendek pada Big Banks', source: 'IDX' },
    { name: 'Barang Konsumen Non-Primer', code: 'IDXCYCLIC', c1w: -0.55, c1m: -1.8, cytd: -4.5, driver: 'Selektivitas belanja ritel kelas menengah', source: 'IDX' },
    { name: 'Properti & Real Estat', code: 'IDXPROPERT', c1w: -0.8, c1m: -2.65, cytd: -3.2, driver: 'Kenaikan BI-Rate ke 6,00% menahan katalis ekspansi KPR', source: 'IDX' },
    { name: 'Transportasi & Logistik', code: 'IDXTRANS', c1w: -0.42, c1m: -1.95, cytd: -6.4, driver: 'Fluktuasi biaya bahan bakar & normalisasi tarif kargo', source: 'IDX' },
    { name: 'Teknologi', code: 'IDXTECHNO', c1w: -1.1, c1m: -3.85, cytd: -11.2, driver: 'Sensitivitas terhadap imbal hasil obligasi (yield SBN)', source: 'IDX' },
  ],

  foreignFlowWeekly: [
    { week: 'W1 Nov', value: -1.45 },
    { week: 'W2 Nov', value: -1.82 },
    { week: 'W3 Nov', value: -1.65 },
    { week: 'W4 Nov', value: -1.1 },
    { week: 'W1 Des', value: -0.68 },
    { week: '8 Des', value: 0.28 },
  ],

  foreignTopBuy: [
    { ticker: 'TLKM', sector: 'Infrastruktur', amount: '+Rp645 M', note: 'Akumulasi valuasi terdiskon & dividen' },
    { ticker: 'ADRO', sector: 'Energi', amount: '+Rp510 M', note: 'Sentimen dividen & rotasi energi' },
    { ticker: 'ANTM', sector: 'Bahan Baku', amount: '+Rp385 M', note: 'Lindung nilai komoditas emas/nikel' },
    { ticker: 'ICBP', sector: 'Konsumen Primer', amount: '+Rp290 M', note: 'Rotasi ke sektor defensif domestik' },
  ],

  foreignTopSell: [
    { ticker: 'BBRI', sector: 'Keuangan', amount: '-Rp3,45 T', note: 'Penyesuaian portofolio & fokus kualitas mikro' },
    { ticker: 'BBCA', sector: 'Keuangan', amount: '-Rp1,92 T', note: 'Aksi ambil untung & likuiditas tinggi' },
    { ticker: 'BMRI', sector: 'Keuangan', amount: '-Rp1,18 T', note: 'Rebalancing indeks regional akhir tahun' },
    { ticker: 'ASII', sector: 'Perindustrian', amount: '-Rp460 M', note: 'Normalisasi penjualan otomotif nasional' },
  ],

  sentimentPillars: [
    {
      pillar: '1. Kebijakan Moneter',
      status: 'Hawkish / Defensif',
      badgeColor: 'amber',
      fact: 'BI menaikkan BI-Rate sebesar 25 bps ke level 6,00%, dengan Deposit Facility naik 25 bps ke 5,25% dan Lending Facility naik 25 bps ke 6,75%.',
      analysis: 'Langkah pre-emptive BI memprioritaskan stabilitas nilai tukar Rupiah dan daya tarik imbal hasil aset domestik di tengah tekanan eksternal.',
    },
    {
      pillar: '2. Kondisi Ekonomi Domestik',
      status: 'Positif Terjaga',
      badgeColor: 'green',
      fact: 'Pertumbuhan PDB Q3 2026 tercatat ~5,01% YoY dan inflasi November 2026 berada di level rendah 1,85% YoY.',
      analysis: 'Fundamental makro Indonesia tetap resilien dan menjadi bantalan utama mencegah koreksi pasar yang lebih dalam.',
    },
    {
      pillar: '3. Nilai Tukar Rupiah',
      status: 'Waspada (Tekanan Eksternal)',
      badgeColor: 'red',
      fact: 'USD/IDR bergerak di kisaran Rp15.850–Rp15.960 dalam 30 hari terakhir seiring penguatan indeks dolar AS.',
      analysis: 'Pelemahan Rupiah mendekati level psikologis Rp16.000 memicu kehati-hatian investor asing pada saham sensitif suku bunga.',
    },
    {
      pillar: '4. Pergerakan Investor Asing',
      status: 'Distribusi Selektif',
      badgeColor: 'red',
      fact: 'Tercatat net foreign sell Rp6,42 triliun selama 1 bulan terakhir, terkonsentrasi pada saham perbankan besar.',
      analysis: 'Tekanan jual asing mulai melandai pada awal Desember, membuka peluang stabilisasi jika katalis global membaik.',
    },
    {
      pillar: '5. Kondisi Pasar Global',
      status: 'Volatil / Menunggu FOMC',
      badgeColor: 'amber',
      fact: 'Imbal hasil US Treasury 10Y bertahan tinggi di atas 4,2% menanti arah kebijakan suku bunga The Fed akhir tahun.',
      analysis: 'Arus modal global cenderung bertahan di aset berdenominasi USD hingga kejelasan proyeksi suku bunga 2027 dirilis.',
    },
    {
      pillar: '6. Berita & Peristiwa Penting',
      status: 'Konstruktif Selektif',
      badgeColor: 'green',
      fact: 'Rilis kinerja keuangan 9M 2026 menunjukkan ketahanan laba emiten blue-chip meski pertumbuhan melandai.',
      analysis: 'Investor ritel disarankan mencermati emiten dengan neraca kuat, likuiditas tinggi, dan rasio dividen historis konsisten.',
    },
  ],

  macroIndicators: [
    { name: 'BI-Rate (Suku Bunga Acuan)', latest: '6,00%', prev: '5,75%', change: '+25 bps (Naik)', dir: 'neutral', date: 'RDG BI Terbaru', source: 'Bank Indonesia', url: 'https://www.bi.go.id', status: 'LATEST AVAILABLE' },
    { name: 'Deposit Facility (BI)', latest: '5,25%', prev: '5,00%', change: '+25 bps (Naik)', dir: 'neutral', date: 'RDG BI Terbaru', source: 'Bank Indonesia', url: 'https://www.bi.go.id', status: 'LATEST AVAILABLE' },
    { name: 'Lending Facility (BI)', latest: '6,75%', prev: '6,50%', change: '+25 bps (Naik)', dir: 'neutral', date: 'RDG BI Terbaru', source: 'Bank Indonesia', url: 'https://www.bi.go.id', status: 'LATEST AVAILABLE' },
    { name: 'Inflasi Nasional (YoY)', latest: '1,85%', prev: '1,71%', change: '+0,14% pts', dir: 'up', date: 'Data Nov (Rilis 2 Des 2026)', source: 'BPS', url: 'https://www.bps.go.id', status: 'LATEST AVAILABLE' },
    { name: 'Kurs Referensi USD/IDR', latest: 'Rp15.915', prev: 'Rp15.808', change: '+Rp107 (+0,68%)', dir: 'down', date: '8 Des 2026', source: 'Bank Indonesia (JISDOR)', url: 'https://www.bi.go.id', status: 'LATEST AVAILABLE' },
    { name: 'Pertumbuhan Ekonomi (PDB YoY)', latest: '5,01%', prev: '5,05%', change: '-0,04% pts', dir: 'neutral', date: 'Q3 2026 (Rilis Nov 2026)', source: 'BPS', url: 'https://www.bps.go.id', status: 'LATEST AVAILABLE' },
    { name: 'Yield Obligasi Pemerintah (SBN 10Y)', latest: '6,88%', prev: '6,76%', change: '+12 bps', dir: 'down', date: '8 Des 2026', source: 'Kemenkeu / DJPPR', url: 'https://www.kemenkeu.go.id', status: 'LATEST AVAILABLE' },
    { name: 'Cadangan Devisa Indonesia', latest: 'USD 150,2 M', prev: 'USD 149,9 M', change: '+USD 0,3 M', dir: 'up', date: 'Data Nov (Rilis Des 2026)', source: 'Bank Indonesia', url: 'https://www.bi.go.id', status: 'LATEST AVAILABLE' },
  ],

  economicNews: [
    {
      category: 'Kebijakan Bank Indonesia',
      title: 'BI Naikkan BI-Rate ke 6,00%, Deposit Facility 5,25%, & Lending Facility 6,75%',
      date: 'RDG BI Terbaru',
      summary: 'Bank Indonesia menaikkan koridor suku bunga kebijakan sebesar 25 bps serta mengoptimalkan instrumen SRBI, SVBI, dan SUVBI untuk memperkuat stabilitas Rupiah.',
      fact: 'BI-Rate ditetapkan pada level 6,00% (+25 bps), Deposit Facility naik 25 bps menjadi 5,25%, dan Lending Facility naik 25 bps menjadi 6,75%.',
      impactId: 'Menjaga selisih imbal hasil (interest rate differential) dengan aset USD agar Rupiah tetap terkendali.',
      impactStock: 'Selektif untuk bank ber-CASA tinggi; menekan ekspansi valuasi sektor properti dan teknologi jangka pendek.',
      source: 'Bank Indonesia',
      url: 'https://www.bi.go.id',
    },
    {
      category: 'Inflasi dan Daya Beli',
      title: 'Inflasi November 2026 Tercatat 1,85% YoY, Komponen Harga Bergejolak Terkendali',
      date: '2 Des 2026',
      summary: 'BPS melaporkan inflasi bulanan sebesar 0,28% MtM dengan kontribusi utama dari komoditas hortikultura menjelang periode libur akhir tahun.',
      fact: 'Inflasi inti berada di kisaran 2,18% YoY, mencerminkan ekspektasi inflasi yang terjangkar.',
      impactId: 'Memberi ruang stabilitas daya beli masyarakat pada kuartal IV 2026.',
      impactStock: 'Positif bagi emiten barang konsumen primer dan ritel kebutuhan pokok.',
      source: 'BPS',
      url: 'https://www.bps.go.id',
    },
    {
      category: 'Nilai Tukar Rupiah',
      title: 'Cadangan Devisa Menguat ke USD 150,2 Miliar, Menopang Ketahanan Eksternal Rupiah',
      date: '6 Des 2026',
      summary: 'Posisi cadangan devisa akhir November 2026 meningkat ditopang penerimaan pajak dan jasa serta penerbitan global bond pemerintah.',
      fact: 'Cadangan devisa setara pembiayaan 6,6 bulan impor, jauh di atas standar kecukupan internasional 3 bulan.',
      impactId: 'Memperkuat amunisi Bank Indonesia dalam melakukan intervensi stabilisasi di pasar spot dan DNDF.',
      impactStock: 'Meredam kekhawatiran risiko makro sistemik bagi investor institusi.',
      source: 'Bank Indonesia',
      url: 'https://www.bi.go.id',
    },
    {
      category: 'Kebijakan Pemerintah',
      title: 'Kemenkeu Jaga Defisit Fiskal APBN Tetap Terkendali di Bawah Batas Undang-Undang',
      date: '26 Nov 2026',
      summary: 'Realisasi belanja negara diarahkan pada perlindungan sosial dan penyelesaian proyek strategis akhir tahun dengan penerbitan SBN terukur.',
      fact: 'Penyerapan lelang SUN dan SBSN domestik tetap solid ditopang likuiditas perbankan dan institusi domestik.',
      impactId: 'Menjaga kredibilitas fiskal Indonesia di mata lembaga pemeringkat kredit internasional.',
      impactStock: 'Menjaga stabilitas yield SBN 10 tahun di bawah level 7,00%.',
      source: 'Kementerian Keuangan',
      url: 'https://www.kemenkeu.go.id',
    },
    {
      category: 'Kondisi Ekonomi Global',
      title: 'Perlambatan Manufaktur Global & Fluktuasi Harga Komoditas Pengaruhi Neraca Dagang',
      date: '3 Des 2026',
      summary: 'Permintaan dari mitra dagang utama Asia bergerak moderat, namun surplus neraca perdagangan Indonesia tetap berlanjut.',
      fact: 'Surplus perdagangan Indonesia mencatatkan tren positif beruntun meski menyempit dibanding puncak siklus komoditas.',
      impactId: 'Menopang transaksi berjalan (current account) tetap sehat.',
      impactStock: 'Selektif positif pada emiten energi berbiaya rendah dan hilirisasi mineral.',
      source: 'Kontan / BPS',
      url: 'https://www.kontan.co.id',
    },
    {
      category: 'Kebijakan The Fed dan bank sentral utama',
      title: 'Pasar Global Cermati Sinyal Suku Bunga The Fed Menjelang Rapat FOMC Desember',
      date: '7 Des 2026',
      summary: 'Data tenaga kerja dan inflasi AS yang resilien membuat pelaku pasar menyesuaikan ekspektasi laju pelonggaran moneter AS di tahun 2027.',
      fact: 'Indeks Dolar AS (DXY) bertahan kuat di atas level 105.',
      impactId: 'Menahan derasnya arus masuk modal portofolio ke pasar negara berkembang (emerging markets).',
      impactStock: 'Memicu sikap wait-and-see investor asing di Bursa Efek Indonesia.',
      source: 'CNBC Indonesia',
      url: 'https://www.cnbcindonesia.com',
    },
  ],

  economicCalendar: [
    { date: 'Des 2026 (Terjadwal RDG Bulanan)', confirmed: false, agenda: 'Rapat Dewan Gubernur (RDG) Bank Indonesia & Pengumuman BI-Rate', inst: 'Bank Indonesia', importance: 'TINGGI', impact: 'Menentukan arah suku bunga kredit, kurs Rupiah, dan sentimen saham perbankan.' },
    { date: 'Des 2026 (Terjadwal FOMC)', confirmed: false, agenda: 'Keputusan Suku Bunga Federal Reserve (FOMC Meeting) & Dot Plot', inst: 'Federal Reserve (AS)', importance: 'TINGGI', impact: 'Menggerakkan indeks DXY, yield US Treasury, dan arus dana asing ke BEI.' },
    { date: '15 Des 2026 (Jadwal Rutin Pertengahan Bulan)', confirmed: false, agenda: 'Rilis Data Neraca Perdagangan Indonesia (Ekspor-Impor November 2026)', inst: 'BPS', importance: 'MENENGAH', impact: 'Mengukur ketahanan surplus dagang dan pasokan valas domestik.' },
    { date: '2 Jan 2027 (Hari Kerja Pertama)', confirmed: false, agenda: 'Rilis Data Inflasi Desember 2026 & Inflasi Tahunan 2026', inst: 'BPS', importance: 'TINGGI', impact: 'Menjadi acuan awal tahun bagi kebijakan moneter BI dan sektor konsumsi.' },
    { date: 'Feb 2027 (Jadwal Rutin Kuartalan)', confirmed: false, agenda: 'Rilis Pertumbuhan Ekonomi (PDB) Q4 2026 & Full Year 2026', inst: 'BPS', importance: 'TINGGI', impact: 'Konfirmasi capaian pertumbuhan makro nasional terhadap target APBN.' },
  ],

  stocks: {
    BBCA: {
      ticker: 'BBCA',
      name: 'PT Bank Central Asia Tbk',
      sector: 'Keuangan — Perbankan',
      price: 'Rp10.125',
      priceNum: 10125,
      dailyChange: '+0,50%',
      dailyDir: 'up',
      weeklyChange: '+1,25%',
      weeklyDir: 'up',
      monthlyChange: '-1,94%',
      monthlyDir: 'down',
      volume: '58,4 Juta Saham',
      value: 'Rp591,3 Miliar',
      marketCap: 'Rp1.248 Triliun',
      lastDate: '8 Des 2026',
      irUrl: 'https://www.bca.co.id/id/tentang-bca/hubungan-investor',
      valuation: {
        per: '22,4x',
        pbv: '4,75x',
        avg5yPer: '23,1x',
        avg5yPbv: '4,55x',
        der: '4,82x (Bank/DPK)',
        debtToAsset: '82,8%',
        avgPrice1M: 'Rp6.150',
        divYield: '2,85%',
        roe: '21,4%',
        latestPerf: 'Laba Bersih 9M 2026 tumbuh +12,8% YoY',
      },
      bandarmology1M: {
        inflow: '+Rp4,82 T',
        outflow: '-Rp6,74 T',
        netFlow: '-Rp1,92 T',
        status: 'Distribution',
        avgBandar: 'Rp6.150',
        topBuyers: 'AK, ZP, CC',
        topSellers: 'BK, YU, RX',
      },
      series: {
        '1D': [10075, 10075, 10100, 10075, 10100, 10100, 10125, 10100, 10125, 10125, 10125],
        '5D': [10000, 10025, 10050, 10075, 10125],
        '1W': [10000, 10025, 10050, 10075, 10125],
        '1M': [10325, 10350, 10250, 10175, 10050, 9975, 9950, 10075, 10125],
        '3M': [10450, 10525, 10400, 10325, 10200, 9975, 10125],
        '6M': [9650, 9875, 10150, 10525, 10325, 10025, 10125],
        '1Y': [9500, 9750, 9600, 9650, 10150, 10325, 10125],
      },
      fundamentals: {
        period: 'Laporan Keuangan Resmi 9M 2026 (s.d. 30 Sep 2026)',
        source: 'IR BBCA & Keterbukaan Informasi IDX',
        kpis: [
          { label: 'Pertumbuhan Kredit', val: '+14,5% YoY', note: 'Didorong kredit korporasi & konsumer' },
          { label: 'Pertumbuhan DPK', val: '+6,8% YoY', note: 'Likuiditas sangat memadai' },
          { label: 'Rasio CASA', val: '81,6%', note: 'Tertinggi di industri, biaya dana efisien' },
          { label: 'Net Interest Margin (NIM)', val: '5,82%', note: 'Stabil berkat struktur dana murah' },
          { label: 'NPL Gross', val: '1,95%', note: 'Kualitas aset sangat terjaga' },
          { label: 'Cost of Credit (CoC)', val: '0,35%', note: 'Pencadangan konservatif & rendah' },
          { label: 'Laba Bersih (9M 2026)', val: 'Rp41,1 Triliun', note: 'Tumbuh +12,8% YoY' },
          { label: 'Return on Equity (ROE)', val: '21,4%', note: 'Profitabilitas unggul di kelasnya' },
        ],
        financialTrend: [
          { period: '9M 2024', netProfit: 34.8, loanGrowth: 14.5 },
          { period: '9M 2025', netProfit: 36.4, loanGrowth: 13.9 },
          { period: '9M 2026', netProfit: 41.1, loanGrowth: 14.5 },
        ],
        corporateAction:
          'Pembagian dividen interim tahun buku 2026 sebesar Rp50/saham telah direalisasikan pada November/Desember 2026 sesuai keterbukaan informasi perseroan.',
        catalysts: [
          'Dominasi CASA >81% menjaga margin bunga bersih (NIM) saat suku bunga acuan bertahan tinggi.',
          'Ekspansi transaksi perbankan digital (myBCA & BCA mobile) memperkuat fee-based income.',
          'Kualitas aset prima dengan rasio LAR (Loan at Risk) terus menurun.',
        ],
        risks: [
          'Valuasi premium (PBV ~4,75x) membuat saham sensitif terhadap arus keluar dana asing jangka pendek.',
          'Potensi normalisasi pertumbuhan kredit korporasi jika ekspansi investasi swasta melambat.',
        ],
        summary6: {
          s1: 'BBCA membukukan kinerja solid pada 9M 2026 dengan pertumbuhan kredit dua digit (+14,5% YoY) dan laba bersih Rp41,1 triliun (+12,8% YoY).',
          s2: 'Keunggulan dana murah (CASA 81,6%) dan rasio kredit bermasalah yang rendah (NPL 1,95%) menjadi penopang utama profitabilitas.',
          s3: 'Persaingan penghimpunan DPK di industri perbankan nasional serta sensitivitas arus modal asing terhadap saham berkapitalisasi terbesar di BEI.',
          s4: 'Risiko arus keluar dana asing (foreign outflow) jika DXY kembali menguat tajam dan menekan Rupiah.',
          s5: 'Margin bunga bersih (NIM) dan efisiensi biaya operasional (CIR) menunjukkan perbaikan konsisten dibandingkan periode yang sama tahun lalu.',
          s6: 'Tren pertumbuhan kredit korporasi Q4 2026, rasio CASA, serta pengumuman dividen final pada RUPS tahunan mendatang.',
        },
      },
    },

    BBRI: {
      ticker: 'BBRI',
      name: 'PT Bank Rakyat Indonesia (Persero) Tbk',
      sector: 'Keuangan — Perbankan (Fokus UMKM)',
      price: 'Rp4.380',
      priceNum: 4380,
      dailyChange: '-1,13%',
      dailyDir: 'down',
      weeklyChange: '-1,80%',
      weeklyDir: 'down',
      monthlyChange: '-6,41%',
      monthlyDir: 'down',
      volume: '215,6 Juta Saham',
      value: 'Rp944,3 Miliar',
      marketCap: 'Rp663,8 Triliun',
      lastDate: '8 Des 2026',
      irUrl: 'https://ir-bri.com',
      valuation: {
        per: '11,2x',
        pbv: '2,08x',
        avg5yPer: '14,5x',
        avg5yPbv: '2,42x',
        der: '5,15x (Bank/DPK)',
        debtToAsset: '83,7%',
        avgPrice1M: 'Rp4.320',
        divYield: '6,85%',
        roe: '18,9%',
        latestPerf: 'Laba Bersih 9M 2026 Rp45,4 T (+2,6% YoY)',
      },
      bandarmology1M: {
        inflow: '+Rp5,31 T',
        outflow: '-Rp8,76 T',
        netFlow: '-Rp3,45 T',
        status: 'Big Distribution',
        avgBandar: 'Rp4.320',
        topBuyers: 'XL, CC, PD',
        topSellers: 'BK, AK, ZP',
      },
      series: {
        '1D': [4430, 4420, 4410, 4420, 4400, 4390, 4400, 4390, 4380, 4390, 4380],
        '5D': [4460, 4440, 4410, 4430, 4380],
        '1W': [4460, 4440, 4410, 4430, 4380],
        '1M': [4680, 4710, 4620, 4550, 4490, 4420, 4360, 4430, 4380],
        '3M': [5125, 5050, 4890, 4750, 4680, 4420, 4380],
        '6M': [4720, 4850, 5020, 5125, 4750, 4450, 4380],
        '1Y': [4950, 5100, 4820, 4720, 5020, 4750, 4380],
      },
      fundamentals: {
        period: 'Laporan Keuangan Resmi 9M 2026 (s.d. 30 Sep 2026)',
        source: 'IR BRI & Keterbukaan Informasi IDX',
        kpis: [
          { label: 'Pertumbuhan Kredit Konsolidasi', val: '+8,2% YoY', note: 'Selektif menjaga kualitas aset' },
          { label: 'Porsi Kredit UMKM', val: '81,4%', note: 'Fokus utama segmen mikro & ultra mikro' },
          { label: 'Pertumbuhan DPK', val: '+7,5% YoY', note: 'CASA terjaga di kisaran 64,2%' },
          { label: 'Net Interest Margin (NIM)', val: '7,65%', note: 'Tertinggi di jajaran Big 4 Banks' },
          { label: 'NPL Gross', val: '2,98%', note: 'Terkendali dengan pencadangan tebal' },
          { label: 'Cost of Credit (CoC)', val: '3,12%', note: 'Masih tinggi akibat pembersihan mikro' },
          { label: 'Laba Bersih (9M 2026)', val: 'Rp45,4 Triliun', note: 'Tumbuh moderat +2,6% YoY' },
          { label: 'Return on Equity (ROE)', val: '18,9%', note: 'Didukung struktur permodalan kuat (CAR >25%)' },
        ],
        financialTrend: [
          { period: '9M 2024', netProfit: 45.3, loanGrowth: 8.2 },
          { period: '9M 2025', netProfit: 44.3, loanGrowth: 8.0 },
          { period: '9M 2026', netProfit: 45.4, loanGrowth: 8.2 },
        ],
        corporateAction:
          'Komitmen rasio pembagian dividen tinggi (payout ratio historis 80%–85%) didukung permodalan CAR >25%, serta penyaluran KUR pemerintah.',
        catalysts: [
          'Valuasi terdiskon (PBV ~2,08x vs rata-rata historis 5 tahun ~2,4x) dengan potensi dividend yield menarik.',
          'Sinergi ekosistem Ultra Mikro (BRI, Pegadaian, PNM) meningkatkan inklusi dan imbal hasil aset.',
          'Potensi penurunan Cost of Credit secara bertahap seiring selesainya siklus restrukturisasi kredit mikro.',
        ],
        risks: [
          'Tekanan kualitas aset pada segmen mikro dan kecil apabila daya beli masyarakat lapisan bawah melambat.',
          'Sensitivitas tinggi terhadap arus jual investor asing (top net sell 1 bulan terakhir).',
        ],
        summary6: {
          s1: 'BBRI mencatatkan laba bersih 9M 2026 sebesar Rp45,4 triliun dengan fokus utama pada penguatan pencadangan dan kualitas kredit mikro.',
          s2: 'NIM konsolidasi tetap tinggi di 7,65% berkat kontribusi ekosistem Ultra Mikro (Pegadaian & PNM) serta pendapatan berbasis komisi.',
          s3: 'Biaya pencadangan (Cost of Credit) di kisaran 3,1% menahan laju pertumbuhan laba bersih jangka pendek.',
          s4: 'Risiko kenaikan NPL segmen UMKM jika suku bunga bertahan tinggi lebih lama dan daya beli segmen bawah tertekan.',
          s5: 'Manajemen memperketat underwriting kredit baru di segmen mikro dibandingkan ekspansi agresif tahun sebelumnya.',
          s6: 'Penurunan rasio pembentukan NPL baru (NPL formation), arah Cost of Credit di bawah 3,0%, dan kebijakan dividen interim/final.',
        },
      },
    },

    TLKM: {
      ticker: 'TLKM',
      name: 'PT Telkom Indonesia (Persero) Tbk',
      sector: 'Infrastruktur — Telekomunikasi',
      price: 'Rp2.840',
      priceNum: 2840,
      dailyChange: '+1,43%',
      dailyDir: 'up',
      weeklyChange: '+2,16%',
      weeklyDir: 'up',
      monthlyChange: '+3,27%',
      monthlyDir: 'up',
      volume: '92,1 Juta Saham',
      value: 'Rp261,5 Miliar',
      marketCap: 'Rp281,3 Triliun',
      lastDate: '8 Des 2026',
      irUrl: 'https://www.telkom.co.id/sites/investor-relations',
      valuation: {
        per: '11,8x',
        pbv: '1,98x',
        avg5yPer: '14,6x',
        avg5yPbv: '2,55x',
        der: '0,92x',
        debtToAsset: '47,9%',
        avgPrice1M: 'Rp2.810',
        divYield: '6,25%',
        roe: '17,2%',
        latestPerf: 'Pendapatan 9M 2026 Rp112,8 T (+1,8% YoY)',
      },
      bandarmology1M: {
        inflow: '+Rp2,89 T',
        outflow: '-Rp2,25 T',
        netFlow: '+Rp645 M',
        status: 'Big Accumulation',
        avgBandar: 'Rp2.810',
        topBuyers: 'AK, BK, ZP',
        topSellers: 'XL, YP, PD',
      },
      series: {
        '1D': [2800, 2810, 2810, 2820, 2810, 2820, 2830, 2830, 2820, 2830, 2840],
        '5D': [2780, 2790, 2810, 2800, 2840],
        '1W': [2780, 2790, 2810, 2800, 2840],
        '1M': [2750, 2730, 2710, 2740, 2760, 2790, 2780, 2800, 2840],
        '3M': [2980, 2920, 2850, 2790, 2750, 2780, 2840],
        '6M': [2890, 2940, 3020, 2980, 2790, 2770, 2840],
        '1Y': [3150, 3080, 2950, 2890, 3020, 2790, 2840],
      },
      fundamentals: {
        period: 'Laporan Keuangan Resmi 9M 2026 (s.d. 30 Sep 2026)',
        source: 'IR Telkom Indonesia & Keterbukaan Informasi IDX',
        kpis: [
          { label: 'Pendapatan Konsolidasi', val: 'Rp112,8 Triliun', note: 'Tumbuh moderat +1,8% YoY' },
          { label: 'Laba Bersih (9M 2026)', val: 'Rp17,9 Triliun', note: 'Tertekan normalisasi nilai investasi' },
          { label: 'EBITDA', val: 'Rp56,9 Triliun', note: 'Arus kas operasional tetap kuat' },
          { label: 'Margin EBITDA', val: '50,4%', note: 'Efisiensi jaringan & integrasi FMC' },
          { label: 'ARPU Seluler (Telkomsel)', val: 'Rp45.200', note: 'Persaingan paket data ketat' },
          { label: 'Pelanggan IndiHome (B2C)', val: '9,4 Juta', note: 'Penetrasi fixed broadband meningkat' },
          { label: 'Belanja Modal (CAPEX)', val: 'Rp17,8 Triliun', note: 'Fokus fiber optik, BTS 4G/5G, & Data Center' },
          { label: 'Net Debt / EBITDA', val: '0,48x', note: 'Neraca sangat sehat & konservatif' },
        ],
        financialTrend: [
          { period: '9M 2024', netProfit: 17.7, loanGrowth: 50.5 },
          { period: '9M 2025', netProfit: 18.2, loanGrowth: 50.2 },
          { period: '9M 2026', netProfit: 17.9, loanGrowth: 50.4 },
        ],
        corporateAction:
          'Penguatan struktur bisnis B2B Digital Infrastructure (Data Center NeutraDC & fiber optik) serta konsistensi dividen payout ratio ~70%–75%.',
        catalysts: [
          'Akumulasi investor asing (+Rp645 M dalam 1 bulan) seiring valuasi yang mendekati level terendah multi-tahun.',
          'Pertumbuhan segmen Fixed Broadband (IndiHome) dan monetisasi bisnis Data Center / B2B.',
          'Arus kas bebas (Free Cash Flow) kuat untuk menopang dividen tahunan.',
        ],
        risks: [
          'Kompetisi harga paket data seluler (Telkomsel Lite vs operator kompetitor) menekan pertumbuhan ARPU.',
          'Kebutuhan CAPEX infrastruktur jangka panjang untuk menjaga keunggulan jaringan.',
        ],
        summary6: {
          s1: 'TLKM mempertahankan margin EBITDA di atas 50% (50,4%) pada 9M 2026 dengan pendapatan Rp112,8 triliun.',
          s2: 'Pertumbuhan pelanggan fixed broadband IndiHome dan efisiensi pasca-integrasi Fixed-Mobile Convergence (FMC) menopang arus kas.',
          s3: 'Perang tarif data seluler di segmen entry-level menahan kenaikan ARPU Telkomsel.',
          s4: 'Risiko kompresi margin jika operator kompetitor kembali agresif menurunkan harga paket data.',
          s5: 'Arus dana asing mulai berbalik mencatatkan net buy pada saham TLKM dalam 30 hari terakhir.',
          s6: 'Perkembangan ARPU seluler kuartalan, monetisasi aset data center, dan rasio CAPEX terhadap pendapatan.',
        },
      },
    },
  },

  allNews: [
    {
      id: 'n1',
      title: 'Bank Indonesia Naikkan BI-Rate ke 6,00%, Deposit Facility 5,25% & Lending Facility 6,75%',
      source: 'Bank Indonesia',
      date: 'RDG BI Terbaru',
      category: 'Ekonomi Indonesia',
      ticker: 'ALL',
      sentiment: 'Netral',
      summary: 'Rapat Dewan Gubernur BI menaikkan BI-Rate sebesar 25 bps menjadi 6,00%, Deposit Facility naik 25 bps ke 5,25%, dan Lending Facility naik 25 bps ke 6,75% untuk menjaga stabilitas Rupiah.',
      impact: 'Menjaga daya tarik imbal hasil SBN, namun meningkatkan biaya dana perbankan menengah.',
      url: 'https://www.bi.go.id',
    },
    {
      id: 'n2',
      title: 'Investor Asing Catatkan Net Buy Rp645 Miliar di Saham TLKM Selama Sebulan Terakhir',
      source: 'Bursa Efek Indonesia',
      date: '6 Des 2026',
      category: 'TLKM',
      ticker: 'TLKM',
      sentiment: 'Positif',
      summary: 'Di tengah tekanan jual asing pada sektor perbankan, saham Telkom Indonesia justru mencatatkan akumulasi bersih investor asing seiring valuasi PBV di bawah 2x.',
      impact: 'Menopang rebound harga saham TLKM (+3,27% dalam 1 bulan) mengungguli IHSG.',
      url: 'https://www.idx.co.id',
    },
    {
      id: 'n3',
      title: 'BBRI Perkuat Pencadangan Kredit Mikro di Tengah Tekanan Jual Asing Akhir Tahun',
      source: 'Kontan',
      date: '4 Des 2026',
      category: 'BBRI',
      ticker: 'BBRI',
      sentiment: 'Negatif',
      summary: 'Saham BBRI terkoreksi -6,41% dalam sebulan terakhir seiring outflow investor asing sebesar Rp3,45 triliun yang mencermati rasio Cost of Credit segmen UMKM.',
      impact: 'Tekanan harga jangka pendek, namun valuasi PBV turun mendekati 2,0x.',
      url: 'https://www.kontan.co.id',
    },
    {
      id: 'n4',
      title: 'BBCA Pertahankan Rasio CASA 81,6% dan Pertumbuhan Kredit Dua Digit di 9M 2026',
      source: 'IR BCA',
      date: '18 Nov 2026',
      category: 'BBCA',
      ticker: 'BBCA',
      sentiment: 'Positif',
      summary: 'Bank Central Asia membukukan laba bersih Rp41,1 triliun pada sembilan bulan pertama 2026, ditopang ekspansi kredit korporasi dan kualitas aset dengan NPL 1,95%.',
      impact: 'Memperkuat posisi BBCA sebagai saham perbankan paling defensif di BEI.',
      url: 'https://www.bca.co.id/id/tentang-bca/hubungan-investor',
    },
    {
      id: 'n5',
      title: 'BPS Rilis Inflasi November 2026 Sebesar 1,85% YoY, Terkendali di Bawah Target',
      source: 'BPS',
      date: '2 Des 2026',
      category: 'Ekonomi Indonesia',
      ticker: 'ALL',
      sentiment: 'Positif',
      summary: 'Badan Pusat Statistik mencatat inflasi tahunan November 2026 berada pada level 1,85% YoY, mencerminkan pasokan pangan terjaga dan stabilitas harga.',
      impact: 'Mendukung stabilitas daya beli domestik dan sektor barang konsumen primer.',
      url: 'https://www.bps.go.id',
    },
    {
      id: 'n6',
      title: 'IHSG Bergerak Konsolidasi di Kisaran 7.285 di Tengah Rebalancing Akhir Tahun',
      source: 'CNBC Indonesia',
      date: '8 Des 2026',
      category: 'Pasar Saham',
      ticker: 'ALL',
      sentiment: 'Netral',
      summary: 'Indeks Harga Saham Gabungan menguat tipis +0,34% ke level 7.285,40 pada perdagangan terbaru setelah sempat menguji area support psikologis 7.180.',
      impact: 'Pasar berada dalam fase konsolidasi menanti katalis RDG BI dan FOMC Desember.',
      url: 'https://www.cnbcindonesia.com',
    },
    {
      id: 'n7',
      title: 'OJK Dorong Perbankan Tingkatkan Manajemen Risiko Kredit Segmen UMKM',
      source: 'OJK',
      date: '25 Nov 2026',
      category: 'Perbankan',
      ticker: 'BBRI',
      sentiment: 'Netral',
      summary: 'Otoritas Jasa Keuangan menekankan pentingnya kecukupan pencadangan (CKPN) perbankan nasional pasca berakhirnya kebijakan stimulus restrukturisasi pandemi.',
      impact: 'Menjaga ketahanan sistem perbankan jangka panjang meski menekan laba jangka pendek.',
      url: 'https://www.ojk.go.id',
    },
    {
      id: 'n8',
      title: 'Kompetisi Paket Data Seluler Ketat, Operator Fokus Efisiensi & Konvergensi FMC',
      source: 'Bisnis Indonesia',
      date: '29 Nov 2026',
      category: 'Telekomunikasi',
      ticker: 'TLKM',
      sentiment: 'Netral',
      summary: 'Operator telekomunikasi termasuk Telkomsel mengandalkan bundling fixed broadband dan layanan digital B2B untuk menjaga margin EBITDA di atas 50%.',
      impact: 'Pertumbuhan ARPU moderat, namun arus kas bebas tetap solid untuk dividen.',
      url: 'https://www.bisnis.com',
    },
    {
      id: 'n9',
      title: 'Kementerian Keuangan Jaga Kredibilitas Fiskal dan Penyerapan Lelang SBN Domestik',
      source: 'Kemenkeu',
      date: '27 Nov 2026',
      category: 'Kebijakan Pemerintah',
      ticker: 'ALL',
      sentiment: 'Positif',
      summary: 'Realisasi pembiayaan APBN berjalan sesuai jalur dengan dukungan kuat investor institusi domestik sehingga meredam lonjakan yield SBN 10 tahun.',
      impact: 'Menjaga biaya pinjaman pemerintah dan stabilitas pasar obligasi nasional.',
      url: 'https://www.kemenkeu.go.id',
    },
    {
      id: 'n10',
      title: 'Imbal Hasil US Treasury Bertahan Tinggi Jelang Pertemuan FOMC Desember 2026',
      source: 'CNBC Indonesia',
      date: '7 Des 2026',
      category: 'Ekonomi Global',
      ticker: 'ALL',
      sentiment: 'Negatif',
      summary: 'Ketahanan data ekonomi AS membuat pelaku pasar global bersikap berhati-hati terhadap laju pemangkasan suku bunga The Fed pada tahun 2027.',
      impact: 'Menahan penguatan mata uang negara berkembang termasuk Rupiah.',
      url: 'https://www.cnbcindonesia.com',
    },
  ],

  importantEvents: [
    { type: 'Pengumuman Suku Bunga', status: 'TERKONFIRMASI', title: 'BI-Rate Naik 25 bps ke 6,00% (DF 5,25% | LF 6,75%)', date: 'RDG BI Terbaru', detail: 'Keputusan resmi Bank Indonesia menaikkan BI-Rate ke 6,00%, Deposit Facility ke 5,25% (+25 bps), dan Lending Facility ke 6,75% (+25 bps).' },
    { type: 'Aksi Korporasi', status: 'TERKONFIRMASI', title: 'Realisasi Dividen Interim BBCA Tahun Buku 2026', date: 'Nov–Des 2026', detail: 'Pembagian dividen interim sesuai keterbukaan informasi resmi perseroan di IDX.' },
    { type: 'Laporan Keuangan', status: 'TERKONFIRMASI', title: 'Publikasi Laporan Keuangan 9M 2026 (BBCA, BBRI, TLKM)', date: 'Nov 2026', detail: 'Seluruh emiten watchlist telah merilis laporan keuangan audit/terbatas kuartal III.' },
    { type: 'Peristiwa Industri', status: 'TERKONFIRMASI', title: 'Konsolidasi Layanan Fixed-Mobile Convergence (FMC) Telkomsel-IndiHome', date: 'Q4 2026', detail: 'Integrasi operasional terus berjalan untuk efisiensi CAPEX jaringan.' },
    { type: 'Kebijakan Pemerintah', status: 'BELUM TERVERIFIKASI', title: 'Spekulasi Perpanjangan Skema Insentif PPN DTP Properti Tahun 2027', date: 'Des 2026', detail: 'Masih menunggu Peraturan Menteri Keuangan (PMK) resmi yang diundangkan.' },
    { type: 'Aksi Korporasi', status: 'BELUM TERVERIFIKASI', title: 'Rumor Kenaikan Rasio Dividen Final BUMN Perbankan & Telko Tahun Buku 2026', date: 'Des 2026', detail: 'Keputusan final baru akan ditetapkan pada RUPST Kuartal I/II 2027.' },
  ],

  researchCategories: [
    'Market Overview',
    'Stock Analysis',
    'Fundamental Analysis',
    'Technical Analysis',
    'Economic News',
    'Sector Analysis',
    'Corporate Action',
    'Foreign Flow',
    'Risk Analysis',
    'Custom Research',
  ],

  presetQuestions: [
    'Mengapa IHSG melemah dalam satu bulan terakhir?',
    'Apa penyebab saham BBRI turun dalam satu bulan terakhir?',
    'Bagaimana prospek industri perbankan Indonesia?',
    'Apa dampak kenaikan BI-Rate ke 6,00% terhadap BBCA?',
    'Bagaimana persaingan Telkomsel dan operator lainnya?',
    'Saham sektor apa yang paling kuat selama 30 hari terakhir?',
    'Apa katalis dan risiko terbaru untuk TLKM?',
    'Bagaimana pengaruh pelemahan rupiah terhadap saham perbankan?',
    'Apakah ada aksi korporasi terbaru dari BBCA?',
    'Apa perkembangan terbaru terkait arus dana asing di BEI?',
  ],

  opportunities: [
    {
      area: 'Sektor dengan Momentum Positif',
      title: 'Sektor Energi (+3,42% 1M) & Bahan Baku (+2,15% 1M)',
      detail: 'Didorong stabilitas harga batu bara acuan dan lindung nilai komoditas logam mulia/mineral saat pasar ekuitas bergerak sideways.',
    },
    {
      area: 'Perkembangan Fundamental Menarik',
      title: 'Ketahanan Margin Bunga Bersih (NIM) & CASA Perbankan Besar',
      detail: 'BBCA mempertahankan CASA 81,6% dengan pertumbuhan kredit +14,5% YoY, menunjukkan kemampuan menyalurkan kredit berkualitas tanpa perang bunga deposito.',
    },
    {
      area: 'Emiten dengan Katalis Positif & Akumulasi Asing',
      title: 'TLKM Mencatatkan Net Foreign Buy +Rp645 Miliar (1M)',
      detail: 'Valuasi PBV di bawah 2,0x, margin EBITDA >50%, serta ekspansi bisnis Data Center dan Fixed Broadband menarik minat akumulasi investor institusi.',
    },
    {
      area: 'Perubahan Sentimen Signifikan',
      title: 'Melandainya Intensitas Outflow Asing pada Awal Desember 2026',
      detail: 'Tekanan jual bersih mingguan asing menyusut dari -Rp1,82 T pada pertengahan November menjadi berbalik +Rp0,28 T pada 8 Desember 2026.',
    },
    {
      area: 'Perkembangan Makroekonomi Pendukung',
      title: 'Inflasi Rendah (1,85% YoY) & Cadangan Devisa Kuat (USD 150,2 M)',
      detail: 'Stabilitas harga domestik memberi ruang kebijakan moneter yang terukur serta menjaga daya beli konsumsi rumah tangga.',
    },
  ],

  risks: [
    { severity: 'TINGGI', title: 'Pelemahan Nilai Tukar Rupiah (USD/IDR ~Rp15.915)', desc: 'Mendekati level psikologis Rp16.000/USD dapat menahan BI menurunkan suku bunga dan memicu kehati-hatian investor asing.' },
    { severity: 'TINGGI', title: 'Arus Dana Asing Keluar (Net Foreign Sell -Rp6,42 T / 1M)', desc: 'Tekanan jual berkelanjutan pada Big Banks dapat membatasi penguatan indeks IHSG jangka pendek.' },
    { severity: 'TINGGI', title: 'Kualitas Kredit Segmen Mikro & UMKM (CoC BBRI ~3,12%)', desc: 'Pemulihan daya beli segmen masyarakat berpenghasilan rendah yang lambat berisiko mempertahankan biaya pencadangan tetap tinggi.' },
    { severity: 'MENENGAH', title: 'Suku Bunga Global (The Fed) Bertahan Tinggi Lebih Lama', desc: 'Yield US Treasury di atas 4,2% menjaga daya tarik aset dolar AS dibandingkan pasar negara berkembang.' },
    { severity: 'MENENGAH', title: 'Kompetisi Tarif Data di Industri Telekomunikasi', desc: 'Persaingan harga paket seluler entry-level dapat membatasi pertumbuhan ARPU Telkomsel (TLKM).' },
    { severity: 'MENENGAH', title: 'Perubahan Arah Suku Bunga & Likuiditas Perbankan (LDR)', desc: 'Persaingan penghimpunan Dana Pihak Ketiga (DPK) berpotensi meningkatkan biaya dana (Cost of Fund) bank menengah.' },
    { severity: 'MENENGAH', title: 'Moderasi Daya Beli Kelas Menengah', desc: 'Tercermin pada kinerja sektor Barang Konsumen Non-Primer (-1,80% 1M) yang masih selektif.' },
    { severity: 'RENDAH-MENENGAH', title: 'Risiko Regulasi & Penyesuaian Kebijakan Fiskal/Pajak', desc: 'Pelaku pasar mencermati implementasi kebijakan tarif pajak, royalti komoditas, dan ketentuan sektor keuangan.' },
    { severity: 'MENENGAH', title: 'Risiko Geopolitik & Rantai Pasok Global', desc: 'Ketegangan geopolitik dan kebijakan tarif perdagangan global dapat memengaruhi harga energi dan ekspor Indonesia.' },
    { severity: 'MENENGAH', title: 'Volatilitas Pasar Global Menjelang Tutup Buku Akhir Tahun', desc: 'Likuiditas perdagangan cenderung menipis di paruh kedua Desember sehingga pergerakan indeks dapat lebih fluktuatif.' },
  ],

  bullBearMatrix: [
    {
      factor: 'Ekonomi Indonesia',
      bullish: 'PDB tumbuh stabil ~5,0% YoY, inflasi rendah (1,85% YoY), dan cadangan devisa >USD 150 M menopang konsumsi domestik.',
      bearish: 'Perlambatan ekspor komoditas dan moderasi daya beli kelas menengah menahan akselerasi pertumbuhan di atas 5,2%.',
      indicators: 'PDB BPS, Inflasi Bulanan, Indeks Keyakinan Konsumen (IKK)',
    },
    {
      factor: 'Suku Bunga (BI-Rate)',
      bullish: 'Inflasi rendah membuka peluang pelonggaran BI-Rate dari 6,00% begitu tekanan eksternal mereda, menurunkan biaya dana.',
      bearish: 'BI terpaksa mempertahankan BI-Rate tinggi di 6,00% (DF 5,25%, LF 6,75%) lebih lama demi menjaga stabilitas Rupiah.',
      indicators: 'RDG BI Bulanan, FOMC Dot Plot, Yield SRBI',
    },
    {
      factor: 'Rupiah (USD/IDR)',
      bullish: 'Surplus neraca dagang berlanjut dan intervensi BI mengembalikan USD/IDR ke bawah Rp15.700.',
      bearish: 'Penguatan DXY menembus resistensi global mendorong USD/IDR menguji level psikologis Rp16.000.',
      indicators: 'Kurs JISDOR BI, Indeks Dolar AS (DXY), Neraca Dagang',
    },
    {
      factor: 'IHSG',
      bullish: 'Berakhirnya rebalancing akhir tahun memicu kembalinya aliran dana asing (January Effect) menembus resistensi 7.420.',
      bearish: 'Outflow asing berlanjut di saham berkapitalisasi besar menekan IHSG menguji support kuat 7.150.',
      indicators: 'Net Foreign Flow IDX, Volume Transaksi Harian, MA50',
    },
    {
      factor: 'Sektor Perbankan',
      bullish: 'Pertumbuhan kredit tetap solid 10%–12%, likuiditas membaik, dan rasio dividen tinggi menarik investor institusi.',
      bearish: 'Persaingan DPK menaikkan Cost of Fund dan risiko kredit UMKM menahan pertumbuhan laba bersih.',
      indicators: 'Statistik Perbankan Indonesia (OJK), NIM, NPL, LDR',
    },
    {
      factor: 'Sektor Telekomunikasi',
      bullish: 'Efisiensi pasca-konsolidasi operator, pertumbuhan fixed broadband, dan permintaan data center mendorong margin EBITDA.',
      bearish: 'Perang harga paket data seluler kembali memanas sehingga menggerus ARPU industri.',
      indicators: 'ARPU Kuartalan, Trafik Data, Rasio CAPEX/Revenue',
    },
    {
      factor: 'BBCA',
      bullish: 'CASA >81% dan kualitas aset terbaik (NPL <2%) menjaga pertumbuhan laba dua digit secara konsisten.',
      bearish: 'Valuasi premium (PBV ~4,75x) rentan mengalami aksi ambil untung saat manajer investasi global mengurangi bobot EM.',
      indicators: 'Pertumbuhan Kredit, CASA Ratio, Net Foreign Flow BBCA',
    },
    {
      factor: 'BBRI',
      bullish: 'Valuasi terdiskon (PBV ~2,08x), dividend yield ~6,8%, dan mulai menurunnya biaya pencadangan (CoC) segmen mikro.',
      bearish: 'NPL segmen mikro dan kecil bertahan tinggi sehingga CoC tetap berada di atas 3,0%.',
      indicators: 'Cost of Credit (CoC), NPL Mikro, Realisasi KUR',
    },
    {
      factor: 'TLKM',
      bullish: 'Akumulasi asing berlanjut, monetisasi data center NeutraDC, dan dividen konsisten dari arus kas bebas yang kuat.',
      bearish: 'Stagnasi pendapatan seluler Telkomsel akibat kompetisi tarif dari operator pesaing.',
      indicators: 'ARPU Telkomsel, Pertumbuhan Pelanggan IndiHome, Margin EBITDA',
    },
  ],
};

export function generateResearchBrief(query: string): ResearchBrief {
  const qLower = query.toLowerCase();

  if (qLower.includes('bbri')) {
    return {
      title: query,
      s1: 'Saham BBRI mengalami koreksi -6,41% dalam satu bulan terakhir (ke Rp4.380) terutama dipicu oleh arus keluar dana investor asing (net foreign sell Rp3,45 triliun) dan kehati-hatian pasar terhadap rasio pencadangan kredit (Cost of Credit) pada segmen UMKM/mikro.',
      s2: 'Harga snapshot Rp4.380 (-1,13% harian, -6,41% 1M) | Laba bersih 9M 2026 Rp45,4 triliun (+2,6% YoY) | NIM 7,65% | NPL Gross 2,98% | Cost of Credit 3,12% | PBV ~2,08x.',
      s3: 'Investor institusi global melakukan penyesuaian portofolio perbankan emerging markets menjelang tutup tahun 2026 sementara OJK mendorong disiplin pencadangan pasca-restrukturisasi kredit.',
      s4: 'Tekanan jual asing menekan harga jangka pendek, namun secara valuasi PBV BBRI telah terdiskon di bawah rata-rata historis 5 tahunnya (~2,4x) dengan potensi dividend yield ~6,85%.',
      s5: [
        'NIM konsolidasi tetap tertinggi di antara bank besar (7,65%) ditopang ekosistem Ultra Mikro.',
        'Permodalan sangat kuat (CAR >25%) mendukung rasio pembagian dividen yang tinggi.',
        'Valuasi relatif murah dibanding historis.',
      ],
      s6: [
        'Pembentukan NPL baru di segmen mikro apabila daya beli masyarakat lapisan bawah melambat.',
        'Arus dana asing masih mencatatkan distribusi bersih pada awal Desember 2026.',
      ],
      s7: 'Koreksi BBRI mencerminkan kombinasi arus modal global dan siklus pembersihan kualitas aset mikro, bukan pelemahan struktur permodalan. Investor perlu memantau penurunan Cost of Credit di bawah 3,0% pada kuartal berikutnya.',
      s8: [
        { name: 'Investor Relations BRI', url: 'https://ir-bri.com' },
        { name: 'Bursa Efek Indonesia (IDX)', url: 'https://www.idx.co.id' },
      ],
    };
  }

  if (qLower.includes('bbca')) {
    return {
      title: query,
      s1: 'BBCA menunjukkan ketahanan fundamental paling solid di sektor perbankan dengan laba bersih 9M 2026 tumbuh +12,8% YoY, namun pergerakan harga sahamnya berkonsolidasi akibat aksi ambil untung asing dan kenaikan BI-Rate ke 6,00%.',
      s2: 'Harga Rp10.125 | Laba bersih 9M 2026 Rp41,1 triliun | Pertumbuhan Kredit +14,5% YoY | CASA Ratio 81,6% | NPL Gross 1,95% | BI-Rate 6,00% (DF 5,25%, LF 6,75%).',
      s3: 'Perseroan telah merealisasikan pembagian dividen interim tahun buku 2026 sebesar Rp50/saham dan mempertahankan rasio likuiditas sangat longgar.',
      s4: 'Kenaikan BI-Rate ke 6,00% (Deposit Facility 5,25%, Lending Facility 6,75%) secara relatif menguntungkan BBCA dibanding bank lain karena 81,6% dananya berasal dari CASA berbiaya murah sehingga NIM terjaga di 5,82%.',
      s5: [
        'Dominasi dana murah (CASA 81,6%) dan kualitas aset terbaik (NPL 1,95%).',
        'Pertumbuhan kredit dua digit di atas rata-rata industri.',
        'Likuiditas tinggi dan tata kelola yang konsisten.',
      ],
      s6: [
        'Valuasi premium (PBV ~4,75x) membuat BBCA sering dijadikan sumber likuiditas saat dana asing keluar dari Indonesia.',
        'Potensi moderasi pertumbuhan kredit jika ekspansi korporasi melambat.',
      ],
      s7: 'BBCA tetap menjadi jangkar defensif di sektor keuangan Indonesia. Fluktuasi jangka pendek lebih banyak dipengaruhi arus modal asing makro ketimbang perubahan fundamental internal.',
      s8: [
        { name: 'Hubungan Investor BCA', url: 'https://www.bca.co.id/id/tentang-bca/hubungan-investor' },
        { name: 'Bank Indonesia', url: 'https://www.bi.go.id' },
      ],
    };
  }

  if (qLower.includes('tlkm') || qLower.includes('telkomsel')) {
    return {
      title: query,
      s1: 'TLKM mengungguli IHSG dalam 30 hari terakhir (+3,27% 1M ke Rp2.840) ditopang oleh kembalinya arus beli bersih investor asing (+Rp645 miliar), valuasi terdiskon (PBV <2x), serta efisiensi integrasi Fixed-Mobile Convergence (FMC).',
      s2: 'Harga Rp2.840 (+1,43% harian, +3,27% 1M) | Pendapatan 9M 2026 Rp112,8 triliun (+1,8% YoY) | Margin EBITDA 50,4% | Pelanggan IndiHome B2C 9,4 juta | ARPU Seluler Rp45.200.',
      s3: 'Telkom terus memperluas kapasitas pusat data (NeutraDC) dan infrastruktur fiber optik B2B untuk mengimbangi ketatnya kompetisi paket data seluler.',
      s4: 'Meski pertumbuhan pendapatan seluler moderat akibat perang tarif entry-level, kemampuan menjaga margin EBITDA >50% memastikan arus kas bebas tetap kuat untuk dividen.',
      s5: [
        'Akumulasi bersih investor asing berbalik positif dalam sebulan terakhir.',
        'Pertumbuhan fixed broadband IndiHome dan ekspansi Data Center.',
        'Neraca konservatif (Net Debt/EBITDA 0,48x) dan dividend yield ~6,25%.',
      ],
      s6: [
        'Kompetisi harga kuota data antar operator seluler menahan kenaikan ARPU Telkomsel.',
        'Kebutuhan CAPEX jaringan yang berkelanjutan.',
      ],
      s7: 'TLKM menawarkan profil defensif dengan valuasi menarik dan dukungan arus kas operasional yang kuat, meski katalis pertumbuhan top-line masih bertahap.',
      s8: [
        { name: 'Investor Relations Telkom Indonesia', url: 'https://www.telkom.co.id/sites/investor-relations' },
        { name: 'Bursa Efek Indonesia (IDX)', url: 'https://www.idx.co.id' },
      ],
    };
  }

  if (
    qLower.includes('ihsg') ||
    qLower.includes('asing') ||
    qLower.includes('sektor') ||
    qLower.includes('rupiah')
  ) {
    return {
      title: query,
      s1: 'IHSG terkoreksi moderat -1,42% dalam 1 bulan terakhir ke level 7.285,40 akibat arus keluar investor asing sebesar Rp6,42 triliun pada saham perbankan besar dan tekanan nilai tukar Rupiah (USD/IDR Rp15.915), sementara sektor Energi (+3,42%) dan Bahan Baku (+2,15%) menjadi penopang utama.',
      s2: 'IHSG | USD/IDR | BI-Rate: 6,00% (DF 5,25%, LF 6,75%) | Inflasi: 1,85% YoY | Net Foreign 1M: -Rp6,42 T | Sektor Terkuat 1M: Energi (+3,42%).',
      s3: 'Pelaku pasar global menyesuaikan ekspektasi suku bunga The Fed menjelang FOMC Desember 2026 dan melakukan rebalancing portofolio tutup tahun.',
      s4: 'Pelemahan Rupiah mendekati Rp16.000 mendorong rotasi dari saham perbankan berbobot besar ke emiten berbasis komoditas ekspor (Energi & Bahan Baku) serta telekomunikasi (TLKM).',
      s5: [
        'Fundamental makro domestik tetap kuat (inflasi 1,85% YoY, cadangan devisa USD 150,2 M).',
        'Outflow mingguan asing mulai mereda pada pekan pertama Desember 2026.',
      ],
      s6: [
        'Volatilitas nilai tukar Rupiah dan imbal hasil obligasi AS menjelang keputusan FOMC.',
        'Likuiditas perdagangan akhir tahun yang cenderung menipis.',
      ],
      s7: 'Pasar berada dalam fase konsolidasi sehat (Sideways). Stabilitas Rupiah dan meredanya aksi jual asing di Big Banks menjadi kunci pemulihan IHSG selanjutnya.',
      s8: [
        { name: 'Bursa Efek Indonesia (IDX)', url: 'https://www.idx.co.id' },
        { name: 'Bank Indonesia', url: 'https://www.bi.go.id' },
        { name: 'Badan Pusat Statistik (BPS)', url: 'https://www.bps.go.id' },
      ],
    };
  }

  return {
    title: query,
    s1: 'Industri perbankan Indonesia menunjukkan ketahanan profitabilitas dan permodalan yang solid, namun menghadapi divergensi kinerja antar segmen kredit di tengah suku bunga acuan BI-Rate 6,00% (Deposit Facility 5,25%, Lending Facility 6,75%).',
    s2: 'BI-Rate: 6,00% (DF 5,25%, LF 6,75%) | Pertumbuhan Kredit BBCA +14,5% YoY (NPL 1,95%) vs BBRI +8,2% YoY (NPL 2,98%, CoC 3,12%) | Net Foreign Outflow Sektor Keuangan 1M: -Rp6,55 T.',
    s3: 'Bank dengan basis dana murah (CASA) tinggi dan fokus kredit korporasi unggul dalam menjaga margin, sementara bank dengan eksposur UMKM/mikro memprioritaskan pencadangan risiko kredit.',
    s4: 'Tekanan jual asing pada indeks sektor keuangan (-2,35% 1M) menciptakan peluang valuasi bagi investor jangka menengah sambil menanti siklus penurunan suku bunga di tahun 2027.',
    s5: [
      'Rasio kecukupan modal (CAR) perbankan besar berada di atas 25%.',
      'Imbal hasil dividen (dividend yield) perbankan BUMN tetap kompetitif.',
      'Inflasi domestik rendah (1,85% YoY) menjaga stabilitas makro.',
    ],
    s6: [
      'Persaingan likuiditas DPK menjaga biaya dana (Cost of Fund) tetap ketat.',
      'Risiko kualitas aset pada segmen mikro dan konsumer berpendapatan rendah.',
    ],
    s7: 'Sektor perbankan tetap menjadi tulang punggung IHSG dengan fundamental kuat, namun selektivitas berdasarkan struktur CASA dan kualitas aset menjadi faktor pembeda utama.',
    s8: [
      { name: 'Otoritas Jasa Keuangan (OJK)', url: 'https://www.ojk.go.id' },
      { name: 'Bank Indonesia', url: 'https://www.bi.go.id' },
      { name: 'Bursa Efek Indonesia', url: 'https://www.idx.co.id' },
    ],
  };
}

export function buildGeminiPrompt(
  query: string,
  ticker: string,
  category: string,
  period: string,
): string {
  const q =
    query.trim() ||
    'Analisis perkembangan pasar modal Indonesia, IHSG, BBCA, BBRI, dan TLKM';
  return `Bertindaklah sebagai Senior Equity & Macro Research Analyst Pasar Modal Indonesia. Lakukan Deep Research menggunakan sumber resmi terbaru (IDX, Bank Indonesia, BPS, OJK, Kemenkeu, dan keterbukaan informasi emiten) untuk menjawab pertanyaan berikut:\n\nPertanyaan Riset: "${q}"\nFokus Emiten/Objek: ${ticker}\nKategori Riset: ${category}\nPeriode Acuan: ${period} (per tanggal riset terbaru)\n\nSusun jawaban dengan struktur:\n1. Jawaban Singkat\n2. Fakta dan Data Terbaru [FAKTA] (cantumkan tanggal & sumber)\n3. Perkembangan atau Berita Terkait\n4. Analisis Dampak terhadap Pasar/Emiten [ANALISIS]\n5. Faktor Positif\n6. Risiko atau Faktor Negatif\n7. Kesimpulan Objektif (tanpa rekomendasi beli/jual/tahan)\n8. Daftar Sumber & Tautan Resmi.`;
}
