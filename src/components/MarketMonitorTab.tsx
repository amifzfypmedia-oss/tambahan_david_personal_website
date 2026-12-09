import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  ExternalLink,
  Globe,
  Grid2X2,
  Landmark,
  Layers,
  Radio,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  CryptoCoinData,
  DashboardData,
  LiveMoverItem,
  LiveQuoteData,
  PeriodKey,
  SectorPeriodKey,
} from '../data/dashboardData';
import {
  BIBIT_BOND_INSTRUMENTS,
  computeLivePbv,
  computeLivePer,
  formatBillionIdr,
  IDX_FUNDAMENTALS_MAP,
  LiveGlobalIndexItem,
  LiveUsStockItem,
  MSCI_INDONESIA_CONSTITUENTS,
  US_FUNDAMENTALS_MAP,
} from '../data/multiAssetData';
import { InteractiveLineChart } from './InteractiveLineChart';
import { BrokerBandarPanel } from './BrokerBandarPanel';

export type AssetHubTab = 'id_stocks' | 'us_stocks' | 'bonds' | 'crypto' | 'msci_global';

interface MarketMonitorTabProps {
  data: DashboardData;
  liveIhsg1D?: LiveQuoteData | null;
  liveMovers: LiveMoverItem[];
  liveUsStocks: LiveUsStockItem[];
  liveGlobalIndices: LiveGlobalIndexItem[];
  cryptoCoins: CryptoCoinData[];
  usdIdrRate: number;
  initialAssetTab?: AssetHubTab;
  isLiveConnected: boolean;
  onRefreshLive: () => void;
  onOpenCompany?: (ticker: string) => void;
  onAssetTabChange?: (tab: AssetHubTab) => void;
}

const IHSG_PERIODS: { key: PeriodKey; label: string }[] = [
  { key: '1D', label: '1D' },
  { key: '5D', label: '5D' },
  { key: '1W', label: '1W' },
  { key: '1M', label: '1M' },
  { key: '3M', label: '3M' },
  { key: '6M', label: '6M' },
  { key: '1Y', label: '1Y' },
];

const SECTOR_PERIODS: SectorPeriodKey[] = ['1D', '1W', '1M', 'YTD'];

function formatUsdCompact(v: number): string {
  if (!v) return '-';
  if (v >= 1e12) return `$${(v / 1e12).toFixed(2)}T`;
  if (v >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
  return `$${Math.round(v).toLocaleString('en-US')}`;
}

export const MarketMonitorTab: React.FC<MarketMonitorTabProps> = ({
  data,
  liveIhsg1D,
  liveMovers,
  liveUsStocks,
  liveGlobalIndices,
  cryptoCoins,
  usdIdrRate,
  initialAssetTab = 'id_stocks',
  isLiveConnected,
  onRefreshLive,
  onOpenCompany,
  onAssetTabChange,
}) => {
  const chartSectionRef = useRef<HTMLDivElement | null>(null);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('^JKSE');
  const [selectedLabel, setSelectedLabel] = useState<string>('IHSG / ^JKSE (Saham Indonesia)');
  const [selectedCurrency, setSelectedCurrency] = useState<'IDX' | 'IDR' | 'USD' | 'YIELD'>('IDX');
  const [ihsgPeriod, setIhsgPeriod] = useState<PeriodKey>('1D');
  const [liveSeries, setLiveSeries] = useState<LiveQuoteData | null>(liveIhsg1D ?? null);
  const [isLoadingChart, setIsLoadingChart] = useState(false);

  const [assetTab, setAssetTab] = useState<AssetHubTab>(initialAssetTab);
  const [sectorPeriod, setSectorPeriod] = useState<SectorPeriodKey>('1D');
  const [sectorView, setSectorView] = useState<'heatmap' | 'bar'>('heatmap');
  const [moverSort, setMoverSort] = useState<'value' | 'gainers' | 'losers' | 'bandar_in' | 'bandar_out'>('value');
  const [selectedBandarTicker, setSelectedBandarTicker] = useState<string>('BBCA');

  useEffect(() => {
    setAssetTab(initialAssetTab);
  }, [initialAssetTab]);

  // Auto-sync the Interactive Live Chart benchmark whenever the active asset tab switches
  useEffect(() => {
    if (assetTab === 'id_stocks') {
      setSelectedSymbol('^JKSE');
      setSelectedLabel('IHSG / ^JKSE (Saham Indonesia)');
      setSelectedCurrency('IDX');
    } else if (assetTab === 'us_stocks') {
      setSelectedSymbol('^GSPC');
      setSelectedLabel('S&P 500 / ^GSPC (Saham Global / US)');
      setSelectedCurrency('USD');
    } else if (assetTab === 'bonds') {
      setSelectedSymbol('^TNX');
      setSelectedLabel('US 10Y Treasury Yield (Acuan Obligasi Global)');
      setSelectedCurrency('YIELD');
    } else if (assetTab === 'crypto') {
      setSelectedSymbol('BTC-USD');
      setSelectedLabel('Bitcoin / BTC-USD (Crypto 24/7)');
      setSelectedCurrency('USD');
    } else if (assetTab === 'msci_global') {
      setSelectedSymbol('EIDO');
      setSelectedLabel('MSCI Indonesia ETF / EIDO');
      setSelectedCurrency('USD');
    }
  }, [assetTab]);

  useEffect(() => {
    if (selectedSymbol === '^JKSE' && ihsgPeriod === '1D' && liveIhsg1D) {
      setLiveSeries(liveIhsg1D);
    }
  }, [selectedSymbol, ihsgPeriod, liveIhsg1D]);

  useEffect(() => {
    let cancelled = false;
    async function loadRange() {
      setIsLoadingChart(true);
      try {
        const res = await fetch(
          `/api/market/chart?symbols=${encodeURIComponent(selectedSymbol)}&range=${ihsgPeriod}`,
        );
        if (!res.ok) throw new Error('Failed');
        const json = (await res.json()) as { series?: Record<string, LiveQuoteData> };
        const s = json.series?.[selectedSymbol];
        if (!cancelled && s && s.values.length > 0) {
          setLiveSeries(s);
        }
      } catch {
        if (!cancelled) {
          setLiveSeries(null);
        }
      } finally {
        if (!cancelled) setIsLoadingChart(false);
      }
    }
    loadRange();
    return () => {
      cancelled = true;
    };
  }, [selectedSymbol, ihsgPeriod]);

  const fallback = data.ihsgSeries[ihsgPeriod];
  const useLive = Boolean(liveSeries && liveSeries.values.length > 0);
  const labels = useLive ? liveSeries!.labels : fallback.labels;
  const values = useLive ? liveSeries!.values : fallback.values;
  const lastVal = useLive ? liveSeries!.price : values[values.length - 1];
  const maxVal = useLive ? Math.max(liveSeries!.dayHigh, ...values) : Math.max(...values);
  const minVal = useLive
    ? Math.min(liveSeries!.dayLow || values[0], ...values)
    : Math.min(...values);
  const avgVal = useLive && liveSeries!.avgPrice
    ? liveSeries!.avgPrice
    : values.length
      ? values.reduce((s, v) => s + v, 0) / values.length
      : lastVal;

  const isPositive = useLive ? liveSeries!.change >= 0 : fallback.isPositive;

  const formatMainPrice = (val: number) => {
    if (selectedCurrency === 'IDR') return `Rp${Math.round(val).toLocaleString('id-ID')}`;
    if (selectedCurrency === 'USD')
      return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (selectedCurrency === 'YIELD') return `${val.toFixed(2)}%`;
    return val.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const changeText = useLive
    ? `${liveSeries!.change >= 0 ? '+' : ''}${liveSeries!.changePercent.toFixed(2)}% (${
        liveSeries!.change >= 0 ? '+' : ''
      }${liveSeries!.change.toLocaleString('id-ID', {
        minimumFractionDigits: selectedCurrency === 'IDR' ? 0 : 2,
        maximumFractionDigits: selectedCurrency === 'IDR' ? 0 : 2,
      })}${selectedCurrency === 'IDX' ? ' pts' : selectedCurrency === 'YIELD' ? '%' : ''})`
    : fallback.changeText;

  // Enrich IDX Movers with Fundamentals (PER/PBV/DER/DAR/Bandarmology 1M)
  const enrichedIdxMovers = useMemo(() => {
    return liveMovers.map((m) => {
      const f = IDX_FUNDAMENTALS_MAP[m.ticker];
      const livePerNum = f && f.eps > 0 ? m.price / f.eps : null;
      const livePbvNum = f && f.bvps > 0 ? m.price / f.bvps : null;
      return {
        ...m,
        fund: f,
        livePerNum,
        livePbvNum,
        livePerStr: f ? computeLivePer(m.price, f.eps) : '-',
        livePbvStr: f ? computeLivePbv(m.price, f.bvps) : '-',
      };
    });
  }, [liveMovers]);

  const liveMoverPriceMap = useMemo(() => {
    const map: Record<string, number> = {};
    liveMovers.forEach((m) => {
      map[m.ticker] = m.price;
    });
    return map;
  }, [liveMovers]);

  const sortedMovers = useMemo(() => {
    const arr = [...enrichedIdxMovers];
    if (moverSort === 'gainers') return arr.sort((a, b) => b.change1DPct - a.change1DPct);
    if (moverSort === 'losers') return arr.sort((a, b) => a.change1DPct - b.change1DPct);
    if (moverSort === 'bandar_in') {
      return arr.sort((a, b) => (b.fund?.bandar1M.netFlowB ?? 0) - (a.fund?.bandar1M.netFlowB ?? 0));
    }
    if (moverSort === 'bandar_out') {
      return arr.sort((a, b) => (a.fund?.bandar1M.netFlowB ?? 0) - (b.fund?.bandar1M.netFlowB ?? 0));
    }
    return arr.sort((a, b) => b.valueIdr - a.valueIdr);
  }, [enrichedIdxMovers, moverSort]);

  // Compute IDX Universe Averages & Total 1M Bandarmology Inflow/Outflow
  const idxAverages = useMemo(() => {
    if (enrichedIdxMovers.length === 0) return null;
    const validPers = enrichedIdxMovers
      .map((m) => m.livePerNum)
      .filter((v): v is number => v !== null && v < 80);
    const validPbvs = enrichedIdxMovers
      .map((m) => m.livePbvNum)
      .filter((v): v is number => v !== null && v < 25);
    const validDers = enrichedIdxMovers
      .map((m) => m.fund?.der)
      .filter((v): v is number => typeof v === 'number');
    const validDars = enrichedIdxMovers
      .map((m) => m.fund?.debtToAssetPct)
      .filter((v): v is number => typeof v === 'number');

    const avg = (nums: number[]) =>
      nums.length ? nums.reduce((s, n) => s + n, 0) / nums.length : 0;

    const totalInflowB = enrichedIdxMovers.reduce(
      (s, m) => s + (m.fund?.bandar1M.inflowB ?? 0),
      0,
    );
    const totalOutflowB = enrichedIdxMovers.reduce(
      (s, m) => s + (m.fund?.bandar1M.outflowB ?? 0),
      0,
    );
    const totalNetB = totalInflowB - totalOutflowB;

    return {
      avg1D: avg(enrichedIdxMovers.map((m) => m.change1DPct)),
      avg1M: avg(enrichedIdxMovers.map((m) => m.change1MPct)),
      avgPer: avg(validPers),
      avgPbv: avg(validPbvs),
      avgDer: avg(validDers),
      avgDar: avg(validDars),
      totalInflowB,
      totalOutflowB,
      totalNetB,
      avgNetPerStockB: totalNetB / enrichedIdxMovers.length,
    };
  }, [enrichedIdxMovers]);

  // Compute US Universe Averages
  const usAverages = useMemo(() => {
    if (liveUsStocks.length === 0) return null;
    const avg = (nums: number[]) =>
      nums.length ? nums.reduce((s, n) => s + n, 0) / nums.length : 0;
    const pers = liveUsStocks
      .map((u) => {
        const f = US_FUNDAMENTALS_MAP[u.ticker];
        return f && f.epsUsd > 0 ? u.priceUsd / f.epsUsd : null;
      })
      .filter((v): v is number => v !== null && v < 150);
    const pbvs = liveUsStocks
      .map((u) => {
        const f = US_FUNDAMENTALS_MAP[u.ticker];
        return f && f.bvpsUsd > 0 ? u.priceUsd / f.bvpsUsd : null;
      })
      .filter((v): v is number => v !== null && v < 80);
    const ders = liveUsStocks
      .map((u) => US_FUNDAMENTALS_MAP[u.ticker]?.der)
      .filter((v): v is number => typeof v === 'number');
    const dars = liveUsStocks
      .map((u) => US_FUNDAMENTALS_MAP[u.ticker]?.debtToAssetPct)
      .filter((v): v is number => typeof v === 'number');

    return {
      avg1D: avg(liveUsStocks.map((u) => u.change1DPct)),
      avg1M: avg(liveUsStocks.map((u) => u.change1MPct)),
      avgPer: avg(pers),
      avgPbv: avg(pbvs),
      avgDer: avg(ders),
      avgDar: avg(dars),
    };
  }, [liveUsStocks]);

  const bondAverages = useMemo(() => {
    const avg = (nums: number[]) => nums.reduce((s, n) => s + n, 0) / nums.length;
    return {
      avgCoupon: avg(BIBIT_BOND_INSTRUMENTS.map((b) => b.couponPct)),
      avgYield: avg(BIBIT_BOND_INSTRUMENTS.map((b) => b.yieldYtmPct)),
      avgPrice: avg(BIBIT_BOND_INSTRUMENTS.map((b) => b.indicativePrice)),
      avgTenor: avg(BIBIT_BOND_INSTRUMENTS.map((b) => b.tenorYears)),
    };
  }, []);

  const cryptoAvg24h = useMemo(() => {
    if (cryptoCoins.length === 0) return 0;
    return cryptoCoins.reduce((s, c) => s + c.change24h, 0) / cryptoCoins.length;
  }, [cryptoCoins]);

  const getSectorVal = (s: DashboardData['sectors'][number]): number => {
    if (sectorPeriod === '1D') return s.c1d ?? s.c1w;
    if (sectorPeriod === '1W') return s.c1w;
    if (sectorPeriod === '1M') return s.c1m;
    return s.cytd;
  };

  const sortedSectors = [...data.sectors].sort((a, b) => getSectorVal(b) - getSectorVal(a));
  const maxSectorAbs = Math.max(...sortedSectors.map((s) => Math.abs(getSectorVal(s))), 1);
  const maxForeignAbs = Math.max(...data.foreignFlowWeekly.map((w) => Math.abs(w.value)), 1);

  const handleSelectChart = (
    symbol: string,
    label: string,
    currency: 'IDX' | 'IDR' | 'USD' | 'YIELD',
  ) => {
    setSelectedSymbol(symbol);
    setSelectedLabel(label);
    setSelectedCurrency(currency);
    chartSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const tvSlug =
    selectedSymbol === '^JKSE'
      ? 'IDX-COMPOSITE'
      : selectedSymbol.endsWith('.JK')
        ? `IDX-${selectedSymbol.replace('.JK', '')}`
        : selectedSymbol.replace('^', '');

  const stockbitUrl =
    selectedSymbol === '^JKSE'
      ? 'https://stockbit.com/symbol/IHSG'
      : selectedSymbol.endsWith('.JK')
        ? `https://stockbit.com/symbol/${selectedSymbol.replace('.JK', '')}`
        : `https://stockbit.com/symbol/${selectedSymbol.replace('^', '')}`;

  const msciIndices = liveGlobalIndices.filter((g) => g.category === 'MSCI');
  const usIndices = liveGlobalIndices.filter((g) => g.category === 'US');
  const bondBenchmarks = liveGlobalIndices.filter((g) => g.category === 'BOND');

  const ASSET_TABS: { id: AssetHubTab; label: string; sub: string; icon: React.ReactNode }[] = [
    {
      id: 'id_stocks',
      label: 'Saham Indonesia (Utama)',
      sub: 'Stockbit • 17 Emiten BEI',
      icon: <Layers className="w-3.5 h-3.5" />,
    },
    {
      id: 'us_stocks',
      label: 'Saham Global / US',
      sub: 'Stockbit • 10 Wall Street',
      icon: <Globe className="w-3.5 h-3.5" />,
    },
    {
      id: 'bonds',
      label: 'Obligasi & SBN',
      sub: 'Bibit • FR / PBS / ORI',
      icon: <Landmark className="w-3.5 h-3.5" />,
    },
    {
      id: 'crypto',
      label: 'Crypto 24/7',
      sub: 'CoinMarketCap • 8 Aset',
      icon: <Radio className="w-3.5 h-3.5" />,
    },
    {
      id: 'msci_global',
      label: 'MSCI & Indeks Global',
      sub: 'MSCI • Bloomberg Asia',
      icon: <BarChart3 className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <section className="flex flex-col gap-6">
      <div className="order-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-[#1E2D45]/80">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Market Monitor — Saham Indonesia (Utama) &amp; Multi-Asset Global
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Fokus utama IHSG &amp; Saham BEI (Stockbit), dilengkapi Saham US, Obligasi (Bibit), Crypto (CoinMarketCap), Indeks MSCI, PER/PBV, DER, Debt-to-Asset, Average, &amp; Bandarmology 1M.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span
            className={`text-[11px] font-mono-num px-2.5 py-1 rounded border flex items-center gap-1.5 whitespace-nowrap ${
              useLive
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
            }`}
          >
            <Radio className="w-3 h-3 status-dot" />
            {useLive ? 'LIVE MULTI-ASSET (15s)' : 'SNAPSHOT FALLBACK'}
          </span>
          <button
            onClick={onRefreshLive}
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-[#162138] hover:bg-slate-200/80 dark:hover:bg-[#1E2E4E] text-emerald-600 dark:text-emerald-400 border border-slate-200 dark:border-[#243452] cursor-pointer"
            title="Refresh data pasar real-time"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* B. INTERACTIVE REAL-TIME CHART (AUTO-SYNCED TO ACTIVE ASSET CLASS: IHSG / S&P500 / US10Y / BTC-USD / EIDO) */}
      <div ref={chartSectionRef} className="order-3 glass-panel rounded-xl p-5 scroll-mt-24">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                B. Grafik Real-Time: {selectedLabel}
              </h3>
              {selectedSymbol !== '^JKSE' && (
                <button
                  onClick={() =>
                    handleSelectChart('^JKSE', 'IHSG / ^JKSE (Saham Indonesia)', 'IDX')
                  }
                  className="text-[11px] font-mono-num px-2.5 py-0.5 rounded bg-slate-100 dark:bg-[#162138] hover:bg-slate-200/80 dark:hover:bg-[#1E2E4E] text-emerald-600 dark:text-emerald-400 border border-slate-200 dark:border-[#243452] cursor-pointer"
                >
                  ← Kembali ke IHSG
                </button>
              )}
            </div>
            <div className="flex items-baseline gap-3 mt-1 font-mono-num flex-wrap">
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {formatMainPrice(lastVal)}
              </span>
              <span
                className={`text-sm font-bold ${
                  isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {changeText}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {useLive ? `Update: ${liveSeries!.marketTime}` : 'Data Snapshot'}
              </span>
            </div>
          </div>

          <div className="flex items-center bg-slate-100/80 dark:bg-[#0A1120] p-1 rounded-lg border border-slate-200 dark:border-[#1E2D45] font-mono-num text-xs overflow-x-auto">
            {IHSG_PERIODS.map((p) => (
              <button
                key={p.key}
                onClick={() => setIhsgPeriod(p.key)}
                className={`px-2.5 py-1 rounded transition cursor-pointer whitespace-nowrap ${
                  ihsgPeriod === p.key
                    ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stats Strip incl. Period Average */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <div className="p-3 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Tertinggi Periode (High)</div>
            <div className="text-sm font-mono-num font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {formatMainPrice(maxVal)}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Terendah Periode (Low)</div>
            <div className="text-sm font-mono-num font-bold text-rose-600 dark:text-rose-400 mt-0.5">
              {formatMainPrice(minVal)}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Harga Rata-Rata ({ihsgPeriod} Avg)</div>
            <div className="text-sm font-mono-num font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {formatMainPrice(avgVal)}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Penutupan Sebelumnya</div>
            <div className="text-sm font-mono-num text-slate-700 dark:text-slate-200 font-bold mt-0.5">
              {useLive ? formatMainPrice(liveSeries!.previousClose) : '7.260,75'}
            </div>
          </div>
        </div>

        <InteractiveLineChart
          labels={labels}
          datasets={[
            {
              name: selectedSymbol.replace('.JK', ''),
              values,
              color: isPositive ? '#10B981' : '#EF4444',
            },
          ]}
          isPercent={false}
          isLive={useLive}
          isLoading={isLoadingChart}
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span>
            Interval: <strong className="text-slate-700 dark:text-slate-200 font-mono-num">{ihsgPeriod}</strong> (
            {values.length} titik) · Klik saham Indonesia, saham US, atau indeks MSCI di bawah untuk melihat grafiknya.
          </span>
          <div className="flex items-center gap-3 font-mono-num">
            <a
              href={stockbitUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              Stockbit ↗
            </a>
            <a
              href={`https://www.tradingview.com/symbols/${tvSlug}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              TradingView ↗
            </a>
            <a
              href="https://www.bloomberg.com/asia"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-600 dark:text-amber-400 hover:underline"
            >
              Bloomberg Asia ↗
            </a>
          </div>
        </div>
      </div>

      {/* A. MULTI-ASSET MARKET BOARD (IMMEDIATELY VISIBLE ABOVE THE FOLD) */}
      <div className="order-2 glass-panel rounded-xl p-5 space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 border-b border-slate-200 dark:border-[#1E2D45] pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              A. Multi-Asset Live Terminal — Saham Indonesia, US, Obligasi, Crypto &amp; MSCI
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Bagian utama berfokus pada Saham Indonesia (Stockbit), dengan akses langsung ke Saham US (Stockbit), Obligasi Negara (Bibit), Crypto (CoinMarketCap), &amp; Indeks MSCI.
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono-num text-slate-500 dark:text-slate-400 flex-wrap">
            <span>Platform Market:</span>
            <a
              href="https://stockbit.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold"
            >
              Stockbit ↗
            </a>
            <span>·</span>
            <a
              href="https://bibit.id/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold"
            >
              Bibit ↗
            </a>
            <span>·</span>
            <a
              href="https://coinmarketcap.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-600 dark:text-amber-400 hover:underline font-semibold"
            >
              CoinMarketCap ↗
            </a>
          </div>
        </div>

        {/* Interactive Asset Class Segmented Navigation */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {ASSET_TABS.map((t) => {
            const active = assetTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  setAssetTab(t.id);
                  onAssetTabChange?.(t.id);
                }}
                className={`p-3 rounded-lg border text-left transition cursor-pointer ${
                  active
                    ? 'bg-emerald-50/90 dark:bg-emerald-500/15 border-emerald-500/60 text-slate-900 dark:text-white'
                    : 'bg-slate-50/80 dark:bg-[#0A1120] border-slate-200 dark:border-[#1E2D45] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-[#2C4166]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold whitespace-nowrap truncate">
                  <span className={active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}>{t.icon}</span>
                  <span className="truncate">{t.label}</span>
                </div>
                <div className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400 mt-1 truncate">
                  {t.sub}
                </div>
              </button>
            );
          })}
        </div>

        {/* TAB 1: SAHAM INDONESIA (PRIMARY — STOCKBIT) */}
        {assetTab === 'id_stocks' && (
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="text-xs text-slate-600 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Saham Indonesia (BEI / IDX)</strong> · Dilengkapi{' '}
                <span className="text-emerald-600 dark:text-emerald-400">PER/PBV live</span>,{' '}
                <span className="text-amber-600 dark:text-amber-400">DER &amp; Debt/Asset</span>,{' '}
                <span className="text-emerald-600 dark:text-emerald-400">Average 1M</span>, dan{' '}
                <span className="text-emerald-600 dark:text-emerald-400">Bandarmology 1 Bulan (Masuk vs Keluar)</span>.
              </div>
              <div className="flex flex-wrap items-center bg-slate-100/80 dark:bg-[#0A1120] p-1 rounded-lg border border-slate-200 dark:border-[#1E2D45] text-xs">
                {[
                  { id: 'value', label: 'Nilai Transaksi' },
                  { id: 'gainers', label: 'Top Gainers' },
                  { id: 'losers', label: 'Top Losers' },
                  { id: 'bandar_in', label: 'Bandar Masuk 1M' },
                  { id: 'bandar_out', label: 'Bandar Keluar 1M' },
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setMoverSort(s.id as typeof moverSort)}
                    className={`px-2.5 py-1 rounded cursor-pointer transition whitespace-nowrap ${
                      moverSort === s.id
                        ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Universe Average & 1M Bandarmology Summary Strip */}
            {idxAverages && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 font-mono-num">
                <div className="p-3 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Avg PER / PBV (BEI)</div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    {idxAverages.avgPer.toFixed(1).replace('.', ',')}x /{' '}
                    {idxAverages.avgPbv.toFixed(2).replace('.', ',')}x
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Avg DER / Debt-Asset</div>
                  <div className="text-sm font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                    {idxAverages.avgDer.toFixed(2).replace('.', ',')}x /{' '}
                    {idxAverages.avgDar.toFixed(1).replace('.', ',')}%
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Avg Return 1D / 1M</div>
                  <div className="text-sm font-bold text-slate-700 dark:text-slate-200 mt-0.5">
                    <span className={idxAverages.avg1D >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                      {idxAverages.avg1D >= 0 ? '+' : ''}
                      {idxAverages.avg1D.toFixed(2)}%
                    </span>{' '}
                    /{' '}
                    <span className={idxAverages.avg1M >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                      {idxAverages.avg1M >= 0 ? '+' : ''}
                      {idxAverages.avg1M.toFixed(2)}%
                    </span>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25">
                  <div className="text-[10px] text-emerald-700 dark:text-emerald-300 font-sans">Bandar Masuk (1M)</div>
                  <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    +{formatBillionIdr(idxAverages.totalInflowB)}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/25">
                  <div className="text-[10px] text-rose-700 dark:text-rose-300 font-sans">Bandar Keluar (1M)</div>
                  <div className="text-sm font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                    -{formatBillionIdr(idxAverages.totalOutflowB)}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Net Bandarmology 1M</div>
                  <div
                    className={`text-sm font-bold mt-0.5 ${
                      idxAverages.totalNetB >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {formatBillionIdr(idxAverages.totalNetB, true)}
                  </div>
                </div>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100/80 dark:bg-[#0A1120] text-slate-500 dark:text-slate-400 font-mono-num text-[11px] border-y border-slate-200 dark:border-[#1E2D45]">
                  <tr>
                    <th className="px-3 py-2.5">Emiten</th>
                    <th className="px-3 py-2.5 text-right">Harga Live</th>
                    <th className="px-3 py-2.5 text-right">1D / 1M</th>
                    <th className="px-3 py-2.5 text-right">Average 1M</th>
                    <th className="px-3 py-2.5 text-right">PER / PBV</th>
                    <th className="px-3 py-2.5 text-right">DER / Utang:Aset</th>
                    <th className="px-3 py-2.5 text-right">Bandar 1M (Masuk / Keluar)</th>
                    <th className="px-3 py-2.5 text-right">Net 1M &amp; Status</th>
                    <th className="px-3 py-2.5 text-right">Stockbit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1E2D45]/70 font-mono-num">
                  {sortedMovers.map((m) => {
                    const isActive = selectedSymbol === m.symbol;
                    const f = m.fund;
                    const netB = f?.bandar1M.netFlowB ?? 0;
                    const avgDiff = m.priceVsAvgPct ?? 0;

                    return (
                      <tr
                        key={m.symbol}
                        onClick={() =>
                          handleSelectChart(m.symbol, `${m.ticker} — ${m.name} (BEI)`, 'IDR')
                        }
                        className={`cursor-pointer transition ${
                          isActive ? 'bg-emerald-50/80 dark:bg-emerald-500/15' : 'hover:bg-slate-50 dark:hover:bg-[#131F36]'
                        }`}
                      >
                        <td className="px-3 py-2.5">
                          <div className="font-bold text-slate-900 dark:text-white">{m.ticker}</div>
                          <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[130px]">
                            {m.sector}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-right font-bold text-slate-900 dark:text-white whitespace-nowrap">
                          Rp{Math.round(m.price).toLocaleString('id-ID')}
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          <div
                            className={`font-bold ${
                              m.change1DPct > 0
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : m.change1DPct < 0
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {m.change1DPct > 0 ? '+' : ''}
                            {m.change1DPct.toFixed(2)}%
                          </div>
                          <div
                            className={`text-[10px] ${
                              m.change1MPct >= 0 ? 'text-emerald-600/85 dark:text-emerald-400/80' : 'text-rose-600/85 dark:text-rose-400/80'
                            }`}
                          >
                            1M: {m.change1MPct > 0 ? '+' : ''}
                            {m.change1MPct.toFixed(1)}%
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          <div className="text-slate-700 dark:text-slate-200">
                            Rp{Math.round(m.avgPrice1M ?? m.price).toLocaleString('id-ID')}
                          </div>
                          <div
                            className={`text-[10px] ${
                              avgDiff >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {avgDiff >= 0 ? '+' : ''}
                            {avgDiff.toFixed(1)}% vs Avg
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          <div className="text-teal-700 dark:text-teal-300 font-semibold">
                            {m.livePerStr} / {m.livePbvStr}
                          </div>
                          {f && (
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              Avg5Y: {f.avg5yPer > 0 ? `${f.avg5yPer}x` : '-'} / {f.avg5yPbv}x
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          {f ? (
                            <>
                              <div className="text-amber-700 dark:text-amber-300 font-semibold">
                                {f.der.toFixed(2).replace('.', ',')}x
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                                DAR: {f.debtToAssetPct.toFixed(1).replace('.', ',')}%
                              </div>
                            </>
                          ) : (
                            '-'
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          {f ? (
                            <>
                              <div className="text-emerald-600 dark:text-emerald-400 text-[11px]">
                                In: +{formatBillionIdr(f.bandar1M.inflowB)}
                              </div>
                              <div className="text-rose-600 dark:text-rose-400 text-[11px]">
                                Out: -{formatBillionIdr(f.bandar1M.outflowB)}
                              </div>
                            </>
                          ) : (
                            '-'
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          {f ? (
                            <>
                              <div
                                className={`font-bold ${
                                  netB >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                                }`}
                              >
                                {formatBillionIdr(netB, true)}
                              </div>
                              <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">
                                {f.bandar1M.status} · Avg Rp
                                {f.bandar1M.avgBandarPrice.toLocaleString('id-ID')}
                              </div>
                            </>
                          ) : (
                            '-'
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2 font-sans text-[11px]">
                            {onOpenCompany && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenCompany(m.ticker);
                                }}
                                className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold cursor-pointer"
                              >
                                Riset
                              </button>
                            )}
                            <a
                              href={`https://stockbit.com/symbol/${m.ticker}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 hover:underline font-semibold"
                            >
                              Stockbit <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              Catatan: DER (Debt-to-Equity) dan DAR (Debt-to-Asset / Rasio Utang terhadap Aset) pada emiten perbankan mencakup liabilitas Dana Pihak Ketiga (DPK). Bandarmology 1M merupakan estimasi agregat akumulasi/distribusi broker &amp; institusi 30 hari bursa terakhir.
            </p>
          </div>
        )}

        {/* TAB 2: SAHAM GLOBAL / US (STOCKBIT) */}
        {assetTab === 'us_stocks' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs text-slate-600 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Saham Global / Wall Street (NASDAQ &amp; NYSE)</strong> · Harga live USD &amp; estimasi IDR (kurs Rp{Math.round(usdIdrRate).toLocaleString('id-ID')}/USD), Average 1M, PER/PBV, DER, &amp; Rasio Utang terhadap Aset.
              </div>
              <a
                href="https://stockbit.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono-num text-emerald-600 dark:text-emerald-400 hover:underline shrink-0"
              >
                Pantau Saham US di Stockbit ↗
              </a>
            </div>

            {usAverages && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono-num">
                <div className="p-3 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Avg Return US (1D / 1M)</div>
                  <div className="text-sm font-bold mt-0.5">
                    <span className={usAverages.avg1D >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                      {usAverages.avg1D >= 0 ? '+' : ''}
                      {usAverages.avg1D.toFixed(2)}%
                    </span>{' '}
                    /{' '}
                    <span className={usAverages.avg1M >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                      {usAverages.avg1M >= 0 ? '+' : ''}
                      {usAverages.avg1M.toFixed(2)}%
                    </span>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Avg PER / PBV (US)</div>
                  <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {usAverages.avgPer.toFixed(1)}x / {usAverages.avgPbv.toFixed(1)}x
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Avg DER (US Top 10)</div>
                  <div className="text-sm font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                    {usAverages.avgDer.toFixed(2)}x
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Avg Utang / Aset (DAR)</div>
                  <div className="text-sm font-bold text-slate-700 dark:text-slate-200 mt-0.5">
                    {usAverages.avgDar.toFixed(1)}%
                  </div>
                </div>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100/80 dark:bg-[#0A1120] text-slate-500 dark:text-slate-400 font-mono-num text-[11px] border-y border-slate-200 dark:border-[#1E2D45]">
                  <tr>
                    <th className="px-3 py-2.5">Ticker US</th>
                    <th className="px-3 py-2.5 text-right">Harga Live (USD / Est. IDR)</th>
                    <th className="px-3 py-2.5 text-right">1D / 1W / 1M</th>
                    <th className="px-3 py-2.5 text-right">Average 1M</th>
                    <th className="px-3 py-2.5 text-right">PER / PBV</th>
                    <th className="px-3 py-2.5 text-right">DER / Utang:Aset</th>
                    <th className="px-3 py-2.5 text-right">ROE / Cap</th>
                    <th className="px-3 py-2.5 text-right">Chart</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1E2D45]/70 font-mono-num">
                  {liveUsStocks.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-6 text-center text-slate-500 dark:text-slate-400 font-sans">
                        Memuat data saham Global/US secara real-time...
                      </td>
                    </tr>
                  ) : (
                    liveUsStocks.map((u) => {
                      const f = US_FUNDAMENTALS_MAP[u.ticker];
                      const perLive = f && f.epsUsd > 0 ? `${(u.priceUsd / f.epsUsd).toFixed(1)}x` : '-';
                      const pbvLive = f && f.bvpsUsd > 0 ? `${(u.priceUsd / f.bvpsUsd).toFixed(1)}x` : '-';
                      const isActive = selectedSymbol === u.symbol;

                      return (
                        <tr
                          key={u.symbol}
                          onClick={() =>
                            handleSelectChart(u.symbol, `${u.ticker} — ${u.name} (${u.exchange})`, 'USD')
                          }
                          className={`cursor-pointer transition ${
                            isActive ? 'bg-emerald-50/80 dark:bg-emerald-500/15' : 'hover:bg-slate-50 dark:hover:bg-[#131F36]'
                          }`}
                        >
                          <td className="px-3 py-2.5">
                            <div className="font-bold text-slate-900 dark:text-white">
                              {u.ticker}{' '}
                              <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400">
                                · {u.exchange}
                              </span>
                            </div>
                            <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[150px]">
                              {u.name} · {u.sector}
                            </div>
                          </td>
                          <td className="px-3 py-2.5 text-right whitespace-nowrap">
                            <div className="font-bold text-slate-900 dark:text-white">
                              ${u.priceUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              ≈ Rp{Math.round(u.priceUsd * usdIdrRate).toLocaleString('id-ID')}
                            </div>
                          </td>
                          <td className="px-3 py-2.5 text-right whitespace-nowrap">
                            <div
                              className={`font-bold ${
                                u.change1DPct >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                              }`}
                            >
                              {u.change1DPct >= 0 ? '+' : ''}
                              {u.change1DPct.toFixed(2)}%
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              1W {u.change1WPct >= 0 ? '+' : ''}
                              {u.change1WPct.toFixed(1)}% · 1M {u.change1MPct >= 0 ? '+' : ''}
                              {u.change1MPct.toFixed(1)}%
                            </div>
                          </td>
                          <td className="px-3 py-2.5 text-right whitespace-nowrap">
                            <div className="text-slate-700 dark:text-slate-200">
                              ${u.avgPrice1M.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </div>
                            <div
                              className={`text-[10px] ${
                                u.priceVsAvgPct >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                              }`}
                            >
                              {u.priceVsAvgPct >= 0 ? '+' : ''}
                              {u.priceVsAvgPct.toFixed(1)}% vs Avg
                            </div>
                          </td>
                          <td className="px-3 py-2.5 text-right whitespace-nowrap">
                            <div className="text-teal-700 dark:text-teal-300 font-semibold">
                              {perLive} / {pbvLive}
                            </div>
                            {f && (
                              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                                Avg5Y PER: {f.avg5yPer}x
                              </div>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-right whitespace-nowrap">
                            {f ? (
                              <>
                                <div className="text-amber-700 dark:text-amber-300 font-semibold">{f.der.toFixed(2)}x</div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                                  DAR: {f.debtToAssetPct.toFixed(1)}%
                                </div>
                              </>
                            ) : (
                              '-'
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-right whitespace-nowrap">
                            {f ? (
                              <>
                                <div className="text-emerald-600 dark:text-emerald-400">{f.roe}%</div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400">{f.marketCapUsd}</div>
                              </>
                            ) : (
                              '-'
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-2 font-sans text-[11px]">
                              {onOpenCompany && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onOpenCompany(u.ticker);
                                  }}
                                  className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold cursor-pointer"
                                >
                                  Riset
                                </button>
                              )}
                              <span className="text-slate-500 dark:text-slate-400">·</span>
                              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Grafik ↓</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: OBLIGASI & SBN (BIBIT + US TREASURY LIVE) */}
        {assetTab === 'bonds' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs text-slate-600 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Pasar Obligasi Negara (SBN FR, PBS Syariah, ORI, SR, ST via Bibit)</strong> &amp; Acuan US Treasury Global (BI-Rate saat ini: <strong className="text-amber-600 dark:text-amber-400">6,00%</strong>).
              </div>
              <a
                href="https://bibit.id/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-mono-num text-emerald-600 dark:text-emerald-400 hover:underline font-semibold shrink-0"
              >
                Beli / Pantau Obligasi di Bibit <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Bond Summary & Live US Treasury Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 font-mono-num">
              <div className="p-3.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Rata-Rata Kupon SBN (Bibit)</div>
                <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {bondAverages.avgCoupon.toFixed(2).replace('.', ',')}% p.a
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans mt-0.5">
                  Pajak kupon SBN 10% (vs deposito 20%)
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Rata-Rata Yield (Avg YTM)</div>
                <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {bondAverages.avgYield.toFixed(2).replace('.', ',')}%
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans mt-0.5">
                  Avg Tenor {bondAverages.avgTenor.toFixed(1)} thn · Avg Harga {bondAverages.avgPrice.toFixed(2)}
                </div>
              </div>
              {bondBenchmarks.map((b) => (
                <div
                  key={b.symbol}
                  onClick={() =>
                    handleSelectChart(
                      b.symbol,
                      `${b.code} — ${b.name}`,
                      b.symbol === '^TNX' ? 'YIELD' : 'USD',
                    )
                  }
                  className="p-3.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] hover:border-emerald-500/50 cursor-pointer transition"
                >
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans flex justify-between">
                    <span>{b.code} (Live)</span>
                    <span className="text-emerald-600 dark:text-emerald-400">Grafik →</span>
                  </div>
                  <div className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {b.symbol === '^TNX' ? `${b.price.toFixed(2)}%` : `$${b.price.toFixed(2)}`}
                  </div>
                  <div
                    className={`text-[10px] mt-0.5 ${
                      b.change1DPct >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    1D: {b.change1DPct >= 0 ? '+' : ''}
                    {b.change1DPct.toFixed(2)}% · Avg 1M: {b.avgPrice1M.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100/80 dark:bg-[#0A1120] text-slate-500 dark:text-slate-400 font-mono-num text-[11px] border-y border-slate-200 dark:border-[#1E2D45]">
                  <tr>
                    <th className="px-3 py-2.5">Seri Obligasi</th>
                    <th className="px-3 py-2.5">Jenis</th>
                    <th className="px-3 py-2.5 text-right">Kupon (%)</th>
                    <th className="px-3 py-2.5 text-right">Yield / YTM</th>
                    <th className="px-3 py-2.5 text-right">Harga Indikatif</th>
                    <th className="px-3 py-2.5 text-right">Tenor &amp; Jatuh Tempo</th>
                    <th className="px-3 py-2.5">Catatan &amp; Keunggulan</th>
                    <th className="px-3 py-2.5 text-right">Platform</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1E2D45]/70 font-mono-num">
                  {BIBIT_BOND_INSTRUMENTS.map((b) => (
                    <tr key={b.code} className="hover:bg-slate-50 dark:hover:bg-[#131F36]">
                      <td className="px-3 py-2.5">
                        <div className="font-bold text-slate-900 dark:text-white">{b.code}</div>
                        <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">{b.riskProfile}</div>
                      </td>
                      <td className="px-3 py-2.5 font-sans text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {b.type}
                      </td>
                      <td className="px-3 py-2.5 text-right font-bold text-emerald-600 dark:text-emerald-400">
                        {b.couponPct.toFixed(3).replace('.', ',')}%
                      </td>
                      <td className="px-3 py-2.5 text-right font-bold text-emerald-600 dark:text-emerald-400">
                        {b.yieldYtmPct.toFixed(2).replace('.', ',')}%
                      </td>
                      <td className="px-3 py-2.5 text-right text-slate-700 dark:text-slate-200">
                        {b.indicativePrice.toFixed(2).replace('.', ',')}
                      </td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        <div className="text-slate-700 dark:text-slate-200">{b.tenorYears} Thn</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">{b.maturityDate}</div>
                      </td>
                      <td className="px-3 py-2.5 font-sans text-[11px] text-slate-600 dark:text-slate-300 max-w-xs">
                        {b.note}
                      </td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        <a
                          href={b.platformUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:underline font-sans font-semibold text-[11px]"
                        >
                          Bibit <ExternalLink className="w-3 h-3" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: CRYPTO (COINMARKETCAP LIVE 24/7) */}
        {assetTab === 'crypto' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs text-slate-600 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Global Crypto Market (CoinMarketCap Reference)</strong> · 8 aset utama live 24/7 dalam USD &amp; IDR · Rata-rata perubahan 24h:{' '}
                <strong
                  className={`font-mono-num ${
                    cryptoAvg24h >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {cryptoAvg24h >= 0 ? '+' : ''}
                  {cryptoAvg24h.toFixed(2)}%
                </strong>
              </div>
              <a
                href="https://coinmarketcap.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-mono-num text-amber-600 dark:text-amber-400 hover:underline font-semibold shrink-0"
              >
                Buka CoinMarketCap <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100/80 dark:bg-[#0A1120] text-slate-500 dark:text-slate-400 font-mono-num text-[11px] border-y border-slate-200 dark:border-[#1E2D45]">
                  <tr>
                    <th className="px-3 py-2.5">Aset Kripto</th>
                    <th className="px-3 py-2.5 text-right">Harga Live (USD)</th>
                    <th className="px-3 py-2.5 text-right">Harga Live (IDR)</th>
                    <th className="px-3 py-2.5 text-right">Perubahan 24h</th>
                    <th className="px-3 py-2.5 text-right">Volume 24h</th>
                    <th className="px-3 py-2.5 text-right">Market Cap</th>
                    <th className="px-3 py-2.5 text-right">CoinMarketCap</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1E2D45]/70 font-mono-num">
                  {cryptoCoins.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-6 text-center text-slate-500 dark:text-slate-400 font-sans">
                        Memuat harga kripto real-time...
                      </td>
                    </tr>
                  ) : (
                    cryptoCoins.map((c) => {
                      const up = c.change24h >= 0;
                      const chartPair = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP'].includes(c.symbol)
                        ? `${c.symbol}-USD`
                        : null;
                      return (
                        <tr
                          key={c.id}
                          onClick={() => {
                            if (chartPair) {
                              handleSelectChart(
                                chartPair,
                                `${c.name} / ${chartPair} (Crypto 24/7)`,
                                'USD',
                              );
                            }
                          }}
                          className={`hover:bg-slate-50 dark:hover:bg-[#131F36] ${chartPair ? 'cursor-pointer' : ''}`}
                        >
                          <td className="px-3 py-2.5">
                            <span className="font-bold text-slate-900 dark:text-white">{c.symbol}</span>{' '}
                            <span className="font-sans text-slate-500 dark:text-slate-400 text-[11px]">· {c.name}</span>
                          </td>
                          <td className="px-3 py-2.5 text-right font-bold text-slate-900 dark:text-white">
                            ${c.usd.toLocaleString('en-US', { maximumFractionDigits: c.usd < 10 ? 4 : 2 })}
                          </td>
                          <td className="px-3 py-2.5 text-right text-slate-600 dark:text-slate-300">
                            Rp{Math.round(c.idr).toLocaleString('id-ID')}
                          </td>
                          <td
                            className={`px-3 py-2.5 text-right font-bold ${
                              up ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {up ? '+' : ''}
                            {c.change24h.toFixed(2)}%
                          </td>
                          <td className="px-3 py-2.5 text-right text-slate-600 dark:text-slate-300">
                            {formatUsdCompact(c.volume24hUsd ?? 0)}
                          </td>
                          <td className="px-3 py-2.5 text-right text-slate-700 dark:text-slate-200">
                            {formatUsdCompact(c.marketCapUsd ?? 0)}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <div className="flex items-center justify-end gap-2 font-sans text-[11px]">
                              {chartPair && (
                                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Grafik ↓</span>
                              )}
                              <a
                                href={`https://coinmarketcap.com/currencies/${c.id}/`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 hover:underline font-semibold"
                              >
                                CMC <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: MSCI & INDEKS GLOBAL + BLOOMBERG ASIA */}
        {assetTab === 'msci_global' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs text-slate-600 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Indeks MSCI &amp; Global Benchmarks</strong> · Pantau pergerakan live proxy ETF MSCI (EIDO, EEM, URTH, AAXJ), Wall Street, serta konstituen &amp; bobot MSCI Indonesia.
              </div>
              <div className="flex items-center gap-3 text-xs font-mono-num shrink-0">
                <a
                  href="https://www.msci.com/indexes"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  MSCI Indexes ↗
                </a>
                <a
                  href="https://www.bloomberg.com/asia"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-600 dark:text-amber-400 hover:underline"
                >
                  Bloomberg Asia ↗
                </a>
              </div>
            </div>

            {/* Live MSCI ETF & Global Index Cards (Clickable for live chart) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono-num">
              {[...msciIndices, ...usIndices].map((g) => {
                const up = g.change1DPct >= 0;
                return (
                  <div
                    key={g.symbol}
                    onClick={() =>
                      handleSelectChart(
                        g.symbol,
                        `${g.code} — ${g.name}`,
                        g.category === 'US' ? 'IDX' : 'USD',
                      )
                    }
                    className="p-3.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] hover:border-emerald-500/50 cursor-pointer transition flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{g.code}</span>
                      <span className="text-[10px] font-sans text-slate-500 dark:text-slate-400">{g.region}</span>
                    </div>
                    <div className="mt-2 flex items-baseline justify-between gap-2">
                      <span className="text-base font-extrabold text-slate-900 dark:text-white">
                        {g.category === 'MSCI' ? '$' : ''}
                        {g.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                      <span className={`text-xs font-bold ${up ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {up ? '+' : ''}
                        {g.change1DPct.toFixed(2)}%
                      </span>
                    </div>
                    <div className="mt-1.5 pt-1.5 border-t border-slate-200/70 dark:border-[#1E2D45]/70 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                      <span>
                        1M: {g.change1MPct >= 0 ? '+' : ''}
                        {g.change1MPct.toFixed(1)}%
                      </span>
                      <span>Avg 1M: {g.avgPrice1M.toFixed(2)}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* MSCI Indonesia Constituents & Rebalancing Table */}
            <div className="rounded-xl bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-[#1E2D45] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    Konstituen &amp; Bobot Utama Indeks MSCI Indonesia (Standard &amp; Small Cap)
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Acuan dana indeks pasif global (ETF &amp; Fund Asing) — Review rutin MSCI setiap Februari, Mei, Agustus, dan November.
                  </p>
                </div>
                <span className="text-[10px] font-mono-num text-emerald-600 dark:text-emerald-400 shrink-0">
                  Sumber: MSCI Index Methodology
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="text-[11px] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-[#1E2D45] font-mono-num">
                    <tr>
                      <th className="px-4 py-2">Kode</th>
                      <th className="px-4 py-2">Tier Indeks MSCI</th>
                      <th className="px-4 py-2 text-right">Est. Bobot</th>
                      <th className="px-4 py-2">Status</th>
                      <th className="px-4 py-2">Catatan Arus Dana &amp; Rebalancing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1E2D45]/70">
                    {MSCI_INDONESIA_CONSTITUENTS.map((c) => (
                      <tr key={c.ticker} className="hover:bg-slate-50 dark:hover:bg-[#131F36]">
                        <td className="px-4 py-2.5 font-mono-num">
                          <span className="font-bold text-slate-900 dark:text-white">{c.ticker}</span>{' '}
                          <span className="font-sans text-[10px] text-slate-500 dark:text-slate-400">· {c.sector}</span>
                        </td>
                        <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{c.tier}</td>
                        <td className="px-4 py-2.5 text-right font-mono-num font-bold text-emerald-600 dark:text-emerald-400">
                          {c.weightPct.toFixed(1).replace('.', ',')}%
                        </td>
                        <td className="px-4 py-2.5 font-mono-num text-[11px]">
                          <span
                            className={
                              c.status === 'Core Constituent'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-amber-600 dark:text-amber-400'
                            }
                          >
                            {c.status}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300 text-[11px]">{c.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* C. BANDARMOLOGY 1 BULAN TERAKHIR (MASUK VS KELUAR) & FOREIGN FLOW MONITOR */}
      <div className="order-4 glass-panel rounded-xl p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              C. Bandarmology 1 Bulan Terakhir (Dana Masuk vs Keluar) &amp; Foreign Flow BEI
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Rincian aliran dana masuk (akumulasi), keluar (distribusi), net flow, top broker (Stockbit Broker Summary), dan harga rata-rata bandar 30 hari terakhir.
            </p>
          </div>
          {idxAverages && (
            <div className="text-xs font-mono-num text-slate-600 dark:text-slate-300 flex items-center gap-3 flex-wrap">
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                Masuk: +{formatBillionIdr(idxAverages.totalInflowB)}
              </span>
              <span className="text-slate-600">|</span>
              <span className="text-rose-600 dark:text-rose-400 font-bold">
                Keluar: -{formatBillionIdr(idxAverages.totalOutflowB)}
              </span>
              <span className="text-slate-600">|</span>
              <span
                className={`font-bold ${
                  idxAverages.totalNetB >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                Net: {formatBillionIdr(idxAverages.totalNetB, true)}
              </span>
            </div>
          )}
        </div>

        {/* Visual Bandarmology Inflow vs Outflow Bars for Top 8 Active IDX Stocks */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" />
                Top Akumulasi Bandarmology 1M (Masuk &gt; Keluar)
              </span>
              <span className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400">Avg Broker &amp; Top Buyer</span>
            </div>
            <div className="space-y-2.5">
              {Object.values(IDX_FUNDAMENTALS_MAP)
                .filter((f) => f.bandar1M.netFlowB > 0)
                .sort((a, b) => b.bandar1M.netFlowB - a.bandar1M.netFlowB)
                .slice(0, 6)
                .map((f) => {
                  const totalVol = f.bandar1M.inflowB + f.bandar1M.outflowB;
                  const inPct = Math.round((f.bandar1M.inflowB / totalVol) * 100);
                  return (
                    <div key={f.ticker} className="space-y-1 text-xs">
                      <div className="flex items-center justify-between font-mono-num">
                        <div>
                          <span className="font-bold text-slate-900 dark:text-white">{f.ticker}</span>{' '}
                          <span className="text-[10px] text-slate-500 dark:text-slate-400">
                            Buyers: {f.bandar1M.topBuyBrokers} · Avg Rp
                            {f.bandar1M.avgBandarPrice.toLocaleString('id-ID')}
                          </span>
                        </div>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          {formatBillionIdr(f.bandar1M.netFlowB, true)}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-[#162138] overflow-hidden flex">
                        <div style={{ width: `${inPct}%` }} className="bg-emerald-500" />
                        <div style={{ width: `${100 - inPct}%` }} className="bg-rose-500/70" />
                      </div>
                      <div className="flex justify-between text-[10px] font-mono-num text-slate-500 dark:text-slate-400">
                        <span className="text-emerald-600 dark:text-emerald-400">
                          Masuk: +{formatBillionIdr(f.bandar1M.inflowB)} ({inPct}%)
                        </span>
                        <span className="text-rose-600 dark:text-rose-400">
                          Keluar: -{formatBillionIdr(f.bandar1M.outflowB)} ({100 - inPct}%)
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                <TrendingDown className="w-3.5 h-3.5" />
                Top Distribusi Bandarmology 1M (Keluar &gt; Masuk)
              </span>
              <span className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400">Avg Broker &amp; Top Seller</span>
            </div>
            <div className="space-y-2.5">
              {Object.values(IDX_FUNDAMENTALS_MAP)
                .filter((f) => f.bandar1M.netFlowB < 0)
                .sort((a, b) => a.bandar1M.netFlowB - b.bandar1M.netFlowB)
                .slice(0, 6)
                .map((f) => {
                  const totalVol = f.bandar1M.inflowB + f.bandar1M.outflowB;
                  const inPct = Math.round((f.bandar1M.inflowB / totalVol) * 100);
                  return (
                    <div key={f.ticker} className="space-y-1 text-xs">
                      <div className="flex items-center justify-between font-mono-num">
                        <div>
                          <span className="font-bold text-slate-900 dark:text-white">{f.ticker}</span>{' '}
                          <span className="text-[10px] text-slate-500 dark:text-slate-400">
                            Sellers: {f.bandar1M.topSellBrokers} · Avg Rp
                            {f.bandar1M.avgBandarPrice.toLocaleString('id-ID')}
                          </span>
                        </div>
                        <span className="font-bold text-rose-600 dark:text-rose-400">
                          {formatBillionIdr(f.bandar1M.netFlowB, true)}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-[#162138] overflow-hidden flex">
                        <div style={{ width: `${inPct}%` }} className="bg-emerald-500/70" />
                        <div style={{ width: `${100 - inPct}%` }} className="bg-rose-500" />
                      </div>
                      <div className="flex justify-between text-[10px] font-mono-num text-slate-500 dark:text-slate-400">
                        <span className="text-emerald-600 dark:text-emerald-400">
                          Masuk: +{formatBillionIdr(f.bandar1M.inflowB)} ({inPct}%)
                        </span>
                        <span className="text-rose-600 dark:text-rose-400">
                          Keluar: -{formatBillionIdr(f.bandar1M.outflowB)} ({100 - inPct}%)
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Interactive Domestik / Lokal / Asing Broker Movement Split Board */}
        <BrokerBandarPanel
          selectedTicker={selectedBandarTicker}
          onSelectTicker={setSelectedBandarTicker}
          livePriceMap={liveMoverPriceMap}
        />

        {/* Weekly Foreign Flow Trend */}
        <div className="p-4 rounded-xl bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-3">
            Tren Mingguan Net Foreign Buy/Sell BEI (Rp Triliun — 6 Minggu Terakhir)
          </div>
          <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-32 pt-3">
            {data.foreignFlowWeekly.map((w) => {
              const isPos = w.value >= 0;
              const hPct = Math.max((Math.abs(w.value) / maxForeignAbs) * 85, 14);
              return (
                <div key={w.week} className="flex flex-col items-center justify-end h-full">
                  <span
                    className={`text-[10px] font-mono-num font-bold mb-1 ${
                      isPos ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {isPos ? '+' : ''}
                    {w.value.toFixed(2)}T
                  </span>
                  <div
                    className={`w-full max-w-[44px] rounded-t-md ${
                      isPos ? 'bg-emerald-500/80' : 'bg-rose-500/80'
                    }`}
                    style={{ height: `${hPct}%` }}
                  />
                  <span className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400 mt-1.5">{w.week}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* D. SECTOR PERFORMANCE (ALL 11 IDX-IC SECTORS — LIVE 1D / 1W / 1M) */}
      <div className="order-5 glass-panel rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              D. Performa 11 Sektor BEI (IDX-IC)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Perbandingan kinerja lintas sektor Indonesia secara real-time (1D, 1W, 1M) &amp; YTD.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-slate-100/80 dark:bg-[#0A1120] p-1 rounded-lg border border-slate-200 dark:border-[#1E2D45] font-mono-num text-xs">
              {SECTOR_PERIODS.map((p) => (
                <button
                  key={p}
                  onClick={() => setSectorPeriod(p)}
                  className={`px-2.5 py-1 rounded cursor-pointer transition ${
                    sectorPeriod === p
                      ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <div className="flex items-center bg-slate-100/80 dark:bg-[#0A1120] p-1 rounded-lg border border-slate-200 dark:border-[#1E2D45] text-xs">
              <button
                onClick={() => setSectorView('heatmap')}
                className={`px-2.5 py-1 rounded font-medium flex items-center gap-1 cursor-pointer transition ${
                  sectorView === 'heatmap'
                    ? 'bg-white dark:bg-[#1E293B] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Grid2X2 className="w-3.5 h-3.5" />
                Heatmap
              </button>
              <button
                onClick={() => setSectorView('bar')}
                className={`px-2.5 py-1 rounded font-medium flex items-center gap-1 cursor-pointer transition ${
                  sectorView === 'bar'
                    ? 'bg-white dark:bg-[#1E293B] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                Bar Chart
              </button>
            </div>
          </div>
        </div>

        {sectorView === 'heatmap' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {sortedSectors.map((s) => {
              const val = getSectorVal(s);
              const isPos = val >= 0;
              const bgStyle = isPos
                ? val > 2
                  ? 'bg-emerald-500/20 border-emerald-500/40'
                  : 'bg-emerald-500/10 border-emerald-500/25'
                : val < -2
                  ? 'bg-rose-500/20 border-rose-500/40'
                  : 'bg-rose-500/10 border-rose-500/25';
              const txtColor = isPos ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400';

              return (
                <div
                  key={s.code}
                  className={`p-3.5 rounded-xl border ${bgStyle} flex flex-col justify-between transition`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">{s.name}</div>
                      <div className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400">
                        {s.code} · {sectorPeriod}
                      </div>
                    </div>
                    <span className={`text-sm font-extrabold font-mono-num ${txtColor}`}>
                      {isPos ? '+' : ''}
                      {val.toFixed(2)}%
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-2.5 leading-snug">{s.driver}</p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2.5">
            {sortedSectors.map((s) => {
              const val = getSectorVal(s);
              const isPos = val >= 0;
              const barW = Math.min((Math.abs(val) / maxSectorAbs) * 100, 100);
              return (
                <div
                  key={s.code}
                  className="p-3 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="sm:w-64 shrink-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {s.name}{' '}
                      <span className="text-[10px] font-mono-num text-slate-400 dark:text-slate-500">({s.code})</span>
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{s.driver}</div>
                  </div>
                  <div className="flex-1 flex items-center gap-3">
                    <div className="flex-1 h-3 bg-slate-100 dark:bg-[#162138] rounded-full overflow-hidden">
                      <div
                        className={`h-full ${isPos ? 'bg-emerald-500' : 'bg-rose-500'} rounded-full`}
                        style={{ width: `${barW}%` }}
                      />
                    </div>
                    <span
                      className={`w-16 text-right font-mono-num text-xs font-bold ${
                        isPos ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {isPos ? '+' : ''}
                      {val.toFixed(2)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* E. MARKET SENTIMENT (6 PILLARS: FAKTA VS INTERPRETASI) */}
      <div className="order-6 glass-panel rounded-xl p-5">
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            E. Peta Sentimen Pasar (Pemisahan Fakta &amp; Interpretasi)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Evaluasi enam pilar utama penggerak pasar saham Indonesia &amp; global secara objektif.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.sentimentPillars.map((p) => {
            const txtCls =
              p.badgeColor === 'green'
                ? 'text-emerald-600 dark:text-emerald-400'
                : p.badgeColor === 'red'
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-amber-600 dark:text-amber-400';

            return (
              <div
                key={p.pillar}
                className="p-4 rounded-xl bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">{p.pillar}</h4>
                  <span className={`text-[11px] font-mono-num font-bold ${txtCls}`}>
                    {p.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <strong className="text-emerald-600 dark:text-emerald-400 font-mono-num text-[10px] mr-1">FAKTA:</strong>
                  {p.fact}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  <strong className="text-purple-700 dark:text-purple-300 font-mono-num text-[10px] mr-1">
                    ANALISIS:
                  </strong>
                  {p.analysis}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
