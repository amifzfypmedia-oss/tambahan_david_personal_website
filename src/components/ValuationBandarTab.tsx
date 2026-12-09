import React, { useMemo, useState } from 'react';
import {
  Activity,
  Calculator,
  ExternalLink,
  Layers,
  Scale,
  Search,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { GlobalAssetFilter, LiveMoverItem } from '../data/dashboardData';
import {
  BandarmologyStatus,
  computeLivePbv,
  computeLivePer,
  formatBillionIdr,
  getBrokerInfo,
  IDX_FUNDAMENTALS_MAP,
  LiveUsStockItem,
  US_FUNDAMENTALS_MAP,
} from '../data/multiAssetData';
import { BrokerBandarPanel } from './BrokerBandarPanel';

interface ValuationBandarTabProps {
  liveMovers: LiveMoverItem[];
  liveUsStocks: LiveUsStockItem[];
  usdIdrRate: number;
  globalAsset: GlobalAssetFilter;
}

type SubView = 'valuation' | 'average' | 'bandarmology';
type ValSortKey = 'per_asc' | 'pbv_asc' | 'der_asc' | 'dar_asc' | 'roe_desc' | 'div_desc';

export const ValuationBandarTab: React.FC<ValuationBandarTabProps> = ({
  liveMovers,
  liveUsStocks,
  usdIdrRate,
  globalAsset,
}) => {
  const [subView, setSubView] = useState<SubView>('valuation');
  const [marketScope, setMarketScope] = useState<'ID' | 'US'>(
    globalAsset === 'US' ? 'US' : 'ID',
  );
  const [sectorFilter, setSectorFilter] = useState<string>('ALL');
  const [valSort, setValSort] = useState<ValSortKey>('per_asc');
  const [bandarStatusFilter, setBandarStatusFilter] = useState<'ALL' | BandarmologyStatus>('ALL');
  const [selectedBandarTicker, setSelectedBandarTicker] = useState<string>('BBCA');
  const [searchText, setSearchText] = useState('');

  // Interactive Average Price Calculator state
  const [calcTicker, setCalcTicker] = useState<string>('TLKM');
  const [oldPrice, setOldPrice] = useState<string>('3100');
  const [oldLots, setOldLots] = useState<string>('10');
  const [newPrice, setNewPrice] = useState<string>('2840');
  const [newLots, setNewLots] = useState<string>('10');

  // Sync marketScope when top-bar globalAsset switches between ID and US
  React.useEffect(() => {
    if (globalAsset === 'US') setMarketScope('US');
    else if (globalAsset === 'ID') setMarketScope('ID');
  }, [globalAsset]);

  // Build unified IDX rows (live price + fallback to avgBandarPrice if snapshot still loading)
  const idxRows = useMemo(() => {
    const moverMap = new Map(liveMovers.map((m) => [m.ticker, m]));
    return Object.values(IDX_FUNDAMENTALS_MAP).map((f) => {
      const m = moverMap.get(f.ticker);
      const price = m?.price ?? f.bandar1M.avgBandarPrice;
      const avg1M = m?.avgPrice1M ?? f.bandar1M.avgBandarPrice;
      const priceVsAvg = avg1M > 0 ? ((price - avg1M) / avg1M) * 100 : 0;
      const priceVsBandar =
        f.bandar1M.avgBandarPrice > 0
          ? ((price - f.bandar1M.avgBandarPrice) / f.bandar1M.avgBandarPrice) * 100
          : 0;
      const perNum = f.eps > 0 ? price / f.eps : null;
      const pbvNum = f.bvps > 0 ? price / f.bvps : null;

      return {
        ticker: f.ticker,
        name: m?.name ?? f.ticker,
        sector: m?.sector ?? 'BEI',
        isBank: (m?.sector ?? '') === 'Keuangan',
        price,
        change1DPct: m?.change1DPct ?? 0,
        change1MPct: m?.change1MPct ?? 0,
        avg1M,
        priceVsAvg,
        priceVsBandar,
        perNum,
        pbvNum,
        perStr: computeLivePer(price, f.eps),
        pbvStr: computeLivePbv(price, f.bvps),
        avg5yPer: f.avg5yPer,
        avg5yPbv: f.avg5yPbv,
        der: f.der,
        debtToAssetPct: f.debtToAssetPct,
        roe: f.roe,
        divYield: f.divYield,
        bandar1M: f.bandar1M,
      };
    });
  }, [liveMovers]);

  const livePriceMap = useMemo(() => {
    const map: Record<string, number> = {};
    idxRows.forEach((r) => {
      map[r.ticker] = r.price;
    });
    return map;
  }, [idxRows]);

  // Build unified US rows
  const usRows = useMemo(() => {
    return liveUsStocks.map((u) => {
      const f = US_FUNDAMENTALS_MAP[u.ticker];
      const perNum = f && f.epsUsd > 0 ? u.priceUsd / f.epsUsd : null;
      const pbvNum = f && f.bvpsUsd > 0 ? u.priceUsd / f.bvpsUsd : null;
      return {
        ticker: u.ticker,
        name: u.name,
        sector: u.sector,
        exchange: u.exchange,
        priceUsd: u.priceUsd,
        change1DPct: u.change1DPct,
        change1MPct: u.change1MPct,
        avg1MUsd: u.avgPrice1M,
        priceVsAvg: u.priceVsAvgPct,
        perNum,
        pbvNum,
        perStr: perNum ? `${perNum.toFixed(1)}x` : 'N/A',
        pbvStr: pbvNum ? `${pbvNum.toFixed(1)}x` : 'N/A',
        avg5yPer: f?.avg5yPer ?? 0,
        der: f?.der ?? 0,
        debtToAssetPct: f?.debtToAssetPct ?? 0,
        roe: f?.roe ?? 0,
        divYield: f?.divYield ?? 0,
        marketCapUsd: f?.marketCapUsd ?? '-',
      };
    });
  }, [liveUsStocks]);

  const idxSectors = useMemo(() => {
    const set = new Set(idxRows.map((r) => r.sector));
    return ['ALL', 'NON_BANK', ...Array.from(set)];
  }, [idxRows]);

  const filteredIdxValuation = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const list = idxRows.filter((r) => {
      const matchSector =
        sectorFilter === 'ALL'
          ? true
          : sectorFilter === 'NON_BANK'
            ? !r.isBank
            : r.sector === sectorFilter;
      const matchSearch =
        !q ||
        r.ticker.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.sector.toLowerCase().includes(q);
      return matchSector && matchSearch;
    });

    return [...list].sort((a, b) => {
      if (valSort === 'per_asc') return (a.perNum ?? 9999) - (b.perNum ?? 9999);
      if (valSort === 'pbv_asc') return (a.pbvNum ?? 9999) - (b.pbvNum ?? 9999);
      if (valSort === 'der_asc') return a.der - b.der;
      if (valSort === 'dar_asc') return a.debtToAssetPct - b.debtToAssetPct;
      if (valSort === 'roe_desc') return b.roe - a.roe;
      return b.divYield - a.divYield;
    });
  }, [idxRows, sectorFilter, searchText, valSort]);

  const filteredUsValuation = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const list = usRows.filter(
      (r) =>
        !q ||
        r.ticker.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.sector.toLowerCase().includes(q),
    );
    return [...list].sort((a, b) => {
      if (valSort === 'per_asc') return (a.perNum ?? 9999) - (b.perNum ?? 9999);
      if (valSort === 'pbv_asc') return (a.pbvNum ?? 9999) - (b.pbvNum ?? 9999);
      if (valSort === 'der_asc') return a.der - b.der;
      if (valSort === 'dar_asc') return a.debtToAssetPct - b.debtToAssetPct;
      if (valSort === 'roe_desc') return b.roe - a.roe;
      return b.divYield - a.divYield;
    });
  }, [usRows, searchText, valSort]);

  const filteredBandarRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return idxRows
      .filter((r) => {
        const matchStatus =
          bandarStatusFilter === 'ALL' || r.bandar1M.status === bandarStatusFilter;
        const matchQ =
          !q ||
          r.ticker.toLowerCase().includes(q) ||
          r.name.toLowerCase().includes(q) ||
          r.bandar1M.topBuyBrokers.toLowerCase().includes(q) ||
          r.bandar1M.topSellBrokers.toLowerCase().includes(q);
        return matchStatus && matchQ;
      })
      .sort((a, b) => b.bandar1M.netFlowB - a.bandar1M.netFlowB);
  }, [idxRows, bandarStatusFilter, searchText]);

  // Bandarmology aggregate totals
  const bandarTotals = useMemo(() => {
    const inflow = idxRows.reduce((s, r) => s + r.bandar1M.inflowB, 0);
    const outflow = idxRows.reduce((s, r) => s + r.bandar1M.outflowB, 0);
    const net = inflow - outflow;
    const accCount = idxRows.filter((r) => r.bandar1M.netFlowB > 0).length;
    const distCount = idxRows.filter((r) => r.bandar1M.netFlowB < 0).length;
    return {
      inflow,
      outflow,
      net,
      avgNet: idxRows.length ? net / idxRows.length : 0,
      accCount,
      distCount,
    };
  }, [idxRows]);

  // Average calculator result
  const calcResult = useMemo(() => {
    const p1 = Number(oldPrice) || 0;
    const l1 = Number(oldLots) || 0;
    const p2 = Number(newPrice) || 0;
    const l2 = Number(newLots) || 0;
    const totalLots = l1 + l2;
    if (totalLots <= 0) return null;
    const avg = (p1 * l1 + p2 * l2) / totalLots;
    const totalCostIdr = (p1 * l1 + p2 * l2) * 100; // 1 lot = 100 lembar BEI
    const selectedStock = idxRows.find((r) => r.ticker === calcTicker);
    const livePrice = selectedStock?.price ?? p2;
    const plPct = avg > 0 ? ((livePrice - avg) / avg) * 100 : 0;
    return {
      avg,
      totalLots,
      totalCostIdr,
      livePrice,
      plPct,
    };
  }, [oldPrice, oldLots, newPrice, newLots, calcTicker, idxRows]);

  const handlePickCalcTicker = (ticker: string) => {
    setCalcTicker(ticker);
    const found = idxRows.find((r) => r.ticker === ticker);
    if (found) {
      setNewPrice(String(Math.round(found.price)));
      setOldPrice(String(Math.round(found.avg1M)));
    }
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-[#1E2D45]/80">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Valuasi (PER/PBV &amp; DER), Average &amp; Bandarmology 1 Bulan
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Halaman terpisah untuk membedah PER/PBV, DER, Rasio Utang/Aset, Harga Rata-Rata (Average 1M &amp; Kalkulator), serta aliran dana Bandarmology 1 bulan (Masuk vs Keluar).
          </p>
        </div>

        {/* Dedicated 3-Module Segmented Switcher */}
        <div className="flex items-center bg-slate-100/90 dark:bg-[#0A1120] p-1 rounded-xl border border-slate-200 dark:border-[#1E2D45] text-xs self-start lg:self-auto overflow-x-auto max-w-full">
          <button
            onClick={() => setSubView('valuation')}
            className={`px-3.5 py-1.5 rounded-md font-semibold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap ${
              subView === 'valuation'
                ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>PER/PBV &amp; DER</span>
          </button>
          <button
            onClick={() => setSubView('average')}
            className={`px-3.5 py-1.5 rounded-md font-semibold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap ${
              subView === 'average'
                ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Average &amp; Kalkulator</span>
          </button>
          <button
            onClick={() => setSubView('bandarmology')}
            className={`px-3.5 py-1.5 rounded-md font-semibold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap ${
              subView === 'bandarmology'
                ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Bandarmology 1M</span>
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* SUB-VIEW 1: VALUASI PER/PBV, DER & RASIO UTANG TERHADAP ASET      */}
      {/* ================================================================= */}
      {subView === 'valuation' && (
        <div className="space-y-5">
          {/* Controls Bar */}
          <div className="glass-panel rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center bg-slate-100/80 dark:bg-[#0A1120] p-1 rounded-lg border border-slate-200 dark:border-[#1E2D45] text-xs">
                <button
                  onClick={() => setMarketScope('ID')}
                  className={`px-3 py-1 rounded font-semibold cursor-pointer transition whitespace-nowrap ${
                    marketScope === 'ID'
                      ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Saham Indonesia ({idxRows.length})
                </button>
                <button
                  onClick={() => setMarketScope('US')}
                  className={`px-3 py-1 rounded font-semibold cursor-pointer transition whitespace-nowrap ${
                    marketScope === 'US'
                      ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Saham Global / US ({usRows.length})
                </button>
              </div>

              {marketScope === 'ID' && (
                <select
                  value={sectorFilter}
                  onChange={(e) => setSectorFilter(e.target.value)}
                  className="bg-slate-100/80 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500"
                >
                  {idxSectors.map((sec) => (
                    <option key={sec} value={sec}>
                      {sec === 'ALL'
                        ? 'Semua Sektor BEI'
                        : sec === 'NON_BANK'
                          ? 'Hanya Non-Bank (13 Emiten)'
                          : sec}
                    </option>
                  ))}
                </select>
              )}

              <select
                value={valSort}
                onChange={(e) => setValSort(e.target.value as ValSortKey)}
                className="bg-slate-100/80 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500"
              >
                <option value="per_asc">Urutkan: PER Termurah</option>
                <option value="pbv_asc">Urutkan: PBV Termurah</option>
                <option value="der_asc">Urutkan: DER Terendah</option>
                <option value="dar_asc">Urutkan: Utang/Aset Terendah</option>
                <option value="roe_desc">Urutkan: ROE Tertinggi</option>
                <option value="div_desc">Urutkan: Dividen Yield Tertinggi</option>
              </select>
            </div>

            <div className="relative sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Cari emiten atau sektor..."
                className="w-full bg-slate-100/80 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Valuation Table */}
          <div className="glass-panel rounded-xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Screener Valuasi PER/PBV, DER &amp; Rasio Utang terhadap Aset —{' '}
                  {marketScope === 'ID' ? 'Saham Indonesia (Stockbit)' : 'Saham Global / US'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Membandingkan PER &amp; PBV saat ini terhadap rata-rata 5 tahun (Average 5Y), serta kesehatan neraca lewat DER dan Debt-to-Asset Ratio.
                </p>
              </div>
              <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                {marketScope === 'ID' ? filteredIdxValuation.length : filteredUsValuation.length}{' '}
                emiten ditampilkan
              </span>
            </div>

            <div className="overflow-x-auto">
              {marketScope === 'ID' ? (
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100/80 dark:bg-[#0A1120] text-slate-500 dark:text-slate-400 font-mono-num text-[11px] border-y border-slate-200 dark:border-[#1E2D45]">
                    <tr>
                      <th className="px-3 py-2.5">Emiten &amp; Sektor</th>
                      <th className="px-3 py-2.5 text-right">Harga Live</th>
                      <th className="px-3 py-2.5 text-right">PER (vs Avg 5Y)</th>
                      <th className="px-3 py-2.5 text-right">PBV (vs Avg 5Y)</th>
                      <th className="px-3 py-2.5 text-right">Status Valuasi</th>
                      <th className="px-3 py-2.5 text-right">DER (Utang/Ekuitas)</th>
                      <th className="px-3 py-2.5 text-right">Utang / Aset (DAR)</th>
                      <th className="px-3 py-2.5 text-right">ROE / Div. Yield</th>
                      <th className="px-3 py-2.5 text-right">Stockbit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1E2D45]/70 font-mono-num">
                    {filteredIdxValuation.map((r) => {
                      const isDiscount =
                        r.perNum !== null && r.avg5yPer > 0 && r.perNum < r.avg5yPer * 0.92;
                      const isPremium =
                        r.perNum !== null && r.avg5yPer > 0 && r.perNum > r.avg5yPer * 1.1;
                      const valLabel = isDiscount
                        ? 'Undervalued vs 5Y'
                        : isPremium
                          ? 'Premium vs 5Y'
                          : 'Fair Value';
                      const valCls = isDiscount
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : isPremium
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-amber-600 dark:text-amber-400';

                      return (
                        <tr key={r.ticker} className="hover:bg-slate-50 dark:hover:bg-[#131F36]">
                          <td className="px-3 py-2.5">
                            <div className="font-bold text-slate-900 dark:text-white">{r.ticker}</div>
                            <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">
                              {r.name} · {r.sector}
                            </div>
                          </td>
                          <td className="px-3 py-2.5 text-right font-bold text-slate-900 dark:text-white">
                            Rp{Math.round(r.price).toLocaleString('id-ID')}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <div className="font-bold text-emerald-600 dark:text-emerald-400">{r.perStr}</div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              Avg5Y: {r.avg5yPer > 0 ? `${r.avg5yPer}x` : '-'}
                            </div>
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <div className="font-bold text-teal-700 dark:text-teal-300">{r.pbvStr}</div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">Avg5Y: {r.avg5yPbv}x</div>
                          </td>
                          <td className={`px-3 py-2.5 text-right font-sans font-semibold text-[11px] ${valCls}`}>
                            {valLabel}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <span
                              className={`font-bold ${
                                r.der <= 1 ? 'text-emerald-600 dark:text-emerald-400' : r.isBank ? 'text-amber-700 dark:text-amber-300' : 'text-rose-600 dark:text-rose-400'
                              }`}
                            >
                              {r.der.toFixed(2).replace('.', ',')}x
                            </span>
                            {r.isBank && (
                              <div className="font-sans text-[9px] text-slate-400 dark:text-slate-500">Termasuk DPK</div>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <div className="font-bold text-slate-700 dark:text-slate-200">
                              {r.debtToAssetPct.toFixed(1).replace('.', ',')}%
                            </div>
                            <div className="w-20 ml-auto h-1.5 bg-slate-100 dark:bg-[#162138] rounded-full overflow-hidden mt-1">
                              <div
                                className={`h-full ${
                                  r.debtToAssetPct < 45
                                    ? 'bg-emerald-500'
                                    : r.debtToAssetPct < 70
                                      ? 'bg-amber-400'
                                      : 'bg-rose-500'
                                }`}
                                style={{ width: `${Math.min(r.debtToAssetPct, 100)}%` }}
                              />
                            </div>
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <div className="text-emerald-600 dark:text-emerald-400">{r.roe.toFixed(1)}%</div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              Div: {r.divYield.toFixed(2)}%
                            </div>
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <a
                              href={`https://stockbit.com/symbol/${r.ticker}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:underline font-sans text-[11px] font-semibold"
                            >
                              Buka <ExternalLink className="w-3 h-3" />
                            </a>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100/80 dark:bg-[#0A1120] text-slate-500 dark:text-slate-400 font-mono-num text-[11px] border-y border-slate-200 dark:border-[#1E2D45]">
                    <tr>
                      <th className="px-3 py-2.5">Ticker US</th>
                      <th className="px-3 py-2.5 text-right">Harga Live (USD / IDR)</th>
                      <th className="px-3 py-2.5 text-right">PER (vs Avg 5Y)</th>
                      <th className="px-3 py-2.5 text-right">PBV</th>
                      <th className="px-3 py-2.5 text-right">DER (Utang/Ekuitas)</th>
                      <th className="px-3 py-2.5 text-right">Utang / Aset (DAR)</th>
                      <th className="px-3 py-2.5 text-right">ROE / Dividen</th>
                      <th className="px-3 py-2.5 text-right">Market Cap</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1E2D45]/70 font-mono-num">
                    {filteredUsValuation.map((r) => (
                      <tr key={r.ticker} className="hover:bg-slate-50 dark:hover:bg-[#131F36]">
                        <td className="px-3 py-2.5">
                          <div className="font-bold text-slate-900 dark:text-white">
                            {r.ticker}{' '}
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">
                              · {r.exchange}
                            </span>
                          </div>
                          <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">
                            {r.name} · {r.sector}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <div className="font-bold text-slate-900 dark:text-white">${r.priceUsd.toFixed(2)}</div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">
                            ≈ Rp{Math.round(r.priceUsd * usdIdrRate).toLocaleString('id-ID')}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <div className="font-bold text-emerald-600 dark:text-emerald-400">{r.perStr}</div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">Avg5Y: {r.avg5yPer}x</div>
                        </td>
                        <td className="px-3 py-2.5 text-right font-bold text-teal-700 dark:text-teal-300">{r.pbvStr}</td>
                        <td className="px-3 py-2.5 text-right">
                          <span
                            className={`font-bold ${
                              r.der <= 0.6 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {r.der.toFixed(2)}x
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <div className="font-bold text-slate-700 dark:text-slate-200">
                            {r.debtToAssetPct.toFixed(1)}%
                          </div>
                          <div className="w-20 ml-auto h-1.5 bg-slate-100 dark:bg-[#162138] rounded-full overflow-hidden mt-1">
                            <div
                              className={`h-full ${
                                r.debtToAssetPct < 45
                                  ? 'bg-emerald-500'
                                  : r.debtToAssetPct < 70
                                    ? 'bg-amber-400'
                                    : 'bg-rose-500'
                              }`}
                              style={{ width: `${Math.min(r.debtToAssetPct, 100)}%` }}
                            />
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <div className="text-emerald-600 dark:text-emerald-400">{r.roe}%</div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">Div: {r.divYield}%</div>
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-700 dark:text-slate-200">{r.marketCapUsd}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-VIEW 2: AVERAGE ANALYSIS (MA20 / AVG BANDAR + KALKULATOR)     */}
      {/* ================================================================= */}
      {subView === 'average' && (
        <div className="space-y-5">
          {/* Interactive Average Down / Up Calculator */}
          <div className="glass-panel rounded-xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Kalkulator Average Saham (Average Down / Average Up)</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Simulasikan harga rata-rata (average) baru portofolio Anda dan bandingkan langsung dengan harga pasar live saat ini.
                </p>
              </div>
              <select
                value={calcTicker}
                onChange={(e) => handlePickCalcTicker(e.target.value)}
                className="bg-slate-100/80 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] rounded-lg px-3 py-1.5 text-xs font-mono-num text-emerald-600 dark:text-emerald-400 font-bold focus:outline-none focus:border-emerald-500"
              >
                {idxRows.map((r) => (
                  <option key={r.ticker} value={r.ticker}>
                    {r.ticker} — Live Rp{Math.round(r.price).toLocaleString('id-ID')}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Harga Beli Lama (Rp)</label>
                  <input
                    type="number"
                    value={oldPrice}
                    onChange={(e) => setOldPrice(e.target.value)}
                    className="w-full bg-slate-100/80 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] rounded-lg px-3 py-2 font-mono-num text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Jumlah Lot Lama</label>
                  <input
                    type="number"
                    value={oldLots}
                    onChange={(e) => setOldLots(e.target.value)}
                    className="w-full bg-slate-100/80 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] rounded-lg px-3 py-2 font-mono-num text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Harga Beli Baru (Rp)</label>
                  <input
                    type="number"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full bg-slate-100/80 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] rounded-lg px-3 py-2 font-mono-num text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Jumlah Lot Baru</label>
                  <input
                    type="number"
                    value={newLots}
                    onChange={(e) => setNewLots(e.target.value)}
                    className="w-full bg-slate-100/80 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] rounded-lg px-3 py-2 font-mono-num text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {calcResult && (
                <div className="lg:col-span-5 grid grid-cols-3 gap-2.5 font-mono-num">
                  <div className="p-3 rounded-lg bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-500/30">
                    <div className="text-[10px] text-teal-700 dark:text-teal-300 font-sans">Average Baru</div>
                    <div className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                      Rp{Math.round(calcResult.avg).toLocaleString('id-ID')}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">{calcResult.totalLots} Lot</div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Total Modal</div>
                    <div className="text-sm font-bold text-slate-700 dark:text-slate-200 mt-0.5">
                      Rp{(calcResult.totalCostIdr / 1e6).toFixed(2).replace('.', ',')} Jt
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      {(calcResult.totalLots * 100).toLocaleString('id-ID')} lbr
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Vs Live ({calcTicker})</div>
                    <div
                      className={`text-sm font-extrabold mt-0.5 ${
                        calcResult.plPct >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {calcResult.plPct >= 0 ? '+' : ''}
                      {calcResult.plPct.toFixed(2)}%
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      Live Rp{Math.round(calcResult.livePrice).toLocaleString('id-ID')}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Dedicated Average Comparison Table (ID + US) */}
          <div className="glass-panel rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Peta Harga Rata-Rata (Average 1M / MA20 &amp; Average Bandar) — Lintas Sektor
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Melihat saham mana yang diperdagangkan di bawah atau di atas harga rata-rata 1 bulan (MA20) dan rata-rata modal bandar.
                </p>
              </div>
              <div className="flex items-center bg-slate-100/80 dark:bg-[#0A1120] p-1 rounded-lg border border-slate-200 dark:border-[#1E2D45] text-xs self-start">
                <button
                  onClick={() => setMarketScope('ID')}
                  className={`px-3 py-1 rounded font-semibold cursor-pointer ${
                    marketScope === 'ID'
                      ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Saham ID ({idxRows.length})
                </button>
                <button
                  onClick={() => setMarketScope('US')}
                  className={`px-3 py-1 rounded font-semibold cursor-pointer ${
                    marketScope === 'US'
                      ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Saham US ({usRows.length})
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              {marketScope === 'ID' ? (
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100/80 dark:bg-[#0A1120] text-slate-500 dark:text-slate-400 font-mono-num text-[11px] border-y border-slate-200 dark:border-[#1E2D45]">
                    <tr>
                      <th className="px-3 py-2.5">Emiten</th>
                      <th className="px-3 py-2.5 text-right">Harga Live</th>
                      <th className="px-3 py-2.5 text-right">Average 1M (MA20)</th>
                      <th className="px-3 py-2.5 text-right">Jarak vs Avg 1M</th>
                      <th className="px-3 py-2.5 text-right">Average Bandar 1M</th>
                      <th className="px-3 py-2.5 text-right">Jarak vs Avg Bandar</th>
                      <th className="px-3 py-2.5 text-right">Posisi Harga</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1E2D45]/70 font-mono-num">
                    {idxRows.map((r) => (
                      <tr key={r.ticker} className="hover:bg-slate-50 dark:hover:bg-[#131F36]">
                        <td className="px-3 py-2.5">
                          <div className="font-bold text-slate-900 dark:text-white">{r.ticker}</div>
                          <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">{r.sector}</div>
                        </td>
                        <td className="px-3 py-2.5 text-right font-bold text-slate-900 dark:text-white">
                          Rp{Math.round(r.price).toLocaleString('id-ID')}
                        </td>
                        <td className="px-3 py-2.5 text-right text-teal-700 dark:text-teal-300">
                          Rp{Math.round(r.avg1M).toLocaleString('id-ID')}
                        </td>
                        <td
                          className={`px-3 py-2.5 text-right font-bold ${
                            r.priceVsAvg >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {r.priceVsAvg >= 0 ? '+' : ''}
                          {r.priceVsAvg.toFixed(2)}%
                        </td>
                        <td className="px-3 py-2.5 text-right text-amber-700 dark:text-amber-300">
                          Rp{r.bandar1M.avgBandarPrice.toLocaleString('id-ID')}
                        </td>
                        <td
                          className={`px-3 py-2.5 text-right font-bold ${
                            r.priceVsBandar >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {r.priceVsBandar >= 0 ? '+' : ''}
                          {r.priceVsBandar.toFixed(2)}%
                        </td>
                        <td className="px-3 py-2.5 text-right font-sans text-[11px]">
                          <span
                            className={
                              r.priceVsAvg >= 0 ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-emerald-600 dark:text-emerald-400 font-semibold'
                            }
                          >
                            {r.priceVsAvg >= 0 ? 'Di Atas Avg (Momentum)' : 'Di Bawah Avg (Diskon)'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100/80 dark:bg-[#0A1120] text-slate-500 dark:text-slate-400 font-mono-num text-[11px] border-y border-slate-200 dark:border-[#1E2D45]">
                    <tr>
                      <th className="px-3 py-2.5">Ticker US</th>
                      <th className="px-3 py-2.5 text-right">Harga Live (USD)</th>
                      <th className="px-3 py-2.5 text-right">Average 1M (USD)</th>
                      <th className="px-3 py-2.5 text-right">Jarak vs Avg 1M</th>
                      <th className="px-3 py-2.5 text-right">PER Live vs Avg 5Y</th>
                      <th className="px-3 py-2.5 text-right">Posisi Harga</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1E2D45]/70 font-mono-num">
                    {usRows.map((r) => (
                      <tr key={r.ticker} className="hover:bg-slate-50 dark:hover:bg-[#131F36]">
                        <td className="px-3 py-2.5">
                          <div className="font-bold text-slate-900 dark:text-white">{r.ticker}</div>
                          <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">{r.name}</div>
                        </td>
                        <td className="px-3 py-2.5 text-right font-bold text-slate-900 dark:text-white">
                          ${r.priceUsd.toFixed(2)}
                        </td>
                        <td className="px-3 py-2.5 text-right text-teal-700 dark:text-teal-300">
                          ${r.avg1MUsd.toFixed(2)}
                        </td>
                        <td
                          className={`px-3 py-2.5 text-right font-bold ${
                            r.priceVsAvg >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {r.priceVsAvg >= 0 ? '+' : ''}
                          {r.priceVsAvg.toFixed(2)}%
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-600 dark:text-slate-300">
                          {r.perStr} <span className="text-slate-400 dark:text-slate-500">/ Avg {r.avg5yPer}x</span>
                        </td>
                        <td className="px-3 py-2.5 text-right font-sans text-[11px]">
                          <span
                            className={
                              r.priceVsAvg >= 0 ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-emerald-600 dark:text-emerald-400 font-semibold'
                            }
                          >
                            {r.priceVsAvg >= 0 ? 'Di Atas Avg 1M' : 'Di Bawah Avg 1M'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-VIEW 3: BANDARMOLOGY 1 BULAN TERAKHIR (DEDICATED VIEW)        */}
      {/* ================================================================= */}
      {subView === 'bandarmology' && (
        <div className="space-y-5">
          {/* Aggregate KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 font-mono-num">
            <div className="glass-panel rounded-xl p-4">
              <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-sans">Total Dana Masuk (1M)</div>
              <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                +{formatBillionIdr(bandarTotals.inflow)}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans mt-0.5">
                Akumulasi 17 Emiten BEI
              </div>
            </div>
            <div className="glass-panel rounded-xl p-4">
              <div className="text-[11px] text-rose-700 dark:text-rose-300 font-sans">Total Dana Keluar (1M)</div>
              <div className="text-lg font-extrabold text-rose-600 dark:text-rose-400 mt-1">
                -{formatBillionIdr(bandarTotals.outflow)}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans mt-0.5">
                Distribusi 17 Emiten BEI
              </div>
            </div>
            <div className="glass-panel rounded-xl p-4">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">Net Bandarmology (1M)</div>
              <div
                className={`text-lg font-extrabold mt-1 ${
                  bandarTotals.net >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {formatBillionIdr(bandarTotals.net, true)}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans mt-0.5">
                Selisih Masuk − Keluar
              </div>
            </div>
            <div className="glass-panel rounded-xl p-4">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">Rata-Rata Net / Emiten</div>
              <div
                className={`text-lg font-extrabold mt-1 ${
                  bandarTotals.avgNet >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {formatBillionIdr(bandarTotals.avgNet, true)}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans mt-0.5">Average 1M Flow</div>
            </div>
            <div className="glass-panel rounded-xl p-4">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">Akumulasi vs Distribusi</div>
              <div className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">
                <span className="text-emerald-600 dark:text-emerald-400">{bandarTotals.accCount}</span>{' '}
                <span className="text-slate-600">/</span>{' '}
                <span className="text-rose-600 dark:text-rose-400">{bandarTotals.distCount}</span>
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans mt-0.5">
                Emiten Net In vs Net Out
              </div>
            </div>
          </div>

          {/* Dedicated Broker Movement Breakdown (Domestik / Lokal / Asing — Masuk vs Keluar) */}
          <BrokerBandarPanel
            selectedTicker={selectedBandarTicker}
            onSelectTicker={setSelectedBandarTicker}
            livePriceMap={livePriceMap}
          />

          {/* Filter & Search Bar */}
          <div className="glass-panel rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {(
                [
                  'ALL',
                  'Big Accumulation',
                  'Accumulation',
                  'Neutral',
                  'Distribution',
                  'Big Distribution',
                ] as const
              ).map((st) => (
                <button
                  key={st}
                  onClick={() => setBandarStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer transition whitespace-nowrap ${
                    bandarStatusFilter === st
                      ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                      : 'bg-slate-100/80 dark:bg-[#0A1120] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-[#1E2D45]'
                  }`}
                >
                  {st === 'ALL' ? 'Semua Status (17)' : st}
                </button>
              ))}
            </div>

            <div className="relative sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Cari ticker atau kode broker (AK, BK)..."
                className="w-full bg-slate-100/80 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Dedicated Bandarmology 1M Full Table */}
          <div className="glass-panel rounded-xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Papan Bandarmology 1 Bulan Terakhir — Dana Masuk, Dana Keluar &amp; Broker Summary</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Mencakup 17 emiten BEI lintas sektor (Perbankan, Telko, Energi, Tambang, Konsumen, Kesehatan, Properti, Teknologi).
                </p>
              </div>
              <a
                href="https://stockbit.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono-num text-emerald-600 dark:text-emerald-400 hover:underline shrink-0"
              >
                Stockbit Broker Summary ↗
              </a>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100/80 dark:bg-[#0A1120] text-slate-500 dark:text-slate-400 font-mono-num text-[11px] border-y border-slate-200 dark:border-[#1E2D45]">
                  <tr>
                    <th className="px-3 py-2.5">Emiten</th>
                    <th className="px-3 py-2.5 text-right">Dana Masuk (1M)</th>
                    <th className="px-3 py-2.5 text-right">Dana Keluar (1M)</th>
                    <th className="px-3 py-2.5 text-right">Net Flow (1M)</th>
                    <th className="px-3 py-2.5">Rasio Masuk vs Keluar</th>
                    <th className="px-3 py-2.5 text-right">Avg Bandar vs Live</th>
                    <th className="px-3 py-2.5">Broker Masuk (↑) vs Keluar (↓) · Kode Domestik/Lokal/Asing</th>
                    <th className="px-3 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1E2D45]/70 font-mono-num">
                  {filteredBandarRows.map((r) => {
                    const b = r.bandar1M;
                    const tot = b.inflowB + b.outflowB;
                    const inPct = tot > 0 ? Math.round((b.inflowB / tot) * 100) : 50;
                    const isNetPos = b.netFlowB >= 0;
                    const isSelected = selectedBandarTicker === r.ticker;
                    const buyCodes = b.topBuyBrokers
                      .split(',')
                      .map((c) => c.trim())
                      .filter(Boolean);
                    const sellCodes = b.topSellBrokers
                      .split(',')
                      .map((c) => c.trim())
                      .filter(Boolean);

                    return (
                      <tr
                        key={r.ticker}
                        onClick={() => setSelectedBandarTicker(r.ticker)}
                        className={`cursor-pointer transition ${
                          isSelected ? 'bg-emerald-50/80 dark:bg-emerald-500/15' : 'hover:bg-slate-50 dark:hover:bg-[#131F36]'
                        }`}
                      >
                        <td className="px-3 py-2.5">
                          <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <span>{r.ticker}</span>
                            {isSelected && (
                              <span className="text-[9px] font-sans px-1.5 py-0.5 rounded bg-teal-50 dark:bg-teal-500/20 text-teal-700 dark:text-teal-300">
                                Detail Aktif
                              </span>
                            )}
                          </div>
                          <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">{r.sector}</div>
                        </td>
                        <td className="px-3 py-2.5 text-right font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                          +{formatBillionIdr(b.inflowB)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-bold text-rose-600 dark:text-rose-400 whitespace-nowrap">
                          -{formatBillionIdr(b.outflowB)}
                        </td>
                        <td
                          className={`px-3 py-2.5 text-right font-extrabold whitespace-nowrap ${
                            isNetPos ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {formatBillionIdr(b.netFlowB, true)}
                        </td>
                        <td className="px-3 py-2.5 min-w-[130px]">
                          <div className="h-2 rounded-full bg-slate-100 dark:bg-[#162138] overflow-hidden flex">
                            <div style={{ width: `${inPct}%` }} className="bg-emerald-500" />
                            <div style={{ width: `${100 - inPct}%` }} className="bg-rose-500" />
                          </div>
                          <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                            <span>{inPct}% In</span>
                            <span>{100 - inPct}% Out</span>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          <div className="text-teal-700 dark:text-teal-300 font-bold">
                            Rp{b.avgBandarPrice.toLocaleString('id-ID')}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">
                            Live Rp{Math.round(r.price).toLocaleString('id-ID')} (
                            {r.priceVsBandar >= 0 ? '+' : ''}
                            {r.priceVsBandar.toFixed(1)}%)
                          </div>
                        </td>
                        <td className="px-3 py-2.5 min-w-[230px] space-y-1">
                          <div className="flex items-center gap-1 flex-wrap text-[10px]">
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold inline-flex items-center gap-0.5 mr-0.5">
                              <TrendingUp className="w-3 h-3" /> MASUK:
                            </span>
                            {buyCodes.map((code) => {
                              const info = getBrokerInfo(code);
                              const tag =
                                info.category === 'DOMESTIK'
                                  ? 'Dom'
                                  : info.category === 'LOKAL'
                                    ? 'Lok'
                                    : 'Asg';
                              return (
                                <span
                                  key={`in-${code}`}
                                  title={`${info.code} — ${info.name} (${info.category})`}
                                  className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-semibold"
                                >
                                  {info.code}{' '}
                                  <span className="text-[9px] text-slate-600 dark:text-slate-300 opacity-85">
                                    ({tag})
                                  </span>
                                </span>
                              );
                            })}
                          </div>
                          <div className="flex items-center gap-1 flex-wrap text-[10px]">
                            <span className="text-rose-600 dark:text-rose-400 font-bold inline-flex items-center gap-0.5 mr-0.5">
                              <TrendingDown className="w-3 h-3" /> KELUAR:
                            </span>
                            {sellCodes.map((code) => {
                              const info = getBrokerInfo(code);
                              const tag =
                                info.category === 'DOMESTIK'
                                  ? 'Dom'
                                  : info.category === 'LOKAL'
                                    ? 'Lok'
                                    : 'Asg';
                              return (
                                <span
                                  key={`out-${code}`}
                                  title={`${info.code} — ${info.name} (${info.category})`}
                                  className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 font-semibold"
                                >
                                  {info.code}{' '}
                                  <span className="text-[9px] text-slate-600 dark:text-slate-300 opacity-85">
                                    ({tag})
                                  </span>
                                </span>
                              );
                            })}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          <div
                            className={`font-sans font-bold text-[11px] ${
                              b.status.includes('Accumulation')
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : b.status.includes('Distribution')
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {b.status}
                          </div>
                          <a
                            href={`https://stockbit.com/symbol/${r.ticker}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-[10px] text-emerald-600 dark:text-emerald-400 hover:underline font-sans"
                          >
                            Stockbit ↗
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
