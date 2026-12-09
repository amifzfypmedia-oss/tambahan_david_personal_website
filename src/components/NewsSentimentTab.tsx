import React, { useEffect, useState } from 'react';
import { Info, Radio, RefreshCw } from 'lucide-react';
import {
  DashboardData,
  GlobalAssetFilter,
  LiveNewsPlatform,
  NewsItem,
} from '../data/dashboardData';

interface NewsSentimentTabProps {
  data: DashboardData;
  globalAsset: GlobalAssetFilter;
  liveNews: NewsItem[];
  newsCounts: Record<string, number>;
  newsFetchedAt: string | null;
  isLoadingNews: boolean;
  onRefreshNews: () => void;
}

const PLATFORMS: { id: LiveNewsPlatform; label: string }[] = [
  { id: 'ALL', label: 'Semua Sumber' },
  { id: 'Kontan', label: 'Kontan.co.id' },
  { id: 'Bloomberg Asia', label: 'Bloomberg.com' },
  { id: 'MSCI', label: 'MSCI Indexes' },
  { id: 'CNBC Indonesia', label: 'CNBC Indonesia' },
  { id: 'Stockbit', label: 'Stockbit' },
  { id: 'Bibit & Obligasi', label: 'Bibit & Obligasi' },
  { id: 'TradingView', label: 'TradingView' },
  { id: 'CoinMarketCap', label: 'CoinMarketCap' },
];

const FEATURED_DESKS: {
  id: LiveNewsPlatform;
  title: string;
  subtitle: string;
  textAccent: string;
  borderAccent: string;
  url: string;
}[] = [
  {
    id: 'Kontan',
    title: 'Kontan.co.id',
    subtitle: 'Pasar Modal & Ekonomi RI',
    textAccent: 'text-emerald-600 dark:text-emerald-400',
    borderAccent: 'border-emerald-500/30',
    url: 'https://investasi.kontan.co.id/',
  },
  {
    id: 'Bloomberg Asia',
    title: 'Bloomberg.com',
    subtitle: 'Global & Asia Markets',
    textAccent: 'text-amber-600 dark:text-amber-400',
    borderAccent: 'border-amber-500/30',
    url: 'https://www.bloomberg.com/asia',
  },
  {
    id: 'MSCI',
    title: 'MSCI Indexes',
    subtitle: 'Rebalancing & Emerging Markets',
    textAccent: 'text-sky-600 dark:text-sky-400',
    borderAccent: 'border-sky-500/30',
    url: 'https://www.msci.com/indexes',
  },
  {
    id: 'CNBC Indonesia',
    title: 'CNBC Indonesia',
    subtitle: 'Breaking Market Indonesia',
    textAccent: 'text-purple-700 dark:text-purple-300',
    borderAccent: 'border-purple-500/30',
    url: 'https://www.cnbcindonesia.com/market',
  },
];

const NEWS_CATEGORIES = [
  'ALL',
  'Pasar Saham',
  'Bloomberg Asia',
  'MSCI & Indeks',
  'Saham Global / US',
  'Obligasi & SBN',
  'Crypto & CoinMarket',
  'Ekonomi Indonesia',
  'Perbankan',
  'Telekomunikasi',
  'Kebijakan Pemerintah',
  'Ekonomi Global',
  'BBCA',
  'BBRI',
  'TLKM',
];

function mapAssetToCategory(asset: GlobalAssetFilter): string {
  if (asset === 'ID') return 'Pasar Saham';
  if (asset === 'US') return 'Saham Global / US';
  if (asset === 'BOND') return 'Obligasi & SBN';
  if (asset === 'CRYPTO') return 'Crypto & CoinMarket';
  return 'ALL';
}

export const NewsSentimentTab: React.FC<NewsSentimentTabProps> = ({
  data,
  globalAsset,
  liveNews,
  newsCounts,
  newsFetchedAt,
  isLoadingNews,
  onRefreshNews,
}) => {
  const [platform, setPlatform] = useState<LiveNewsPlatform>('ALL');
  const [category, setCategory] = useState<string>(() => mapAssetToCategory(globalAsset));
  const [sentiment, setSentiment] = useState<string>('ALL');

  useEffect(() => {
    setCategory(mapAssetToCategory(globalAsset));
  }, [globalAsset]);

  // Prefer live news when available, supplemented by curated snapshot news when platform === 'ALL'
  const basePool =
    liveNews.length > 0
      ? platform === 'ALL'
        ? [...liveNews, ...data.allNews]
        : liveNews.filter((n) => n.platform === platform)
      : data.allNews;

  const total = basePool.length || 1;
  const posCount = basePool.filter((n) => n.sentiment === 'Positif').length;
  const negCount = basePool.filter((n) => n.sentiment === 'Negatif').length;
  const neuCount = basePool.filter((n) => n.sentiment === 'Netral').length;

  const posPct = Math.round((posCount / total) * 100);
  const negPct = Math.round((negCount / total) * 100);
  const neuPct = Math.max(0, 100 - posPct - negPct);

  const filteredNews = basePool.filter((n) => {
    const matchCat = category === 'ALL' || n.category === category || n.ticker === category;
    const matchSent = sentiment === 'ALL' || n.sentiment === sentiment;
    return matchCat && matchSent;
  });

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-[#1E2D45]/80">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
            <span>News &amp; Sentiment Intelligence Center</span>
            {liveNews.length > 0 && (
              <span className="text-[10px] font-mono-num px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                <Radio className="w-3 h-3 status-dot" />
                LIVE MULTI-SOURCE FEED
              </span>
            )}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Agregasi berita pasar saham &amp; ekonomi real-time dari <strong>Kontan.co.id</strong>, <strong>Bloomberg.com (Global &amp; Asia)</strong>, <strong>MSCI</strong>, CNBC Indonesia, Stockbit, Bibit &amp; Obligasi, TradingView, dan CoinMarketCap.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-[11px] text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0" />
            Bukan rekomendasi beli/jual
          </span>
          <button
            onClick={onRefreshNews}
            disabled={isLoadingNews}
            className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingNews ? 'animate-spin' : ''}`} />
            Refresh Berita
          </button>
        </div>
      </div>

      {/* B. SENTIMENT ANALYSIS SUMMARY & C. IMPORTANT EVENTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 glass-panel rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              B. Distribusi Sentimen Berita ({basePool.length} Artikel Terpantau)
            </h3>
            <div className="space-y-4">
              <div className="h-4 w-full rounded-full overflow-hidden flex bg-slate-100 dark:bg-[#162138]">
                <div
                  style={{ width: `${posPct}%` }}
                  className="bg-emerald-500"
                  title={`Positif ${posPct}%`}
                />
                <div
                  style={{ width: `${neuPct}%` }}
                  className="bg-amber-400"
                  title={`Netral ${neuPct}%`}
                />
                <div
                  style={{ width: `${negPct}%` }}
                  className="bg-rose-500"
                  title={`Negatif ${negPct}%`}
                />
              </div>
              <div className="grid grid-cols-3 gap-2 font-mono-num text-xs">
                <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25">
                  <div className="text-emerald-600 dark:text-emerald-400 font-bold">
                    Positif: {posCount} ({posPct}%)
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans mt-0.5">
                    Katalis penguatan, laba &amp; akumulasi
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/25">
                  <div className="text-amber-600 dark:text-amber-400 font-bold">
                    Netral: {neuCount} ({neuPct}%)
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans mt-0.5">
                    Update pasar, konsolidasi &amp; regulasi
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/25">
                  <div className="text-rose-600 dark:text-rose-400 font-bold">
                    Negatif: {negCount} ({negPct}%)
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans mt-0.5">
                    Koreksi, tekanan jual &amp; risiko makro
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-[#1E2D45] text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between flex-wrap gap-2">
            <span>
              <strong>Update Feed:</strong> {newsFetchedAt || data.lastUpdated}
            </span>
            <span className="font-mono-num text-emerald-600 dark:text-emerald-400">
              {liveNews.length} Live • {data.allNews.length} Riset
            </span>
          </div>
        </div>

        {/* C. Important Events Tracker */}
        <div className="lg:col-span-7 glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              C. Important Events Tracker (Terkonfirmasi vs Rumor)
            </h3>
            <span className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400">
              Verifikasi Keterbukaan Informasi
            </span>
          </div>
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {data.importantEvents.map((ev, i) => {
              const isConf = ev.status === 'TERKONFIRMASI';
              return (
                <div
                  key={i}
                  className="p-3 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#162138] text-slate-600 dark:text-slate-300">
                        {ev.type}
                      </span>
                      <span
                        className={`text-[10px] font-mono-num font-bold px-1.5 py-0.5 rounded ${
                          isConf
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        [{ev.status}]
                      </span>
                      <span className="text-[10px] font-mono-num text-slate-400 dark:text-slate-500">{ev.date}</span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">{ev.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{ev.detail}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4-SOURCE LIVE DESK: KONTAN.CO.ID | BLOOMBERG.COM | MSCI | CNBC INDONESIA */}
      {liveNews.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {FEATURED_DESKS.map((desk) => {
            const deskItems = liveNews.filter((n) => n.platform === desk.id).slice(0, 3);
            return (
              <div
                key={desk.id}
                className={`glass-panel rounded-xl p-4 border ${desk.borderAccent} flex flex-col justify-between space-y-3`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-[#1E2D45]">
                    <div>
                      <div className={`text-xs font-extrabold ${desk.textAccent}`}>
                        {desk.title}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">{desk.subtitle}</div>
                    </div>
                    <a
                      href={desk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    >
                      Portal ↗
                    </a>
                  </div>

                  {deskItems.length === 0 ? (
                    <div className="text-[11px] text-slate-400 dark:text-slate-500 py-3">Memuat berita live...</div>
                  ) : (
                    <div className="space-y-2.5">
                      {deskItems.map((item) => (
                        <a
                          key={item.id}
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block group"
                        >
                          <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 leading-snug line-clamp-2 transition">
                            {item.title}
                          </div>
                          <div className="text-[10px] font-mono-num text-slate-400 dark:text-slate-500 mt-0.5 flex items-center justify-between">
                            <span>{item.date}</span>
                            <span
                              className={
                                item.sentiment === 'Positif'
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : item.sentiment === 'Negatif'
                                    ? 'text-rose-600 dark:text-rose-400'
                                    : 'text-amber-600 dark:text-amber-400'
                              }
                            >
                              {item.sentiment}
                            </span>
                          </div>
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => {
                    setPlatform(desk.id);
                    setCategory('ALL');
                  }}
                  className="w-full py-1.5 rounded-lg bg-slate-100/80 dark:bg-[#0A1120] hover:bg-slate-100 dark:hover:bg-[#16233D] border border-slate-200 dark:border-[#1E2D45] text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 transition cursor-pointer"
                >
                  Filter Semua {desk.title} ({newsCounts[desk.id] ?? deskItems.length}) →
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* A. UNIFIED MULTI-PLATFORM LIVE NEWS FEED */}
      <div className="glass-panel rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              A. Unified Market News Feed — Kontan.co.id, Bloomberg.com, MSCI, CNBC, Stockbit, Bibit &amp; CoinMarket
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Filter berita pasar saham &amp; ekonomi domestik hingga internasional:{' '}
              <a
                href="https://investasi.kontan.co.id/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
              >
                Kontan.co.id ↗
              </a>{' '}
              ·{' '}
              <a
                href="https://www.bloomberg.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-600 dark:text-amber-400 hover:underline font-medium"
              >
                Bloomberg.com ↗
              </a>{' '}
              ·{' '}
              <a
                href="https://www.msci.com/indexes"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
              >
                MSCI Indexes ↗
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-slate-100/80 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              {NEWS_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c === 'ALL' ? 'Semua Kategori' : c}
                </option>
              ))}
            </select>

            <select
              value={sentiment}
              onChange={(e) => setSentiment(e.target.value)}
              className="bg-slate-100/80 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="ALL">Semua Sentimen</option>
              <option value="Positif">Positif</option>
              <option value="Negatif">Negatif</option>
              <option value="Netral">Netral</option>
            </select>
          </div>
        </div>

        {/* Platform Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-slate-200/80 dark:border-[#1E2D45]/80">
          {PLATFORMS.map((p) => {
            const count = p.id === 'ALL' ? liveNews.length : (newsCounts[p.id] ?? 0);
            return (
              <button
                key={p.id}
                onClick={() => {
                  setPlatform(p.id);
                  if (p.id !== 'ALL') setCategory('ALL');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                  platform === p.id
                    ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                    : 'bg-slate-100/80 dark:bg-[#0A1120] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-[#1E2D45]'
                }`}
              >
                <span>{p.label}</span>
                {count > 0 && (
                  <span
                    className={`text-[10px] font-mono-num px-1.5 py-0.5 rounded-full ${
                      platform === p.id
                        ? 'bg-white/25 dark:bg-slate-950/20 text-white dark:text-slate-950'
                        : 'bg-slate-200/80 dark:bg-[#162138] text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredNews.length === 0 ? (
            <div className="col-span-full text-center py-8 text-xs text-slate-500 dark:text-slate-400">
              Tidak ada berita yang sesuai dengan kombinasi filter sumber, kategori &amp; sentimen.
            </div>
          ) : (
            filteredNews.map((n) => {
              const sBadge =
                n.sentiment === 'Positif'
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                  : n.sentiment === 'Negatif'
                    ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
                    : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30';

              return (
                <div
                  key={n.id}
                  className="p-4 rounded-xl bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] hover:border-slate-300 dark:hover:border-[#2C4166] flex flex-col justify-between space-y-3 transition"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-[#162138] text-emerald-600 dark:text-emerald-400">
                          {n.platform || n.category}
                        </span>
                        {n.isLive && (
                          <span className="text-[9px] font-mono-num px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                            LIVE
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${sBadge}`}
                      >
                        {n.sentiment}
                      </span>
                    </div>
                    <a
                      href={n.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-xs font-bold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 leading-snug mb-1.5 transition"
                    >
                      {n.title}
                    </a>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed mb-2 line-clamp-3">
                      {n.summary}
                    </p>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50/90 dark:bg-[#0A1120] p-2 rounded border border-slate-200/80 dark:border-[#1E2D45]/80">
                      <strong className="text-slate-600 dark:text-slate-300">Potensi Dampak:</strong> {n.impact}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-[#1E2D45] flex items-center justify-between text-[10px] font-mono-num text-slate-500 dark:text-slate-400 gap-2">
                    <span className="truncate">{n.date}</span>
                    <a
                      href={n.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-600 dark:text-emerald-400 hover:underline shrink-0"
                    >
                      {n.source} ↗
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
