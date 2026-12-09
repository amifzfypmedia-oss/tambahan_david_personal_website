import React, { useEffect, useState } from 'react';
import { ExternalLink, Radio } from 'lucide-react';
import {
  CryptoCoinData,
  DashboardData,
  GlobalAssetFilter,
  LiveMoverItem,
  LiveQuoteData,
  NewsItem,
  PeriodKey,
  TabId,
  TickerCode,
} from '../data/dashboardData';
import {
  BIBIT_BOND_INSTRUMENTS,
  computeLivePbv,
  computeLivePer,
  formatBillionIdr,
  IDX_FUNDAMENTALS_MAP,
  LiveUsStockItem,
  US_FUNDAMENTALS_MAP,
} from '../data/multiAssetData';
import { ChartDataset, InteractiveLineChart } from './InteractiveLineChart';

interface StockWatchlistTabProps {
  data: DashboardData;
  globalAsset: GlobalAssetFilter;
  liveMovers: LiveMoverItem[];
  liveUsStocks: LiveUsStockItem[];
  cryptoCoins: CryptoCoinData[];
  usdIdrRate: number;
  liveNews: NewsItem[];
  isLiveConnected: boolean;
  onOpenCompany: (ticker: string) => void;
  onOpenValuationTab: () => void;
  onSwitchTab: (tab: TabId) => void;
}

const PERIODS: PeriodKey[] = ['1D', '5D', '1W', '1M', '3M', '6M', '1Y'];

const ASSET_FILTER_OPTS: { id: GlobalAssetFilter; label: string }[] = [
  { id: 'ALL', label: 'Semua Aset' },
  { id: 'ID', label: 'Saham Indonesia' },
  { id: 'US', label: 'Saham US' },
  { id: 'BOND', label: 'Obligasi (Bibit)' },
  { id: 'CRYPTO', label: 'Crypto' },
];

export const StockWatchlistTab: React.FC<StockWatchlistTabProps> = ({
  data,
  globalAsset,
  liveMovers,
  liveUsStocks,
  cryptoCoins,
  usdIdrRate,
  liveNews,
  isLiveConnected,
  onOpenCompany,
  onOpenValuationTab,
}) => {
  const [assetFilter, setAssetFilter] = useState<GlobalAssetFilter>(globalAsset);
  const [chartSymbol, setChartSymbol] = useState<string>('COMPARE_ID');
  const [chartTitle, setChartTitle] = useState<string>('Perbandingan Saham ID (BBCA, TLKM, ADRO, ASII)');
  const [chartPeriod, setChartPeriod] = useState<PeriodKey>('1D');
  const [liveChartMap, setLiveChartMap] = useState<Record<string, LiveQuoteData>>({});
  const [isLoadingChart, setIsLoadingChart] = useState(false);

  useEffect(() => {
    setAssetFilter(globalAsset);
    if (globalAsset === 'US') {
      setChartSymbol('COMPARE_US');
      setChartTitle('Perbandingan Saham US (NVDA, AAPL, MSFT, TSLA)');
    } else if (globalAsset === 'ID' || globalAsset === 'ALL') {
      setChartSymbol('COMPARE_ID');
      setChartTitle('Perbandingan Saham ID (BBCA, TLKM, ADRO, ASII)');
    }
  }, [globalAsset]);

  useEffect(() => {
    let cancelled = false;
    async function loadCharts() {
      setIsLoadingChart(true);
      try {
        const symbols =
          chartSymbol === 'COMPARE_ID'
            ? 'BBCA.JK,TLKM.JK,ADRO.JK,ASII.JK'
            : chartSymbol === 'COMPARE_US'
              ? 'NVDA,AAPL,MSFT,TSLA'
              : chartSymbol;

        const res = await fetch(
          `/api/market/chart?symbols=${encodeURIComponent(symbols)}&range=${chartPeriod}`,
        );
        if (!res.ok) throw new Error('Chart fetch failed');
        const json = (await res.json()) as { series?: Record<string, LiveQuoteData> };
        if (!cancelled && json.series) {
          setLiveChartMap(json.series);
        }
      } catch {
        if (!cancelled) setLiveChartMap({});
      } finally {
        if (!cancelled) setIsLoadingChart(false);
      }
    }
    loadCharts();
    return () => {
      cancelled = true;
    };
  }, [chartSymbol, chartPeriod]);

  const normalize = (arr: number[]) =>
    arr.length ? arr.map((v) => ((v - arr[0]) / arr[0]) * 100) : [];

  const isCompareMode = chartSymbol === 'COMPARE_ID' || chartSymbol === 'COMPARE_US';
  let labels: string[] = data.ihsgSeries[chartPeriod].labels;
  let chartDatasets: ChartDataset[] = [];
  let chartIsLive = false;

  if (chartSymbol === 'COMPARE_ID') {
    const syms = [
      { key: 'BBCA.JK', name: 'BBCA', color: '#38BDF8' },
      { key: 'TLKM.JK', name: 'TLKM', color: '#10B981' },
      { key: 'ADRO.JK', name: 'ADRO', color: '#F59E0B' },
      { key: 'ASII.JK', name: 'ASII', color: '#A855F7' },
    ];
    const valid = syms.filter((s) => (liveChartMap[s.key]?.values.length ?? 0) > 1);
    if (valid.length >= 2) {
      const minLen = Math.min(...valid.map((s) => liveChartMap[s.key].values.length));
      labels = liveChartMap[valid[0].key].labels.slice(-minLen);
      chartDatasets = valid.map((s) => ({
        name: s.name,
        values: normalize(liveChartMap[s.key].values.slice(-minLen)),
        color: s.color,
      }));
      chartIsLive = true;
    } else {
      chartDatasets = [
        { name: 'BBCA', values: normalize(data.stocks.BBCA.series[chartPeriod]), color: '#38BDF8' },
        { name: 'BBRI', values: normalize(data.stocks.BBRI.series[chartPeriod]), color: '#F59E0B' },
        { name: 'TLKM', values: normalize(data.stocks.TLKM.series[chartPeriod]), color: '#10B981' },
      ];
    }
  } else if (chartSymbol === 'COMPARE_US') {
    const syms = [
      { key: 'NVDA', name: 'NVDA', color: '#10B981' },
      { key: 'AAPL', name: 'AAPL', color: '#38BDF8' },
      { key: 'MSFT', name: 'MSFT', color: '#A855F7' },
      { key: 'TSLA', name: 'TSLA', color: '#F59E0B' },
    ];
    const valid = syms.filter((s) => (liveChartMap[s.key]?.values.length ?? 0) > 1);
    if (valid.length >= 2) {
      const minLen = Math.min(...valid.map((s) => liveChartMap[s.key].values.length));
      labels = liveChartMap[valid[0].key].labels.slice(-minLen);
      chartDatasets = valid.map((s) => ({
        name: s.name,
        values: normalize(liveChartMap[s.key].values.slice(-minLen)),
        color: s.color,
      }));
      chartIsLive = true;
    }
  } else {
    const single = liveChartMap[chartSymbol];
    if (single && single.values.length > 0) {
      labels = single.labels;
      chartDatasets = [
        {
          name: chartSymbol.replace('.JK', ''),
          values: single.values,
          color: single.change >= 0 ? '#10B981' : '#EF4444',
        },
      ];
      chartIsLive = true;
    }
  }

  // Diverse non-bank + bank IDX watchlist leaders (6 representative cross-sector leaders)
  const diverseIdxWatchlist = [
    'BBCA',
    'TLKM',
    'ADRO',
    'ASII',
    'ANTM',
    'ICBP',
    'KLBF',
    'BBRI',
    'UNTR',
  ].map((ticker) => {
    const live = liveMovers.find((m) => m.ticker === ticker);
    const f = IDX_FUNDAMENTALS_MAP[ticker];
    const deep = ticker === 'BBCA' || ticker === 'BBRI' || ticker === 'TLKM' ? data.stocks[ticker] : null;
    const price = live?.price ?? deep?.priceNum ?? f?.bandar1M.avgBandarPrice ?? 0;
    return {
      ticker,
      symbol: `${ticker}.JK`,
      name: live?.name ?? deep?.name ?? ticker,
      sector: live?.sector ?? deep?.sector ?? 'BEI',
      price,
      change1D: live?.change1DPct ?? 0,
      change1M: live?.change1MPct ?? 0,
      avg1M: live?.avgPrice1M ?? f?.bandar1M.avgBandarPrice ?? price,
      per: f ? computeLivePer(price, f.eps) : '-',
      pbv: f ? computeLivePbv(price, f.bvps) : '-',
      der: f ? `${f.der.toFixed(2).replace('.', ',')}x` : '-',
      dar: f ? `${f.debtToAssetPct.toFixed(1).replace('.', ',')}%` : '-',
      bandar: f?.bandar1M,
      hasDeepResearch: Boolean(deep),
    };
  });

  const showId = assetFilter === 'ALL' || assetFilter === 'ID';
  const showUs = assetFilter === 'ALL' || assetFilter === 'US';
  const showBond = assetFilter === 'ALL' || assetFilter === 'BOND';
  const showCrypto = assetFilter === 'ALL' || assetFilter === 'CRYPTO';

  // Filter relevant live news by active assetFilter
  const filteredNews = [...liveNews, ...data.allNews]
    .filter((n) => {
      if (assetFilter === 'ALL') return true;
      if (assetFilter === 'ID') {
        return ['Pasar Saham', 'BBCA', 'BBRI', 'TLKM', 'Perbankan', 'Telekomunikasi', 'MSCI & Indeks'].includes(n.category);
      }
      if (assetFilter === 'US') {
        return n.category === 'Saham Global / US' || n.category === 'Bloomberg Asia' || n.ticker === 'US';
      }
      if (assetFilter === 'BOND') {
        return n.category === 'Obligasi & SBN' || n.ticker === 'BOND';
      }
      if (assetFilter === 'CRYPTO') {
        return n.category === 'Crypto & CoinMarket' || n.ticker === 'CRYPTO';
      }
      return true;
    })
    .slice(0, 6);

  return (
    <section className="space-y-6">
      {/* Header + Segmented Multi-Asset Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-[#1E2D45]/80">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Multi-Asset Watchlist — Saham Indonesia, Saham US, Obligasi &amp; Crypto
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Pantauan lintas sektor (tidak hanya perbankan): Saham BEI (Stockbit), Saham Global/US (Stockbit), Obligasi Negara (Bibit), &amp; Crypto (CoinMarketCap).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-slate-100/90 dark:bg-[#0A1120] p-1 rounded-xl border border-slate-200 dark:border-[#1E2D45] text-xs font-mono-num">
            {ASSET_FILTER_OPTS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setAssetFilter(opt.id)}
                className={`px-2.5 py-1 rounded-md transition cursor-pointer whitespace-nowrap ${
                  assetFilter === opt.id
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-semibold'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            onClick={onOpenValuationTab}
            className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            Buka Halaman PER/PBV &amp; Bandar →
          </button>
        </div>
      </div>

      {/* LIVE INTERACTIVE MULTI-ASSET COMPARISON / SINGLE CHART */}
      {(showId || showUs) && (
        <div className="glass-panel rounded-xl p-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                <span>Grafik Real-Time: {chartTitle}</span>
                {chartIsLive && (
                  <span className="text-[10px] font-mono-num text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <Radio className="w-3 h-3 status-dot" /> LIVE
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Klik kartu saham Indonesia atau saham US mana saja di bawah untuk menampilkan grafiknya secara real-time (1D–1Y).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center bg-slate-100/80 dark:bg-[#0A1120] p-1 rounded-lg border border-slate-200 dark:border-[#1E2D45] font-mono-num text-xs">
                <button
                  onClick={() => {
                    setChartSymbol('COMPARE_ID');
                    setChartTitle('Perbandingan Saham ID (BBCA, TLKM, ADRO, ASII)');
                  }}
                  className={`px-2.5 py-1 rounded cursor-pointer transition whitespace-nowrap ${
                    chartSymbol === 'COMPARE_ID'
                      ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Bandingkan ID
                </button>
                <button
                  onClick={() => {
                    setChartSymbol('COMPARE_US');
                    setChartTitle('Perbandingan Saham US (NVDA, AAPL, MSFT, TSLA)');
                  }}
                  className={`px-2.5 py-1 rounded cursor-pointer transition whitespace-nowrap ${
                    chartSymbol === 'COMPARE_US'
                      ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Bandingkan US
                </button>
              </div>

              <div className="flex items-center bg-slate-100/80 dark:bg-[#0A1120] p-1 rounded-lg border border-slate-200 dark:border-[#1E2D45] font-mono-num text-xs">
                {PERIODS.map((p) => (
                  <button
                    key={p}
                    onClick={() => setChartPeriod(p)}
                    className={`px-2 py-1 rounded cursor-pointer transition ${
                      chartPeriod === p
                        ? 'bg-white dark:bg-[#1E293B] text-slate-900 dark:text-white shadow-sm font-bold'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {chartDatasets.length > 0 ? (
            <InteractiveLineChart
              labels={labels}
              datasets={chartDatasets}
              isPercent={isCompareMode}
              isLive={chartIsLive}
              isLoading={isLoadingChart}
            />
          ) : (
            <div className="h-48 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
              Memuat grafik real-time...
            </div>
          )}
        </div>
      )}

      {/* 1. SAHAM INDONESIA LINTAS SEKTOR (UTAMA — TIDAK HANYA BANK) */}
      {showId && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Saham Indonesia Pilihan Lintas Sektor (Utama — Stockbit)
            </h3>
            <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
              Bank · Telko · Energi · Otomotif · Tambang · Konsumen · Kesehatan
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {diverseIdxWatchlist.map((s) => {
              const up1d = s.change1D >= 0;
              const up1m = s.change1M >= 0;
              const netB = s.bandar?.netFlowB ?? 0;
              return (
                <div
                  key={s.ticker}
                  onClick={() => {
                    setChartSymbol(s.symbol);
                    setChartTitle(`${s.ticker} — ${s.name} (BEI)`);
                  }}
                  className={`cursor-pointer glass-panel rounded-xl p-4 flex flex-col justify-between space-y-3 transition ${
                    chartSymbol === s.symbol ? 'border-emerald-500' : 'hover:border-slate-300 dark:hover:border-[#2C4166]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-base font-extrabold font-mono-num text-slate-900 dark:text-white">
                            {s.ticker}
                          </span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400">· {s.sector}</span>
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[180px]">{s.name}</div>
                      </div>
                      <div className="text-right font-mono-num shrink-0">
                        <div className="text-base font-extrabold text-slate-900 dark:text-white">
                          Rp{Math.round(s.price).toLocaleString('id-ID')}
                        </div>
                        <div className={`text-[11px] font-bold ${up1d ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                          {up1d ? '+' : ''}
                          {s.change1D.toFixed(2)}% (1D)
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-slate-200 dark:border-[#1E2D45] font-mono-num text-[11px]">
                      <div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">PER / PBV</div>
                        <div className="font-bold text-emerald-600 dark:text-emerald-400">
                          {s.per} / {s.pbv}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">DER / Utang:Aset</div>
                        <div className="font-bold text-amber-700 dark:text-amber-300">
                          {s.der} · {s.dar}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">Avg 1M / 1M%</div>
                        <div className="font-bold text-slate-700 dark:text-slate-200">
                          {Math.round(s.avg1M).toLocaleString('id-ID')}{' '}
                          <span className={up1m ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                            ({up1m ? '+' : ''}
                            {s.change1M.toFixed(1)}%)
                          </span>
                        </div>
                      </div>
                    </div>

                    {s.bandar && (
                      <div className="mt-2.5 pt-2 border-t border-slate-200/70 dark:border-[#1E2D45]/70 font-mono-num text-[10px] flex items-center justify-between gap-2">
                        <span className="text-emerald-600 dark:text-emerald-400">
                          In: +{formatBillionIdr(s.bandar.inflowB)}
                        </span>
                        <span className="text-rose-600 dark:text-rose-400">
                          Out: -{formatBillionIdr(s.bandar.outflowB)}
                        </span>
                        <span className={`font-bold ${netB >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                          Net: {formatBillionIdr(netB, true)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-200 dark:border-[#1E2D45] flex items-center justify-between text-[11px]">
                    <a
                      href={`https://stockbit.com/symbol/${s.ticker}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-emerald-600 dark:text-emerald-400 hover:underline font-mono-num inline-flex items-center gap-1"
                    >
                      Stockbit <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenCompany(s.ticker);
                      }}
                      className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold cursor-pointer"
                    >
                      Riset Fundamental →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. SAHAM GLOBAL / US WATCHLIST (STOCKBIT US) */}
      {showUs && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Saham Global / US Watchlist (Wall Street — Stockbit)
            </h3>
            <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
              Klik kartu untuk menampilkan grafik real-time 1D–1Y
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {liveUsStocks.slice(0, 10).map((u) => {
              const f = US_FUNDAMENTALS_MAP[u.ticker];
              const up = u.change1DPct >= 0;
              const perStr = f && f.epsUsd > 0 ? `${(u.priceUsd / f.epsUsd).toFixed(1)}x` : '-';
              return (
                <div
                  key={u.symbol}
                  onClick={() => {
                    setChartSymbol(u.symbol);
                    setChartTitle(`${u.ticker} — ${u.name} (${u.exchange})`);
                  }}
                  className={`cursor-pointer glass-panel rounded-xl p-3.5 flex flex-col justify-between space-y-2.5 transition ${
                    chartSymbol === u.symbol ? 'border-emerald-500' : 'hover:border-slate-300 dark:hover:border-[#2C4166]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between font-mono-num">
                      <span className="font-extrabold text-slate-900 dark:text-white text-sm">{u.ticker}</span>
                      <span className={`text-xs font-bold ${up ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {up ? '+' : ''}
                        {u.change1DPct.toFixed(2)}%
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{u.name}</div>
                    <div className="mt-2 font-mono-num">
                      <div className="text-base font-extrabold text-slate-900 dark:text-white">
                        ${u.priceUsd.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        ≈ Rp{Math.round(u.priceUsd * usdIdrRate).toLocaleString('id-ID')}
                      </div>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-[#1E2D45] font-mono-num text-[10px] text-slate-600 dark:text-slate-300 space-y-0.5">
                    <div className="flex justify-between">
                      <span className="text-slate-400 dark:text-slate-500">Avg 1M:</span>
                      <span>${u.avgPrice1M.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 dark:text-slate-500">PER / DER:</span>
                      <span>
                        {perStr} / {f ? `${f.der}x` : '-'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 dark:text-slate-500">Utang/Aset:</span>
                      <span>{f ? `${f.debtToAssetPct}%` : '-'}</span>
                    </div>
                    <div className="pt-1.5 mt-1 border-t border-slate-200/80 dark:border-[#1E2D45]/80 flex items-center justify-between font-sans">
                      <a
                        href={`https://stockbit.com/symbol/${u.ticker}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-emerald-600 dark:text-emerald-400 hover:underline text-[10px]"
                      >
                        Stockbit ↗
                      </a>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenCompany(u.ticker);
                        }}
                        className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold text-[10px] cursor-pointer"
                      >
                        Riset →
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. OBLIGASI & SBN WATCHLIST (BIBIT) */}
      {showBond && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Watchlist Obligasi Negara &amp; SBN (Bibit — BI-Rate 6,00%)
            </h3>
            <a
              href="https://bibit.id/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono-num text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              Buka Bibit ↗
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {BIBIT_BOND_INSTRUMENTS.map((b) => (
              <div
                key={b.code}
                className="glass-panel rounded-xl p-4 flex flex-col justify-between space-y-2.5"
              >
                <div>
                  <div className="flex items-center justify-between font-mono-num">
                    <span className="font-extrabold text-slate-900 dark:text-white text-sm">{b.code}</span>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      Yield {b.yieldYtmPct.toFixed(2).replace('.', ',')}%
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{b.type}</div>
                  <div className="grid grid-cols-2 gap-2 mt-2.5 pt-2 border-t border-slate-200 dark:border-[#1E2D45] font-mono-num text-[11px]">
                    <div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500">Kupon</div>
                      <div className="font-bold text-slate-700 dark:text-slate-200">
                        {b.couponPct.toFixed(3).replace('.', ',')}%
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-slate-400 dark:text-slate-500">Jatuh Tempo</div>
                      <div className="font-bold text-slate-700 dark:text-slate-200">{b.maturityDate}</div>
                    </div>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-[#1E2D45] flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400">Harga {b.indicativePrice.toFixed(2)}</span>
                  <a
                    href={b.platformUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold inline-flex items-center gap-1"
                  >
                    Bibit <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. CRYPTO WATCHLIST (COINMARKETCAP) */}
      {showCrypto && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Watchlist Crypto Global 24/7 (CoinMarketCap)
            </h3>
            <a
              href="https://coinmarketcap.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono-num text-amber-600 dark:text-amber-400 hover:underline"
            >
              Buka CoinMarketCap ↗
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {cryptoCoins.map((c) => {
              const up = c.change24h >= 0;
              return (
                <a
                  key={c.id}
                  href={`https://coinmarketcap.com/currencies/${c.id}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-panel hover:border-amber-500/40 rounded-xl p-4 flex flex-col justify-between transition"
                >
                  <div className="flex items-center justify-between font-mono-num">
                    <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                      {c.symbol}{' '}
                      <span className="font-sans font-normal text-xs text-slate-500 dark:text-slate-400">{c.name}</span>
                    </span>
                    <span className={`text-xs font-bold ${up ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {up ? '+' : ''}
                      {c.change24h.toFixed(2)}%
                    </span>
                  </div>
                  <div className="mt-2 font-mono-num">
                    <div className="text-base font-extrabold text-slate-900 dark:text-white">
                      ${c.usd.toLocaleString('en-US', { maximumFractionDigits: c.usd < 10 ? 4 : 2 })}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Rp{Math.round(c.idr).toLocaleString('id-ID')}
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      )}

      {/* RELEVANT LIVE NEWS FOR SELECTED ASSET CLASS */}
      <div className="glass-panel rounded-xl p-5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
          Berita Live Terkait ({ASSET_FILTER_OPTS.find((o) => o.id === assetFilter)?.label})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredNews.map((n) => (
            <a
              key={n.id}
              href={n.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3.5 rounded-xl bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] hover:border-emerald-500/50 flex flex-col justify-between transition"
            >
              <div>
                <div className="flex items-center justify-between text-[10px] font-mono-num mb-1.5">
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{n.platform || n.source}</span>
                  <span className="text-slate-500 dark:text-slate-400">{n.date}</span>
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug line-clamp-2 mb-1.5">
                  {n.title}
                </div>
              </div>
              <div className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400 flex justify-between pt-2 border-t border-slate-200 dark:border-[#1E2D45]">
                <span>{n.sentiment}</span>
                <span className="text-emerald-600 dark:text-emerald-400">Baca ↗</span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
