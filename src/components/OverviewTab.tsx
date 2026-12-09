import React, { useMemo, useState } from 'react';
import { ExternalLink, Minus, Radio, TrendingDown, TrendingUp } from 'lucide-react';
import {
  CryptoCoinData,
  DashboardData,
  GlobalAssetFilter,
  NewsItem,
  TabId,
  TickerCode,
} from '../data/dashboardData';
import {
  BIBIT_BOND_INSTRUMENTS,
  LiveGlobalIndexItem,
  LiveUsStockItem,
} from '../data/multiAssetData';
import { AssetHubTab } from './MarketMonitorTab';

interface OverviewTabProps {
  data: DashboardData;
  globalAsset: GlobalAssetFilter;
  cryptoCoins: CryptoCoinData[];
  liveUsStocks: LiveUsStockItem[];
  liveGlobalIndices: LiveGlobalIndexItem[];
  liveNews: NewsItem[];
  isLiveConnected: boolean;
  onSwitchTab: (tab: TabId) => void;
  onOpenAssetHub: (assetTab: AssetHubTab) => void;
  onOpenCompany: (ticker: string) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  data,
  globalAsset,
  cryptoCoins,
  liveUsStocks,
  liveGlobalIndices,
  liveNews,
  isLiveConnected,
  onSwitchTab,
  onOpenAssetHub,
  onOpenCompany,
}) => {
  const [wireSource, setWireSource] = useState<'ALL' | 'Kontan' | 'Bloomberg Asia' | 'MSCI' | 'CNBC Indonesia'>('ALL');

  const topLiveHeadlines = useMemo(() => {
    if (wireSource !== 'ALL') {
      return liveNews.filter((n) => n.platform === wireSource).slice(0, 6);
    }
    // Guarantee balanced front-page coverage: Kontan.co.id, Bloomberg.com, MSCI, CNBC, Stockbit, CoinMarketCap
    const priorityOrder = ['Kontan', 'Bloomberg Asia', 'MSCI', 'CNBC Indonesia', 'Stockbit', 'Bibit & Obligasi', 'CoinMarketCap'];
    const picked: NewsItem[] = [];
    const usedIds = new Set<string>();
    for (const src of priorityOrder) {
      const first = liveNews.find((n) => n.platform === src && !usedIds.has(n.id));
      if (first) {
        picked.push(first);
        usedIds.add(first.id);
      }
      if (picked.length >= 6) break;
    }
    for (const item of liveNews) {
      if (picked.length >= 6) break;
      if (!usedIds.has(item.id)) {
        picked.push(item);
        usedIds.add(item.id);
      }
    }
    return picked;
  }, [liveNews, wireSource]);
  const sp500 = liveGlobalIndices.find((g) => g.symbol === '^GSPC');
  const eido = liveGlobalIndices.find((g) => g.symbol === 'EIDO');
  const eem = liveGlobalIndices.find((g) => g.symbol === 'EEM');
  const us10y = liveGlobalIndices.find((g) => g.symbol === '^TNX');
  const btc = cryptoCoins.find((c) => c.symbol === 'BTC');
  const nvda = liveUsStocks.find((u) => u.ticker === 'NVDA');

  const avgSbnYield =
    BIBIT_BOND_INSTRUMENTS.reduce((s, b) => s + b.yieldYtmPct, 0) / BIBIT_BOND_INSTRUMENTS.length;

  return (
    <section className="space-y-6">
      {/* Top Bar Context */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-[#1E2D45]/80">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
            <span>Market Overview — Saham Indonesia (Utama) &amp; Global Multi-Asset</span>
            <span
              className={`text-[11px] font-mono-num px-2 py-0.5 rounded border flex items-center gap-1.5 ${
                isLiveConnected
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
              }`}
            >
              <Radio className="w-3 h-3 status-dot" />
              {isLiveConnected ? 'LIVE MARKET FEED' : 'DEEP RESEARCH'}
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Pusat pemantauan real-time Saham Indonesia (Stockbit), Saham Global/US, Obligasi (Bibit), Crypto (CoinMarketCap), Indeks MSCI &amp; berita Bloomberg Asia.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => onSwitchTab('valuation')}
            className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            PER/PBV, Average &amp; Bandarmology →
          </button>
        </div>
      </div>

      {/* 4-ASSET CLASS MULTI-MARKET HUB (PRIMARY: INDONESIA | US | OBLIGASI BIBIT | CRYPTO COINMARKET) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* 1. Saham Indonesia (Primary — Stockbit) */}
        <div
          onClick={() => onOpenAssetHub('id_stocks')}
          className={`cursor-pointer glass-panel rounded-xl p-4 transition flex flex-col justify-between ${
            globalAsset === 'ID' || globalAsset === 'ALL'
              ? 'border-emerald-500/60 bg-emerald-50/50 dark:bg-emerald-500/[0.06]'
              : 'hover:border-emerald-500/40'
          }`}
        >
          <div>
            <div className="flex items-center justify-between text-[11px] font-mono-num text-emerald-600 dark:text-emerald-400 mb-1">
              <span className="font-bold">UTAMA · SAHAM INDONESIA</span>
              <span>Stockbit</span>
            </div>
            <div className="text-xl font-extrabold font-mono-num text-slate-900 dark:text-white">
              IHSG {data.kpis[0]?.value}
            </div>
            <div
              className={`text-xs font-mono-num font-bold mt-0.5 ${
                data.kpis[1]?.direction === 'up' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {data.kpis[1]?.value} ({data.kpis[1]?.change})
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-200 dark:border-[#1E2D45] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>17 Emiten BEI · Bandarmology 1M</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Buka →</span>
          </div>
        </div>

        {/* 2. Saham Global / US (Stockbit) */}
        <div
          onClick={() => onOpenAssetHub('us_stocks')}
          className={`cursor-pointer glass-panel rounded-xl p-4 transition flex flex-col justify-between ${
            globalAsset === 'US'
              ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-500/10'
              : 'hover:border-emerald-500/40'
          }`}
        >
          <div>
            <div className="flex items-center justify-between text-[11px] font-mono-num text-slate-500 dark:text-slate-400 mb-1">
              <span className="font-bold text-slate-700 dark:text-slate-200">SAHAM GLOBAL / US</span>
              <span className="text-emerald-600 dark:text-emerald-400">Stockbit US</span>
            </div>
            <div className="text-xl font-extrabold font-mono-num text-slate-900 dark:text-white">
              {sp500 ? `S&P ${sp500.price.toLocaleString('en-US', { maximumFractionDigits: 1 })}` : 'S&P 500'}
            </div>
            <div className="text-xs font-mono-num mt-0.5 text-slate-600 dark:text-slate-300">
              {nvda ? (
                <>
                  NVDA ${nvda.priceUsd.toFixed(2)}{' '}
                  <span className={nvda.change1DPct >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                    ({nvda.change1DPct >= 0 ? '+' : ''}
                    {nvda.change1DPct.toFixed(2)}%)
                  </span>
                </>
              ) : (
                '10 Emiten Wall Street Live'
              )}
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-200 dark:border-[#1E2D45] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>PER/PBV · DER · Average 1M</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Buka →</span>
          </div>
        </div>

        {/* 3. Obligasi & SBN (Bibit) */}
        <div
          onClick={() => onOpenAssetHub('bonds')}
          className={`cursor-pointer glass-panel rounded-xl p-4 transition flex flex-col justify-between ${
            globalAsset === 'BOND'
              ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-500/10'
              : 'hover:border-emerald-500/40'
          }`}
        >
          <div>
            <div className="flex items-center justify-between text-[11px] font-mono-num text-slate-500 dark:text-slate-400 mb-1">
              <span className="font-bold text-slate-700 dark:text-slate-200">OBLIGASI &amp; SBN</span>
              <span className="text-emerald-600 dark:text-emerald-400">Bibit</span>
            </div>
            <div className="text-xl font-extrabold font-mono-num text-emerald-600 dark:text-emerald-400">
              Avg {avgSbnYield.toFixed(2).replace('.', ',')}% YTM
            </div>
            <div className="text-xs font-mono-num mt-0.5 text-slate-600 dark:text-slate-300">
              SBN 10Y: 6,88% · US 10Y: {us10y ? `${us10y.price.toFixed(2)}%` : '—'}
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-200 dark:border-[#1E2D45] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>FR · PBS Syariah · ORI / SR / ST</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Buka →</span>
          </div>
        </div>

        {/* 4. Crypto (CoinMarketCap) */}
        <div
          onClick={() => onOpenAssetHub('crypto')}
          className={`cursor-pointer glass-panel rounded-xl p-4 transition flex flex-col justify-between ${
            globalAsset === 'CRYPTO'
              ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-500/10'
              : 'hover:border-emerald-500/40'
          }`}
        >
          <div>
            <div className="flex items-center justify-between text-[11px] font-mono-num text-slate-500 dark:text-slate-400 mb-1">
              <span className="font-bold text-slate-700 dark:text-slate-200">CRYPTO 24/7</span>
              <span className="text-amber-600 dark:text-amber-400">CoinMarketCap</span>
            </div>
            <div className="text-xl font-extrabold font-mono-num text-slate-900 dark:text-white">
              {btc ? `BTC $${btc.usd.toLocaleString('en-US', { maximumFractionDigits: 0 })}` : 'Crypto Live'}
            </div>
            <div
              className={`text-xs font-mono-num font-bold mt-0.5 ${
                (btc?.change24h ?? 0) >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {btc ? `${btc.change24h >= 0 ? '+' : ''}${btc.change24h.toFixed(2)}% (24h)` : '8 Aset Utama'}
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-200 dark:border-[#1E2D45] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>BTC · ETH · SOL · BNB · XRP</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Buka →</span>
          </div>
        </div>
      </div>

      {/* MSCI & GLOBAL BENCHMARK BAR */}
      <div className="glass-panel rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap font-mono-num text-xs">
          <button
            onClick={() => onOpenAssetHub('msci_global')}
            className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline cursor-pointer"
          >
            MSCI &amp; INDEKS GLOBAL:
          </button>
          {[eido, eem, ...liveGlobalIndices.filter((g) => ['URTH', '^IXIC'].includes(g.symbol))]
            .filter((g): g is LiveGlobalIndexItem => Boolean(g))
            .map((g) => (
              <button
                key={g.symbol}
                onClick={() => onOpenAssetHub('msci_global')}
                className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <span className="text-slate-500 dark:text-slate-400">{g.code}</span>
                <span className="font-bold">
                  {g.category === 'MSCI' ? '$' : ''}
                  {g.price.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                </span>
                <span className={g.change1DPct >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                  {g.change1DPct >= 0 ? '+' : ''}
                  {g.change1DPct.toFixed(2)}%
                </span>
              </button>
            ))}
        </div>
        <div className="flex items-center gap-3 text-[11px] font-mono-num shrink-0">
          <a
            href="https://www.msci.com/indexes"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
          >
            MSCI.com <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href="https://www.bloomberg.com/asia"
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber-600 dark:text-amber-400 hover:underline inline-flex items-center gap-1"
          >
            Bloomberg Asia <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* A. MARKET SNAPSHOT (8 KPI CARDS — PRIMARY INDONESIA) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            A. Market Snapshot — Indikator Utama Indonesia (BI-Rate 6,00%)
          </h3>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">Klik kartu untuk detail</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {data.kpis.map((k) => {
            const dirColor =
              k.direction === 'up'
                ? 'text-emerald-600 dark:text-emerald-400'
                : k.direction === 'down'
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-amber-600 dark:text-amber-400';

            return (
              <div
                key={k.id}
                onClick={() => onSwitchTab(k.targetTab)}
                className="cursor-pointer glass-panel hover:border-emerald-500/40 rounded-xl p-4 transition group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-100 transition">
                      {k.label}
                    </span>
                    <span className="text-[10px] font-mono-num text-slate-400 dark:text-slate-500">{k.badge}</span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 mt-1">
                    <span className="text-xl font-extrabold font-mono-num text-slate-900 dark:text-white">
                      {k.value}
                    </span>
                    <span
                      className={`text-xs font-mono-num font-semibold ${dirColor} flex items-center gap-1`}
                    >
                      {k.direction === 'up' ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : k.direction === 'down' ? (
                        <TrendingDown className="w-3 h-3" />
                      ) : (
                        <Minus className="w-3 h-3" />
                      )}
                      {k.change}
                    </span>
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-200/80 dark:border-[#1E2D45]/80 flex items-center justify-between text-[10px] font-mono-num text-slate-500 dark:text-slate-400">
                  <span className="truncate max-w-[140px]">{k.date}</span>
                  <a
                    href={k.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-emerald-600 dark:text-emerald-400 hover:underline shrink-0"
                  >
                    {k.source} ↗
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* B. MARKET CONDITION & D. MARKET SUMMARY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 glass-panel rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                B. Market Condition Matrix
              </h3>
              <span className="text-[10px] font-mono-num text-amber-600 dark:text-amber-400">MULTI-INDIKATOR</span>
            </div>

            <div className="grid grid-cols-5 gap-1.5 mb-4 text-center font-mono-num text-[11px]">
              <div className="py-2 px-1 rounded-lg bg-slate-50/80 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] text-slate-400 dark:text-slate-500">
                <div className="font-bold">BULLISH</div>
                <div className="text-[9px] mt-0.5">Tidak Aktif</div>
              </div>
              <div className="py-2 px-1 rounded-lg bg-slate-50/80 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] text-slate-400 dark:text-slate-500">
                <div className="font-bold">BEARISH</div>
                <div className="text-[9px] mt-0.5">Terbatas</div>
              </div>
              <div className="py-2 px-1 rounded-lg bg-amber-500/20 border-2 border-amber-400 text-amber-700 dark:text-amber-300">
                <div className="font-extrabold">SIDEWAYS</div>
                <div className="text-[9px] mt-0.5 text-amber-800 dark:text-amber-200">AKTIF</div>
              </div>
              <div className="py-2 px-1 rounded-lg bg-slate-50/80 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] text-slate-400 dark:text-slate-500">
                <div className="font-bold">RISK-ON</div>
                <div className="text-[9px] mt-0.5">Selektif</div>
              </div>
              <div className="py-2 px-1 rounded-lg bg-rose-500/15 border border-rose-500/50 text-rose-700 dark:text-rose-300">
                <div className="font-bold">RISK-OFF</div>
                <div className="text-[9px] mt-0.5 text-rose-700 dark:text-rose-200">MODERAT</div>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] space-y-2 text-xs leading-relaxed">
              <div className="font-bold text-amber-600 dark:text-amber-400">
                Status Pasar: SIDEWAYS — CAUTIOUS RISK-OFF
              </div>
              <p className="text-slate-600 dark:text-slate-300">
                <strong className="text-emerald-600 dark:text-emerald-400 font-mono-num text-[10px] mr-1">FAKTA:</strong>
                IHSG berada di level {data.kpis[0]?.value} ({data.kpis[1]?.value} harian), BI-Rate 6,00% (DF 5,25% | LF 6,75%), dan USD/IDR {data.kpis[3]?.value}.
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                <strong className="text-purple-700 dark:text-purple-300 font-mono-num text-[10px] mr-1">ANALISIS:</strong>
                Diversifikasi lintas aset (Saham Indonesia defensif di Stockbit, Saham US, Obligasi SBN di Bibit, dan alokasi terukur Crypto) membantu meredam volatilitas saat arus dana asing &amp; rebalancing MSCI berlangsung.
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-[#1E2D45] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Indikator: IHSG 1D–1Y, Bandarmology 1M, MSCI EIDO</span>
            <button
              onClick={() => onSwitchTab('market')}
              className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium shrink-0 ml-2 cursor-pointer"
            >
              Market Monitor →
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 glass-panel rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                D. Executive Market Summary (3-Pillar Briefing)
              </h3>
              <span className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400">
                Update: {data.lastUpdated}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div className="p-3.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] flex flex-col justify-between">
                <div>
                  <div className="text-emerald-600 dark:text-emerald-400 font-bold text-xs mb-2">
                    01. Apa yang Sedang Terjadi?
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Saham Indonesia bergerak konsolidasi dengan rotasi bandarmology masuk ke TLKM, ADRO, ANTM sementara keluar dari Big Banks; Wall Street &amp; Crypto bergerak dinamis mengikuti US 10Y yield.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-200/80 dark:border-[#1E2D45]/80 text-[10px] text-slate-500 dark:text-slate-400 font-mono-num">
                  IDX · Stockbit · MSCI
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] flex flex-col justify-between">
                <div>
                  <div className="text-amber-600 dark:text-amber-400 font-bold text-xs mb-2">
                    02. Mengapa Hal Ini Terjadi?
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Kenaikan BI-Rate ke 6,00% menjaga stabilitas Rupiah dan membuat imbal hasil Obligasi SBN di Bibit tetap atraktif (~6,4%–6,9%), sementara dana asing menyesuaikan bobot portofolio regional Asia.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-200/80 dark:border-[#1E2D45]/80 text-[10px] text-slate-500 dark:text-slate-400 font-mono-num">
                  BI-Rate · Bloomberg Asia
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] flex flex-col justify-between">
                <div>
                  <div className="text-emerald-600 dark:text-emerald-400 font-bold text-xs mb-2">
                    03. Apa yang Perlu Dipantau?
                  </div>
                  <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-disc pl-4">
                    <li>Arus Bandarmology 1M (Masuk vs Keluar) &amp; PER/PBV vs Average.</li>
                    <li>Rasio utang (DER &amp; Debt-to-Asset) emiten di era bunga 6,00%.</li>
                    <li>Update indeks MSCI &amp; berita makro Bloomberg Asia.</li>
                  </ul>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-200/80 dark:border-[#1E2D45]/80 text-[10px] text-slate-500 dark:text-slate-400 font-mono-num">
                  Watchlist · Fundamental
                </div>
              </div>
            </div>
          </div>

          {/* Quick Watchlist Bar with Live Prices */}
          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-[#1E2D45] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Pantauan Cepat Watchlist Utama:</span>
            <div className="flex flex-wrap items-center gap-2 font-mono-num">
              {(['BBCA', 'BBRI', 'TLKM'] as TickerCode[]).map((code) => {
                const st = data.stocks[code];
                const up = st.dailyDir === 'up';
                return (
                  <button
                    key={code}
                    onClick={() => onOpenCompany(code)}
                    className="px-2.5 py-1 rounded bg-slate-100 dark:bg-[#162138] hover:bg-slate-200/80 dark:hover:bg-[#1E2E4E] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#243452] transition cursor-pointer"
                  >
                    {code}{' '}
                    <span className={`ml-1 ${up ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {st.price.replace('Rp', '')} ({st.dailyChange})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* LIVE MULTI-SOURCE MARKET WIRE (KONTAN.CO.ID, BLOOMBERG.COM, MSCI, CNBC, STOCKBIT, BIBIT, COINMARKET) */}
      {liveNews.length > 0 && (
        <div className="glass-panel rounded-xl p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Live Market &amp; Economic Wire — Kontan.co.id, Bloomberg.com, MSCI, CNBC &amp; Global
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Berita pasar saham &amp; ekonomi domestik hingga internasional secara real-time.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center bg-slate-100/80 dark:bg-[#0A1120] p-0.5 rounded-lg border border-slate-200 dark:border-[#1E2D45] text-[11px] font-mono-num">
                {(
                  [
                    { id: 'ALL', label: 'Semua' },
                    { id: 'Kontan', label: 'Kontan.co.id' },
                    { id: 'Bloomberg Asia', label: 'Bloomberg.com' },
                    { id: 'MSCI', label: 'MSCI' },
                    { id: 'CNBC Indonesia', label: 'CNBC' },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setWireSource(s.id)}
                    className={`px-2.5 py-1 rounded transition cursor-pointer whitespace-nowrap ${
                      wireSource === s.id
                        ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <button
                onClick={() => onSwitchTab('news')}
                className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer whitespace-nowrap"
              >
                Semua Berita ({liveNews.length}) →
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {topLiveHeadlines.map((n) => {
              const sColor =
                n.sentiment === 'Positif'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : n.sentiment === 'Negatif'
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-amber-600 dark:text-amber-400';
              const displayPlatform =
                n.platform === 'Kontan'
                  ? 'Kontan.co.id'
                  : n.platform === 'Bloomberg Asia'
                    ? 'Bloomberg.com'
                    : n.platform || n.source;
              return (
                <a
                  key={n.id}
                  href={n.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-xl bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] hover:border-emerald-500/50 flex flex-col justify-between transition group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5 mb-1.5 text-[11px] font-mono-num">
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{displayPlatform}</span>
                      <span className={`font-semibold ${sColor}`}>{n.sentiment}</span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 leading-snug mb-2 line-clamp-2">
                      {n.title}
                    </h4>
                  </div>
                  <div className="pt-2 border-t border-slate-200/80 dark:border-[#1E2D45]/80 flex items-center justify-between text-[10px] font-mono-num text-slate-500 dark:text-slate-400">
                    <span className="truncate">{n.date}</span>
                    <span className="text-emerald-600 dark:text-emerald-400 shrink-0 ml-1">Baca ↗</span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      )}

      {/* C. TOP MARKET HIGHLIGHTS */}
      <div className="glass-panel rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              C. Top 5 Market Highlights — Ringkasan Katalis Utama Indonesia
            </h3>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
              Perkembangan paling material yang memengaruhi IHSG, suku bunga BI 6,00%, dan emiten unggulan.
            </p>
          </div>
          <button
            onClick={() => onSwitchTab('news')}
            className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline self-start sm:self-auto cursor-pointer"
          >
            Lihat Semua Berita &amp; Sentimen →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {data.highlights.map((h, i) => {
            const impactColor =
              h.impactType === 'positive'
                ? 'text-emerald-600 dark:text-emerald-400'
                : h.impactType === 'negative'
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-amber-600 dark:text-amber-400';

            return (
              <div
                key={i}
                className="p-3.5 rounded-xl bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] hover:border-slate-300 dark:hover:border-[#2C4166] flex flex-col justify-between transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5 mb-2 text-[10px] font-mono-num">
                    <span className="text-slate-500 dark:text-slate-400">{h.date}</span>
                    <span className={`font-semibold ${impactColor}`}>{h.impact}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-snug mb-2">{h.title}</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mb-2.5">{h.summary}</p>
                </div>
                <div className="pt-2.5 border-t border-slate-200/80 dark:border-[#1E2D45]/80 space-y-1 text-[10px]">
                  <div className="text-slate-600 dark:text-slate-300">
                    <span className="text-slate-400 dark:text-slate-500">Terdampak:</span> {h.affected}
                  </div>
                  <div className="flex items-center justify-between font-mono-num">
                    <span className="text-slate-400 dark:text-slate-500">Sumber:</span>
                    <a
                      href={h.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      {h.source} ↗
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
