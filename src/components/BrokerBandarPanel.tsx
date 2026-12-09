import React, { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Building2, ExternalLink } from 'lucide-react';
import {
  BrokerCategory,
  formatBillionIdr,
  getStockBrokerCategorySummary,
  getStockBrokerMovements,
  IDX_BROKER_DIRECTORY,
  IDX_FUNDAMENTALS_MAP,
} from '../data/multiAssetData';

interface BrokerBandarPanelProps {
  selectedTicker: string;
  onSelectTicker: (ticker: string) => void;
  livePriceMap?: Record<string, number>;
}

const CATEGORY_BADGE_STYLE: Record<BrokerCategory, string> = {
  DOMESTIK: 'bg-emerald-50/80 dark:bg-emerald-500/15 text-teal-700 dark:text-teal-300 border border-emerald-500/35',
  LOKAL: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35',
  ASING: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/35',
};

const CATEGORY_SHORT_LABEL: Record<BrokerCategory, string> = {
  DOMESTIK: 'DOMESTIK',
  LOKAL: 'LOKAL',
  ASING: 'ASING',
};

const IDX_TICKERS = Object.keys(IDX_FUNDAMENTALS_MAP);

export const BrokerBandarPanel: React.FC<BrokerBandarPanelProps> = ({
  selectedTicker,
  onSelectTicker,
  livePriceMap,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | BrokerCategory>('ALL');

  const ticker = IDX_FUNDAMENTALS_MAP[selectedTicker] ? selectedTicker : 'BBCA';
  const fund = IDX_FUNDAMENTALS_MAP[ticker];
  const livePrice = livePriceMap?.[ticker] ?? fund.bandar1M.avgBandarPrice;

  const { buyers, sellers } = useMemo(() => getStockBrokerMovements(ticker), [ticker]);
  const categorySummaries = useMemo(() => getStockBrokerCategorySummary(ticker), [ticker]);

  const visibleBuyers = useMemo(
    () =>
      categoryFilter === 'ALL'
        ? buyers
        : buyers.filter((b) => b.category === categoryFilter),
    [buyers, categoryFilter],
  );

  const visibleSellers = useMemo(
    () =>
      categoryFilter === 'ALL'
        ? sellers
        : sellers.filter((s) => s.category === categoryFilter),
    [sellers, categoryFilter],
  );

  const maxBrokerVal = Math.max(
    ...buyers.map((b) => b.valueB),
    ...sellers.map((s) => s.valueB),
    1,
  );

  const totalVisibleIn = visibleBuyers.reduce((s, b) => s + b.valueB, 0);
  const totalVisibleOut = visibleSellers.reduce((s, b) => s + b.valueB, 0);

  return (
    <div className="glass-panel rounded-xl p-5 space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 border-b border-slate-200 dark:border-[#1E2D45] pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
            <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>
              Pergerakan Broker Summary 1M — Kode Domestik, Lokal &amp; Asing ({ticker})
            </span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Memisahkan secara jelas broker <strong className="text-emerald-600 dark:text-emerald-400">MASUK (Buy / Akumulasi)</strong> di sisi kiri dan broker <strong className="text-rose-600 dark:text-rose-400">KELUAR (Sell / Distribusi)</strong> di sisi kanan berdasarkan klasifikasi kode Domestik (Institusi/BUMN), Lokal (Ritel), dan Asing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={ticker}
            onChange={(e) => onSelectTicker(e.target.value)}
            className="bg-slate-100/80 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] rounded-lg px-3 py-1.5 text-xs font-mono-num font-bold text-emerald-600 dark:text-emerald-400 focus:outline-none focus:border-emerald-500"
          >
            {IDX_TICKERS.map((t) => {
              const f = IDX_FUNDAMENTALS_MAP[t];
              return (
                <option key={t} value={t}>
                  {t} — Net {formatBillionIdr(f.bandar1M.netFlowB, true)} ({f.bandar1M.status})
                </option>
              );
            })}
          </select>

          <div className="flex items-center bg-slate-100/80 dark:bg-[#0A1120] p-1 rounded-lg border border-slate-200 dark:border-[#1E2D45] text-[11px] font-mono-num">
            {(
              [
                { id: 'ALL', label: 'Semua' },
                { id: 'DOMESTIK', label: 'Domestik' },
                { id: 'LOKAL', label: 'Lokal' },
                { id: 'ASING', label: 'Asing' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                onClick={() => setCategoryFilter(opt.id)}
                className={`px-2.5 py-1 rounded cursor-pointer transition whitespace-nowrap ${
                  categoryFilter === opt.id
                    ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3-BUCKET BREAKDOWN: DOMESTIK vs LOKAL vs ASING */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono-num">
        {categorySummaries.map((cat) => {
          const isNetPos = cat.netB >= 0;
          const total = cat.inflowB + cat.outflowB;
          const inPct = total > 0 ? Math.round((cat.inflowB / total) * 100) : 50;
          const activeRing =
            categoryFilter === cat.category
              ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-500/[0.06]'
              : 'border-slate-200 dark:border-[#1E2D45] bg-slate-50/85 dark:bg-[#0A1120] hover:border-slate-300 dark:hover:border-[#2C4166]';

          return (
            <div
              key={cat.category}
              onClick={() =>
                setCategoryFilter((prev) => (prev === cat.category ? 'ALL' : cat.category))
              }
              className={`cursor-pointer rounded-xl p-3.5 border transition ${activeRing}`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div>
                  <span
                    className={`inline-block text-[10px] px-1.5 py-0.5 rounded font-bold ${
                      CATEGORY_BADGE_STYLE[cat.category]
                    }`}
                  >
                    {cat.category}
                  </span>
                  <div className="font-sans text-xs font-bold text-slate-900 dark:text-white mt-1">{cat.label}</div>
                  <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">Kode: {cat.desc}</div>
                </div>
                <div className="text-right">
                  <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">Net 1M</div>
                  <div
                    className={`text-sm font-extrabold ${
                      isNetPos ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {formatBillionIdr(cat.netB, true)}
                  </div>
                </div>
              </div>

              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-[#162138] overflow-hidden flex my-2">
                <div style={{ width: `${inPct}%` }} className="bg-emerald-500" />
                <div style={{ width: `${100 - inPct}%` }} className="bg-rose-500" />
              </div>

              <div className="flex items-center justify-between text-[11px]">
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  ↑ Masuk: +{formatBillionIdr(cat.inflowB)}
                </span>
                <span className="text-rose-600 dark:text-rose-400 font-semibold">
                  ↓ Keluar: -{formatBillionIdr(cat.outflowB)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* CLEAR SPLIT BOARD: MASUK (KIRI, HIJAU) vs KELUAR (KANAN, MERAH) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* LEFT PANEL: BROKER MASUK (BUY / AKUMULASI) */}
        <div className="rounded-xl bg-emerald-500/[0.04] border border-emerald-500/30 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-emerald-500/20">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <ArrowUpRight className="w-4 h-4" />
              </span>
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  BROKER MASUK — AKUMULASI (BUY)
                </h4>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  Emiten {ticker} · Harga Live Rp{Math.round(livePrice).toLocaleString('id-ID')}
                </div>
              </div>
            </div>
            <div className="text-right font-mono-num">
              <div className="text-[10px] text-emerald-700 dark:text-emerald-300 font-sans">Total Masuk</div>
              <div className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                +{formatBillionIdr(totalVisibleIn)}
              </div>
            </div>
          </div>

          {visibleBuyers.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
              Tidak ada broker kategori <strong>{categoryFilter}</strong> di daftar Top 5 Masuk untuk {ticker}.
            </div>
          ) : (
            <div className="space-y-2.5">
              {visibleBuyers.map((b, idx) => {
                const barW = Math.max((b.valueB / maxBrokerVal) * 100, 12);
                return (
                  <div
                    key={`${b.code}-in-${idx}`}
                    className="p-2.5 rounded-lg bg-slate-50/95 dark:bg-[#0A1120] border border-emerald-500/15 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-8 h-7 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40 font-mono-num font-extrabold text-xs flex items-center justify-center shrink-0">
                          {b.code}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-bold text-slate-900 dark:text-white truncate">{b.name}</span>
                            <span
                              className={`text-[9px] font-mono-num font-bold px-1.5 py-0.5 rounded ${
                                CATEGORY_BADGE_STYLE[b.category]
                              }`}
                            >
                              {CATEGORY_SHORT_LABEL[b.category]}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono-num">
                            Avg Beli: Rp{b.avgPrice.toLocaleString('id-ID')} · Porsi {b.sharePct}%
                          </div>
                        </div>
                      </div>

                      <div className="text-right font-mono-num shrink-0">
                        <div className="text-[9px] font-bold text-emerald-700 dark:text-emerald-300 uppercase">MASUK ↑</div>
                        <div className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                          +{formatBillionIdr(b.valueB)}
                        </div>
                      </div>
                    </div>

                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-[#162138] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full"
                        style={{ width: `${barW}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT PANEL: BROKER KELUAR (SELL / DISTRIBUSI) */}
        <div className="rounded-xl bg-rose-500/[0.04] border border-rose-500/30 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-rose-500/20">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-600 dark:text-rose-400">
                <ArrowDownRight className="w-4 h-4" />
              </span>
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  BROKER KELUAR — DISTRIBUSI (SELL)
                </h4>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  Emiten {ticker} · Avg Bandar Rp{fund.bandar1M.avgBandarPrice.toLocaleString('id-ID')}
                </div>
              </div>
            </div>
            <div className="text-right font-mono-num">
              <div className="text-[10px] text-rose-700 dark:text-rose-300 font-sans">Total Keluar</div>
              <div className="text-sm font-extrabold text-rose-600 dark:text-rose-400">
                -{formatBillionIdr(totalVisibleOut)}
              </div>
            </div>
          </div>

          {visibleSellers.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
              Tidak ada broker kategori <strong>{categoryFilter}</strong> di daftar Top 5 Keluar untuk {ticker}.
            </div>
          ) : (
            <div className="space-y-2.5">
              {visibleSellers.map((s, idx) => {
                const barW = Math.max((s.valueB / maxBrokerVal) * 100, 12);
                return (
                  <div
                    key={`${s.code}-out-${idx}`}
                    className="p-2.5 rounded-lg bg-slate-50/95 dark:bg-[#0A1120] border border-rose-500/15 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-8 h-7 rounded bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/40 font-mono-num font-extrabold text-xs flex items-center justify-center shrink-0">
                          {s.code}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-bold text-slate-900 dark:text-white truncate">{s.name}</span>
                            <span
                              className={`text-[9px] font-mono-num font-bold px-1.5 py-0.5 rounded ${
                                CATEGORY_BADGE_STYLE[s.category]
                              }`}
                            >
                              {CATEGORY_SHORT_LABEL[s.category]}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono-num">
                            Avg Jual: Rp{s.avgPrice.toLocaleString('id-ID')} · Porsi {s.sharePct}%
                          </div>
                        </div>
                      </div>

                      <div className="text-right font-mono-num shrink-0">
                        <div className="text-[9px] font-bold text-rose-700 dark:text-rose-300 uppercase">KELUAR ↓</div>
                        <div className="text-xs font-extrabold text-rose-600 dark:text-rose-400">
                          -{formatBillionIdr(s.valueB)}
                        </div>
                      </div>
                    </div>

                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-[#162138] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-rose-600 to-rose-400 rounded-full"
                        style={{ width: `${barW}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick Broker Code Legend (Domestik / Lokal / Asing) */}
      <div className="pt-3 border-t border-slate-200 dark:border-[#1E2D45] flex flex-col md:flex-row md:items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-semibold text-slate-600 dark:text-slate-300">Kamus Kode Broker:</span>
          <span>
            <strong className="text-teal-700 dark:text-teal-300">Domestik (Institusi/BUMN):</strong>{' '}
            {Object.values(IDX_BROKER_DIRECTORY)
              .filter((b) => b.category === 'DOMESTIK')
              .map((b) => `${b.code} (${b.name.split(' ')[0]})`)
              .join(', ')}
          </span>
          <span>·</span>
          <span>
            <strong className="text-amber-700 dark:text-amber-300">Lokal (Ritel):</strong>{' '}
            {Object.values(IDX_BROKER_DIRECTORY)
              .filter((b) => b.category === 'LOKAL')
              .map((b) => `${b.code} (${b.name.split(' ')[0]})`)
              .join(', ')}
          </span>
          <span>·</span>
          <span>
            <strong className="text-purple-700 dark:text-purple-300">Asing (Foreign):</strong>{' '}
            {Object.values(IDX_BROKER_DIRECTORY)
              .filter((b) => b.category === 'ASING')
              .map((b) => `${b.code} (${b.name.split(' ')[0]})`)
              .join(', ')}
          </span>
        </div>
        <a
          href={`https://stockbit.com/symbol/${ticker}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-emerald-600 dark:text-emerald-400 hover:underline font-mono-num shrink-0 inline-flex items-center gap-1"
        >
          Broker Summary {ticker} di Stockbit <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};
