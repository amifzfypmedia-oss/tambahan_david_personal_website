import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Globe, Landmark, MinusCircle, PlusCircle, Search, X } from 'lucide-react';
import {
  DashboardData,
  GlobalAssetFilter,
  LiveMoverItem,
  TickerCode,
} from '../data/dashboardData';
import {
  computeLivePbv,
  computeLivePer,
  formatBillionIdr,
  getStockBrokerMovements,
  IDX_FUNDAMENTALS_MAP,
  LiveUsStockItem,
  US_FUNDAMENTALS_MAP,
} from '../data/multiAssetData';
import {
  ALL_COMPANY_PROFILES,
  CompanyResearchProfile,
} from '../data/companyResearchData';

interface CompanyResearchTabProps {
  data: DashboardData;
  activeCompany: string;
  globalAsset: GlobalAssetFilter;
  liveMovers: LiveMoverItem[];
  liveUsStocks: LiveUsStockItem[];
  usdIdrRate: number;
  onSelectCompany: (ticker: string) => void;
}

const CORE_ID_ORDER = [
  'BBCA',
  'BBRI',
  'BMRI',
  'BBNI',
  'TLKM',
  'ASII',
  'ADRO',
  'ANTM',
  'AMMN',
  'ICBP',
  'KLBF',
  'BREN',
  'UNTR',
  'BSDE',
  'ACES',
  'BIRD',
  'GOTO',
];

const CORE_US_ORDER = [
  'NVDA',
  'AAPL',
  'MSFT',
  'AMZN',
  'GOOGL',
  'META',
  'TSLA',
  'JPM',
  'BRK-B',
  'TSM',
];

const ALL_TICKER_ORDER = [...CORE_ID_ORDER, ...CORE_US_ORDER];

function buildUnifiedProfile(
  ticker: string,
  data: DashboardData,
): CompanyResearchProfile | null {
  if (ticker === 'BBCA' || ticker === 'BBRI' || ticker === 'TLKM') {
    const st = data.stocks[ticker as TickerCode];
    return {
      ticker: st.ticker,
      name: st.name,
      market: 'ID',
      exchange: 'IDX',
      sector: st.sector,
      irUrl: st.irUrl,
      period: st.fundamentals.period,
      source: st.fundamentals.source,
      currency: 'IDR',
      trendUnit: 'Rp T',
      kpis: st.fundamentals.kpis,
      financialTrend: st.fundamentals.financialTrend,
      corporateAction: st.fundamentals.corporateAction,
      catalysts: st.fundamentals.catalysts,
      risks: st.fundamentals.risks,
      summary6: st.fundamentals.summary6,
    };
  }
  return ALL_COMPANY_PROFILES[ticker] ?? null;
}

export const CompanyResearchTab: React.FC<CompanyResearchTabProps> = ({
  data,
  activeCompany,
  globalAsset,
  liveMovers,
  liveUsStocks,
  usdIdrRate,
  onSelectCompany,
}) => {
  const [marketFilter, setMarketFilter] = useState<'ALL' | 'ID' | 'US'>(
    globalAsset === 'ID' ? 'ID' : globalAsset === 'US' ? 'US' : 'ALL',
  );
  const [searchQuery, setSearchQuery] = useState('');

  // Sync market filter when top-header globalAsset switches between ALL / ID / US
  useEffect(() => {
    if (globalAsset === 'ID') {
      setMarketFilter('ID');
      if (!CORE_ID_ORDER.includes(activeCompany)) {
        onSelectCompany('BBCA');
      }
    } else if (globalAsset === 'US') {
      setMarketFilter('US');
      if (!CORE_US_ORDER.includes(activeCompany)) {
        onSelectCompany('NVDA');
      }
    } else if (globalAsset === 'ALL') {
      setMarketFilter('ALL');
    }
  }, [globalAsset, activeCompany, onSelectCompany]);

  const idMoverMap = useMemo(() => {
    const map: Record<string, LiveMoverItem> = {};
    liveMovers.forEach((m) => {
      map[m.ticker] = m;
    });
    return map;
  }, [liveMovers]);

  const usStockMap = useMemo(() => {
    const map: Record<string, LiveUsStockItem> = {};
    liveUsStocks.forEach((u) => {
      map[u.ticker] = u;
    });
    return map;
  }, [liveUsStocks]);

  const companyDirectory = useMemo(() => {
    return ALL_TICKER_ORDER.map((ticker) => {
      const profile = buildUnifiedProfile(ticker, data);
      if (!profile) return null;
      const isId = profile.market === 'ID';
      const idLive = isId ? idMoverMap[ticker] : undefined;
      const usLive = !isId ? usStockMap[ticker] : undefined;
      const change1DPct = isId
        ? idLive?.change1DPct ??
          (ticker === 'BBCA' || ticker === 'BBRI' || ticker === 'TLKM'
            ? parseFloat(data.stocks[ticker].dailyChange.replace(',', '.')) || 0
            : 0)
        : usLive?.change1DPct ?? 0;

      return {
        ticker,
        name: profile.name,
        market: profile.market,
        exchange: profile.exchange,
        sector: profile.sector,
        change1DPct,
      };
    }).filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [data, idMoverMap, usStockMap]);

  const filteredDirectory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return companyDirectory.filter((c) => {
      if (marketFilter !== 'ALL' && c.market !== marketFilter) return false;
      if (!q) return true;
      return (
        c.ticker.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.sector.toLowerCase().includes(q)
      );
    });
  }, [companyDirectory, marketFilter, searchQuery]);

  const currentTicker = ALL_TICKER_ORDER.includes(activeCompany) ? activeCompany : 'BBCA';
  const profile = buildUnifiedProfile(currentTicker, data) ?? buildUnifiedProfile('BBCA', data)!;
  const isIdStock = profile.market === 'ID';

  const idLive = isIdStock ? idMoverMap[currentTicker] : undefined;
  const idFund = isIdStock ? IDX_FUNDAMENTALS_MAP[currentTicker] : undefined;
  const usLive = !isIdStock ? usStockMap[currentTicker] : undefined;
  const usFund = !isIdStock ? US_FUNDAMENTALS_MAP[currentTicker] : undefined;
  const coreLegacy =
    currentTicker === 'BBCA' || currentTicker === 'BBRI' || currentTicker === 'TLKM'
      ? data.stocks[currentTicker]
      : null;

  // Derived Live Price & Valuation Metrics
  const livePriceDisplay = isIdStock
    ? idLive
      ? `Rp${Math.round(idLive.price).toLocaleString('id-ID')}`
      : coreLegacy?.price ?? '-'
    : usLive
      ? `$${usLive.priceUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : 'Memuat...';

  const liveEstIdrDisplay =
    !isIdStock && usLive
      ? `≈ Rp${Math.round(usLive.priceUsd * usdIdrRate).toLocaleString('id-ID')}`
      : null;

  const liveChange1D = isIdStock ? idLive?.change1DPct ?? null : usLive?.change1DPct ?? null;

  const avg1MDisplay = isIdStock
    ? idLive?.avgPrice1M
      ? `Rp${Math.round(idLive.avgPrice1M).toLocaleString('id-ID')}`
      : coreLegacy?.valuation.avgPrice1M ?? '-'
    : usLive?.avgPrice1M
      ? `$${usLive.avgPrice1M.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : '-';

  const vsAvgPct = isIdStock ? idLive?.priceVsAvgPct ?? null : usLive?.priceVsAvgPct ?? null;

  const perDisplay = isIdStock
    ? idLive && idFund
      ? computeLivePer(idLive.price, idFund.eps)
      : coreLegacy?.valuation.per ?? (idFund?.eps && idFund.eps < 0 ? 'Negatif' : '-')
    : usLive && usFund && usFund.epsUsd > 0
      ? `${(usLive.priceUsd / usFund.epsUsd).toFixed(1)}x`
      : usFund
        ? `~${usFund.avg5yPer}x`
        : '-';

  const pbvDisplay = isIdStock
    ? idLive && idFund
      ? computeLivePbv(idLive.price, idFund.bvps)
      : coreLegacy?.valuation.pbv ?? '-'
    : usLive && usFund && usFund.bvpsUsd > 0
      ? `${(usLive.priceUsd / usFund.bvpsUsd).toFixed(1)}x`
      : '-';

  const avg5yPerDisplay = isIdStock
    ? idFund && idFund.avg5yPer > 0
      ? `${idFund.avg5yPer.toFixed(1).replace('.', ',')}x`
      : 'N/A'
    : usFund
      ? `${usFund.avg5yPer.toFixed(1)}x`
      : '-';

  const avg5yPbvDisplay = isIdStock
    ? idFund
      ? `${idFund.avg5yPbv.toFixed(2).replace('.', ',')}x`
      : '-'
    : 'Wall Street';

  const derDisplay = isIdStock
    ? idFund
      ? `${idFund.der.toFixed(2).replace('.', ',')}x`
      : '-'
    : usFund
      ? `${usFund.der.toFixed(2)}x`
      : '-';

  const darDisplay = isIdStock
    ? idFund
      ? `${idFund.debtToAssetPct.toFixed(1).replace('.', ',')}%`
      : '-'
    : usFund
      ? `${usFund.debtToAssetPct.toFixed(1)}%`
      : '-';

  const divYieldDisplay = isIdStock
    ? idFund
      ? `${idFund.divYield.toFixed(2).replace('.', ',')}%`
      : '-'
    : usFund
      ? `${usFund.divYield.toFixed(2)}%`
      : '-';

  const roeDisplay = isIdStock
    ? idFund
      ? `${idFund.roe.toFixed(1).replace('.', ',')}%`
      : '-'
    : usFund
      ? `${usFund.roe.toFixed(1)}%`
      : '-';

  const trendMaxAbs = Math.max(
    ...profile.financialTrend.map((t) => Math.abs(t.netProfit)),
    1,
  );

  const stockbitUrl = isIdStock
    ? `https://stockbit.com/symbol/${profile.ticker}`
    : `https://stockbit.com/symbol/${profile.ticker}`;

  const tvUrl = isIdStock
    ? `https://www.tradingview.com/symbols/IDX-${profile.ticker}/`
    : `https://www.tradingview.com/symbols/${profile.exchange}-${profile.ticker.replace('-', '.')}/`;

  return (
    <section className="space-y-6">
      {/* TOP BAR + MARKET FILTER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-2 border-b border-slate-200/80 dark:border-[#1E2D45]/80">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
            <span>Company Research — Analisis Fundamental Saham Indonesia &amp; US</span>
            <span className="text-[11px] font-mono-num px-2 py-0.5 rounded bg-emerald-50/80 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
              27 Emiten (17 ID · 10 US)
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Bedah fundamental lengkap seluruh saham Indonesia (BEI) dan Global/US (NASDAQ &amp; NYSE): PER/PBV live, DER, Rasio Utang/Aset, Average 1M, Bandarmology 1M, tren laba, dan katalis/risiko.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Market Toggle */}
          <div className="flex items-center bg-slate-100/80 dark:bg-[#0A1120] p-1 rounded-xl border border-slate-200 dark:border-[#1E2D45] text-xs font-mono-num">
            {[
              { id: 'ALL', label: `Semua (${ALL_TICKER_ORDER.length})` },
              { id: 'ID', label: `Saham ID (${CORE_ID_ORDER.length})` },
              { id: 'US', label: `Saham US (${CORE_US_ORDER.length})` },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  const next = m.id as 'ALL' | 'ID' | 'US';
                  setMarketFilter(next);
                  if (next === 'ID' && !CORE_ID_ORDER.includes(currentTicker)) {
                    onSelectCompany('BBCA');
                  } else if (next === 'US' && !CORE_US_ORDER.includes(currentTicker)) {
                    onSelectCompany('NVDA');
                  }
                }}
                className={`px-3 py-1 rounded-lg transition cursor-pointer whitespace-nowrap ${
                  marketFilter === m.id
                    ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Search Company */}
          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari BBCA, ADRO, NVDA, AAPL..."
              className="w-full bg-slate-100/80 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] focus:border-emerald-500 rounded-lg pl-8 pr-7 py-1.5 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-500 focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                aria-label="Hapus pencarian emiten"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ALL-STOCK SELECTOR STRIP (17 ID + 10 US) */}
      <div className="glass-panel rounded-xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>
            Pilih Emiten untuk Dibedah ({filteredDirectory.length} tersedia):
          </span>
          <span className="font-mono-num text-slate-400 dark:text-slate-500">
            Klik ticker mana pun (Saham ID maupun Saham US)
          </span>
        </div>

        {filteredDirectory.length === 0 ? (
          <div className="text-xs text-slate-500 dark:text-slate-400 py-3 text-center">
            Tidak ditemukan emiten yang cocok dengan &quot;{searchQuery}&quot;.
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {filteredDirectory.map((item) => {
              const active = item.ticker === currentTicker;
              return (
                <button
                  key={item.ticker}
                  onClick={() => onSelectCompany(item.ticker)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono-num border transition cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? 'bg-emerald-500 text-white dark:text-slate-950 border-sky-400 font-extrabold shadow-sm shadow-sky-500/30'
                      : 'bg-slate-50/85 dark:bg-[#0A1120] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-[#1E2D45] hover:border-emerald-500/50 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title={`${item.ticker} — ${item.name} (${item.sector})`}
                >
                  <span
                    className={`text-[9px] px-1 rounded font-bold ${
                      active
                        ? 'bg-white/25 dark:bg-slate-950/25 text-white dark:text-slate-950'
                        : item.market === 'ID'
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                    }`}
                  >
                    {item.market}
                  </span>
                  <span>{item.ticker}</span>
                  {item.change1DPct !== 0 && (
                    <span
                      className={`text-[10px] ${
                        active
                          ? 'text-white/95 dark:text-slate-950 font-bold'
                          : item.change1DPct >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {item.change1DPct > 0 ? '+' : ''}
                      {item.change1DPct.toFixed(1)}%
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* HEADER CARD FOR SELECTED COMPANY */}
      <div className="glass-panel rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-mono-num font-extrabold text-sm border border-emerald-500/30">
              {profile.ticker}
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-mono-num font-bold border ${
                isIdStock
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                  : 'bg-emerald-50/80 dark:bg-emerald-500/15 text-teal-700 dark:text-teal-300 border-emerald-500/30'
              }`}
            >
              {isIdStock ? 'SAHAM INDONESIA · IDX' : `SAHAM US · ${profile.exchange}`}
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{profile.name}</h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">· {profile.sector}</span>
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>
              Acuan Fundamental: <strong className="text-slate-700 dark:text-slate-200">{profile.period}</strong>
            </span>
            <span>|</span>
            <a
              href={profile.irUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
            >
              {profile.source} <ExternalLink className="w-3 h-3" />
            </a>
            <span>·</span>
            <a
              href={stockbitUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
            >
              Stockbit {profile.ticker} <ExternalLink className="w-3 h-3" />
            </a>
            <span>·</span>
            <a
              href={tvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:underline inline-flex items-center gap-1"
            >
              TradingView <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        <div className="flex items-center gap-5 font-mono-num flex-wrap">
          <div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400">Harga Live</div>
            <div className="text-lg font-extrabold text-slate-900 dark:text-white flex items-baseline gap-1.5">
              <span>{livePriceDisplay}</span>
              {liveChange1D !== null && (
                <span
                  className={`text-xs font-bold ${
                    liveChange1D >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  ({liveChange1D > 0 ? '+' : ''}
                  {liveChange1D.toFixed(2)}%)
                </span>
              )}
            </div>
            {liveEstIdrDisplay && (
              <div className="text-[10px] text-slate-500 dark:text-slate-400">{liveEstIdrDisplay}</div>
            )}
          </div>
          <div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400">Avg 1M (MA20)</div>
            <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{avg1MDisplay}</div>
            {vsAvgPct !== null && (
              <div
                className={`text-[10px] ${
                  vsAvgPct >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {vsAvgPct >= 0 ? '+' : ''}
                {vsAvgPct.toFixed(1)}% vs Avg
              </div>
            )}
          </div>
          <div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400">PER / PBV Live</div>
            <div className="text-sm font-bold text-slate-700 dark:text-slate-200">
              {perDisplay} / {pbvDisplay}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400">ROE: {roeDisplay}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400">Div. Yield</div>
            <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{divYieldDisplay}</div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400">DER: {derDisplay}</div>
          </div>
        </div>
      </div>

      {/* VALUATION + DER + DEBT-TO-ASSET + BANDARMOLOGY (ID) / GLOBAL PROFILE (US) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 glass-panel rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Valuasi (PER/PBV), Rasio Utang (DER &amp; Debt-to-Asset) &amp; Average
            </h4>
            <span className="text-[10px] font-mono-num text-emerald-600 dark:text-emerald-400">
              {isIdStock ? '9M 2026 + Harga Live' : 'TTM + Harga Live USD'}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono-num">
            <div className="p-2.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">PER (vs Avg 5Y)</div>
              <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{perDisplay}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Avg5Y: {avg5yPerDisplay}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">PBV (vs Avg 5Y)</div>
              <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{pbvDisplay}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">{avg5yPbvDisplay}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">DER (Utang/Ekuitas)</div>
              <div className="text-sm font-bold text-amber-600 dark:text-amber-400 mt-0.5">{derDisplay}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Debt-to-Equity</div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Rasio Utang / Aset</div>
              <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">{darDisplay}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Debt-to-Asset</div>
            </div>
          </div>
        </div>

        {isIdStock && idFund ? (
          <div className="lg:col-span-6 glass-panel rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Bandarmology 1 Bulan Terakhir (Dana Masuk vs Keluar)
              </h4>
              <span
                className={`text-[11px] font-mono-num font-bold ${
                  idFund.bandar1M.netFlowB >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {idFund.bandar1M.status}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono-num">
              <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25">
                <div className="text-[10px] text-emerald-700 dark:text-emerald-300 font-sans">Masuk (Inflow 1M)</div>
                <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  +{formatBillionIdr(idFund.bandar1M.inflowB)}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  Buy: {idFund.bandar1M.topBuyBrokers}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/25">
                <div className="text-[10px] text-rose-700 dark:text-rose-300 font-sans">Keluar (Outflow 1M)</div>
                <div className="text-sm font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                  -{formatBillionIdr(idFund.bandar1M.outflowB)}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  Sell: {idFund.bandar1M.topSellBrokers}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Net Flow 1M</div>
                <div
                  className={`text-sm font-bold mt-0.5 ${
                    idFund.bandar1M.netFlowB >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {formatBillionIdr(idFund.bandar1M.netFlowB, true)}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">30 Hari Bursa</div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Avg Harga Bandar</div>
                <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  Rp{idFund.bandar1M.avgBandarPrice.toLocaleString('id-ID')}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Broker Avg 1M</div>
              </div>
            </div>

            {/* Domestik / Lokal / Asing Broker Breakdown (Masuk vs Keluar) */}
            {(() => {
              const { buyers, sellers } = getStockBrokerMovements(currentTicker);
              return (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-200/80 dark:border-[#1E2D45]/80 text-[11px] font-mono-num">
                  <div className="p-2 rounded-lg bg-emerald-500/[0.06] border border-emerald-500/20 space-y-1">
                    <div className="text-[10px] font-sans font-bold text-emerald-600 dark:text-emerald-400">
                      ↑ BROKER MASUK (Domestik / Lokal / Asing)
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {buyers.map((b) => (
                        <span
                          key={`cr-in-${b.code}`}
                          title={`${b.code} — ${b.name} (${b.category})`}
                          className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[10px]"
                        >
                          {b.code}{' '}
                          <span className="text-[9px] text-slate-600 dark:text-slate-300">
                            ({b.category === 'DOMESTIK' ? 'Dom' : b.category === 'LOKAL' ? 'Lok' : 'Asg'})
                          </span>{' '}
                          +{formatBillionIdr(b.valueB)}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-rose-500/[0.06] border border-rose-500/20 space-y-1">
                    <div className="text-[10px] font-sans font-bold text-rose-600 dark:text-rose-400">
                      ↓ BROKER KELUAR (Domestik / Lokal / Asing)
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {sellers.map((s) => (
                        <span
                          key={`cr-out-${s.code}`}
                          title={`${s.code} — ${s.name} (${s.category})`}
                          className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 text-[10px]"
                        >
                          {s.code}{' '}
                          <span className="text-[9px] text-slate-600 dark:text-slate-300">
                            ({s.category === 'DOMESTIK' ? 'Dom' : s.category === 'LOKAL' ? 'Lok' : 'Asg'})
                          </span>{' '}
                          -{formatBillionIdr(s.valueB)}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        ) : (
          <div className="lg:col-span-6 glass-panel rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Profil Pasar Global &amp; Performa Wall Street ({profile.exchange})
              </h4>
              <span className="text-[11px] font-mono-num text-emerald-600 dark:text-emerald-400 font-bold">
                {usFund?.marketCapUsd ?? '-'} Cap
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono-num">
              <div className="p-2.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Return 1W / 1M</div>
                <div className="text-xs font-bold mt-1">
                  <span
                    className={
                      (usLive?.change1WPct ?? 0) >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }
                  >
                    {usLive
                      ? `${usLive.change1WPct >= 0 ? '+' : ''}${usLive.change1WPct.toFixed(1)}%`
                      : '-'}
                  </span>
                  <span className="text-slate-400 dark:text-slate-500 mx-1">/</span>
                  <span
                    className={
                      (usLive?.change1MPct ?? 0) >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }
                  >
                    {usLive
                      ? `${usLive.change1MPct >= 0 ? '+' : ''}${usLive.change1MPct.toFixed(1)}%`
                      : '-'}
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans mt-0.5">Live USD</div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">EPS / BVPS (TTM)</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                  ${usFund?.epsUsd.toFixed(2) ?? '-'}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  BVPS: ${usFund?.bvpsUsd.toFixed(2) ?? '-'}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Return on Equity</div>
                <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{roeDisplay}</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Efisiensi Modal</div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Akses Sekuritas</div>
                <a
                  href={`https://stockbit.com/symbol/${profile.ticker}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline mt-1 inline-flex items-center gap-1 font-sans"
                >
                  Stockbit US <ExternalLink className="w-3 h-3" />
                </a>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Fractional Ready</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 8 FUNDAMENTAL METRICS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {profile.kpis.map((k) => (
          <div key={k.label} className="glass-panel rounded-xl p-4">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{k.label}</div>
            <div className="text-lg font-extrabold font-mono-num text-slate-900 dark:text-white mt-1">{k.val}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{k.note}</div>
          </div>
        ))}
      </div>

      {/* FINANCIAL TREND BAR + CORPORATE ACTION & CATALYSTS/RISKS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 glass-panel rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Tren Laba Bersih ({isIdStock ? 'Rp Triliun — YoY' : 'USD Billion — Tahunan'})
            </h4>
            <div className="grid grid-cols-3 gap-4 items-end h-40 pt-4 px-2 bg-slate-50/80 dark:bg-[#0A1120] rounded-xl border border-slate-200 dark:border-[#1E2D45] pb-3">
              {profile.financialTrend.map((t) => {
                const isNeg = t.netProfit < 0;
                const hPct = Math.max((Math.abs(t.netProfit) / trendMaxAbs) * 78, 18);
                return (
                  <div key={t.period} className="flex flex-col items-center justify-end h-full">
                    <span
                      className={`text-xs font-mono-num font-bold mb-1 ${
                        isNeg ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {isIdStock
                        ? `${isNeg ? '-' : ''}Rp${Math.abs(t.netProfit)}T`
                        : `${isNeg ? '-' : ''}$${Math.abs(t.netProfit)}B`}
                    </span>
                    <div
                      className={`w-12 rounded-t-lg ${
                        isNeg
                          ? 'bg-gradient-to-t from-rose-700 to-rose-400'
                          : 'bg-gradient-to-t from-sky-600 to-sky-400'
                      }`}
                      style={{ height: `${hPct}%` }}
                    />
                    <span className="text-[11px] font-mono-num text-slate-600 dark:text-slate-300 mt-2">
                      {t.period}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
            <div className="text-xs font-bold text-amber-600 dark:text-amber-400 mb-1 flex items-center gap-1.5">
              <Landmark className="w-3.5 h-3.5" />
              Aksi Korporasi, Dividen &amp; Ekspansi Terbaru
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{profile.corporateAction}</p>
          </div>
        </div>

        <div className="lg:col-span-7 glass-panel rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/25">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2.5 flex items-center gap-1.5">
              <PlusCircle className="w-3.5 h-3.5" />
              Katalis Positif Utama
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
              {profile.catalysts.map((c, idx) => (
                <li key={idx}>{c}</li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/25">
            <h4 className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 mb-2.5 flex items-center gap-1.5">
              <MinusCircle className="w-3.5 h-3.5" />
              Risiko Utama
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
              {profile.risks.map((r, idx) => (
                <li key={idx}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* D. 6-POINT FUNDAMENTAL SUMMARY */}
      <div className="glass-panel rounded-xl p-5">
        <h4 className="text-base font-bold text-slate-900 dark:text-white mb-4">
          D. Ringkasan Riset Fundamental 6 Poin — {profile.ticker} ({profile.name})
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
          <div className="p-3.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
            <div className="font-bold text-emerald-600 dark:text-emerald-400 mb-1">1. Perkembangan Fundamental Terbaru</div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{profile.summary6.s1}</p>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
            <div className="font-bold text-emerald-600 dark:text-emerald-400 mb-1">2. Faktor Pendukung Pertumbuhan</div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{profile.summary6.s2}</p>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
            <div className="font-bold text-amber-600 dark:text-amber-400 mb-1">3. Tantangan Bisnis</div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{profile.summary6.s3}</p>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
            <div className="font-bold text-rose-600 dark:text-rose-400 mb-1">4. Risiko Utama</div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{profile.summary6.s4}</p>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
            <div className="font-bold text-purple-700 dark:text-purple-300 mb-1">5. Perubahan vs Laporan Sebelumnya</div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{profile.summary6.s5}</p>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
            <div className="font-bold text-teal-700 dark:text-teal-300 mb-1">6. Hal yang Perlu Dipantau Investor</div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{profile.summary6.s6}</p>
          </div>
        </div>
      </div>
    </section>
  );
};
