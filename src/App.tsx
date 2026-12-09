import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AreaChart,
  Building2,
  CheckCircle2,
  Database,
  Filter,
  Gauge,
  Landmark,
  Layers,
  Microscope,
  Moon,
  Newspaper,
  Radio,
  RefreshCw,
  Scale,
  Search,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import {
  buildGeminiPrompt,
  CryptoCoinData,
  DashboardData,
  DEFAULT_DASHBOARD_DATA,
  DEFAULT_RESEARCH_HISTORY,
  generateResearchBrief,
  GlobalAssetFilter,
  LiveMoverItem,
  LiveQuoteData,
  NewsItem,
  ResearchBrief,
  ResearchHistoryItem,
  TabId,
  TickerCode,
} from './data/dashboardData';
import { OverviewTab } from './components/OverviewTab';
import { AssetHubTab, MarketMonitorTab } from './components/MarketMonitorTab';
import { ValuationBandarTab } from './components/ValuationBandarTab';
import { EconomicMonitorTab } from './components/EconomicMonitorTab';
import { StockWatchlistTab } from './components/StockWatchlistTab';
import { CompanyResearchTab } from './components/CompanyResearchTab';
import { NewsSentimentTab } from './components/NewsSentimentTab';
import { ResearchCenterTab } from './components/ResearchCenterTab';
import { RiskOpportunityTab } from './components/RiskOpportunityTab';
import { GeminiWorkflowModal, UpdateDataModal } from './components/Modals';
import {
  BIBIT_BOND_INSTRUMENTS,
  computeLivePbv,
  computeLivePer,
  IDX_FUNDAMENTALS_MAP,
  LiveGlobalIndexItem,
  LiveUsStockItem,
} from './data/multiAssetData';

const STORAGE_DATA_KEY = 'ismi_dashboard_data_v3';
const STORAGE_HISTORY_KEY = 'ismi_research_history_v1';

const LISTED_SHARES: Record<TickerCode, number> = {
  BBCA: 123_275_050_000,
  BBRI: 151_559_001_604,
  TLKM: 99_062_216_600,
};

const STORAGE_THEME_KEY = 'ismi_theme_v1';

const NAV_TABS: { id: TabId; label: string; shortLabel: string; kicker: string; title: string; subtitle: string; stepIdx: number; icon: React.ReactNode }[] = [
  {
    id: 'overview',
    label: '1. Overview',
    shortLabel: 'Overview',
    kicker: 'MARKET INTELLIGENCE',
    title: 'Ringkasan Pasar Indonesia & Global',
    subtitle: 'Pantau pergerakan real-time Saham Indonesia (Stockbit), Saham US, Obligasi (Bibit), Crypto (CoinMarketCap), Indeks MSCI, serta berita Kontan.co.id & Bloomberg.com.',
    stepIdx: 1,
    icon: <Gauge className="w-3.5 h-3.5" />,
  },
  {
    id: 'market',
    label: '2. Market Monitor',
    shortLabel: 'Market',
    kicker: 'MARKET MONITOR · LIVE',
    title: 'Terminal Multi-Asset Real-Time',
    subtitle: 'Grafik interaktif 1D–1Y, pergerakan emiten BEI lintas sektor, saham Wall Street, Obligasi SBN Bibit, Crypto 24/7, dan konstituen MSCI.',
    stepIdx: 2,
    icon: <AreaChart className="w-3.5 h-3.5" />,
  },
  {
    id: 'valuation',
    label: '3. Valuasi & Bandar',
    shortLabel: 'Valuasi & Bandar',
    kicker: 'VALUASI & BANDARMOLOGY',
    title: 'Analisa PER/PBV, Average & Broker Summary',
    subtitle: 'Bedah valuasi fundamental, rasio DER & Utang/Aset, kalkulator average, dan arus dana masuk-keluar broker Domestik, Lokal, serta Asing.',
    stepIdx: 3,
    icon: <Activity className="w-3.5 h-3.5" />,
  },
  {
    id: 'watchlist',
    label: '4. Multi-Asset Watchlist',
    shortLabel: 'Watchlist',
    kicker: 'MULTI-ASSET WATCHLIST',
    title: 'Pantauan Lintas Sektor & Aset',
    subtitle: 'Bandingkan kinerja Saham Indonesia non-bank maupun perbankan, Saham US unggulan, Obligasi Negara, dan aset Crypto dalam satu layar.',
    stepIdx: 4,
    icon: <Layers className="w-3.5 h-3.5" />,
  },
  {
    id: 'company',
    label: '5. Company Research',
    shortLabel: 'Emiten',
    kicker: 'COMPANY RESEARCH',
    title: 'Riset Fundamental 27 Emiten ID & US',
    subtitle: 'Laporan ringkas fundamental, tren laba bersih, aksi korporasi, bandarmology 1 bulan, serta katalis dan risiko utama setiap emiten.',
    stepIdx: 5,
    icon: <Building2 className="w-3.5 h-3.5" />,
  },
  {
    id: 'economic',
    label: '6. Economic Monitor',
    shortLabel: 'Ekonomi',
    kicker: 'ECONOMIC MONITOR',
    title: 'Makroekonomi & Kebijakan Moneter',
    subtitle: 'Indikator resmi BI-Rate 6,00%, inflasi, kurs USD/IDR, kalender ekonomi mendatang, dan berita ekonomi live dari Kontan, Bloomberg, MSCI, & CNBC.',
    stepIdx: 6,
    icon: <Landmark className="w-3.5 h-3.5" />,
  },
  {
    id: 'news',
    label: '7. News & Sentiment',
    shortLabel: 'Berita',
    kicker: 'NEWS & SENTIMENT',
    title: 'Pusat Berita Pasar & Sentimen Global',
    subtitle: 'Agregasi berita real-time dari Kontan.co.id, Bloomberg.com, MSCI Indexes, CNBC Indonesia, Stockbit, Bibit, TradingView, dan CoinMarketCap.',
    stepIdx: 7,
    icon: <Newspaper className="w-3.5 h-3.5" />,
  },
  {
    id: 'research',
    label: '8. Research Center',
    shortLabel: 'Riset',
    kicker: 'RESEARCH CENTER',
    title: 'Penelusuran Topik & Brief Terstruktur',
    subtitle: 'Susun riset 8 bagian berbasis data terverifikasi, simpan riwayat penelusuran, dan siapkan prompt terstruktur untuk pendalaman riset.',
    stepIdx: 8,
    icon: <Microscope className="w-3.5 h-3.5" />,
  },
  {
    id: 'risk',
    label: '9. Risk & Opportunity',
    shortLabel: 'Risiko',
    kicker: 'RISK & OPPORTUNITY',
    title: 'Pemetaan Skenario Bullish vs Bearish',
    subtitle: 'Identifikasi katalis peluang, daftar risiko pasar & emiten, serta matriks perbandingan dua sisi secara objektif untuk keputusan terukur.',
    stepIdx: 9,
    icon: <Scale className="w-3.5 h-3.5" />,
  },
];

const ASSET_FILTERS: { id: GlobalAssetFilter; label: string }[] = [
  { id: 'ALL', label: 'ALL' },
  { id: 'ID', label: 'Saham ID' },
  { id: 'US', label: 'Saham US' },
  { id: 'BOND', label: 'Obligasi' },
  { id: 'CRYPTO', label: 'Crypto' },
];

function loadStoredData(): DashboardData {
  try {
    const raw = localStorage.getItem(STORAGE_DATA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DashboardData;
      if (parsed && Array.isArray(parsed.kpis) && parsed.stocks && parsed.ihsgSeries?.['1D']) {
        return parsed;
      }
    }
  } catch {
    // Fallback to default
  }
  return JSON.parse(JSON.stringify(DEFAULT_DASHBOARD_DATA)) as DashboardData;
}

function loadStoredHistory(): ResearchHistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ResearchHistoryItem[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to default
  }
  return DEFAULT_RESEARCH_HISTORY;
}

function copyTextToClipboard(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).catch(() => {
      fallbackCopy(text);
    });
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text: string) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
  } catch {
    // ignore
  }
  document.body.removeChild(ta);
}

function formatVolumeShort(vol: number): string {
  if (!vol || vol <= 0) return '-';
  if (vol >= 1e9) return `${(vol / 1e9).toFixed(2).replace('.', ',')} Miliar Saham`;
  if (vol >= 1e6) return `${(vol / 1e6).toFixed(1).replace('.', ',')} Juta Saham`;
  return `${vol.toLocaleString('id-ID')} Saham`;
}

function formatIdrValueShort(val: number): string {
  if (!val || val <= 0) return '-';
  if (val >= 1e12) return `Rp${(val / 1e12).toFixed(1).replace('.', ',')} Triliun`;
  if (val >= 1e9) return `Rp${(val / 1e9).toFixed(1).replace('.', ',')} Miliar`;
  return `Rp${Math.round(val).toLocaleString('id-ID')}`;
}

function formatPctId(pct: number): string {
  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct.toFixed(2).replace('.', ',')}%`;
}

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore
    }
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const [dashboardData, setDashboardData] = useState<DashboardData>(loadStoredData);
  const [researchHistory, setResearchHistory] =
    useState<ResearchHistoryItem[]>(loadStoredHistory);

  // Live Market & News State
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [liveIhsg1D, setLiveIhsg1D] = useState<LiveQuoteData | null>(null);
  const [liveMovers, setLiveMovers] = useState<LiveMoverItem[]>([]);
  const [liveUsStocks, setLiveUsStocks] = useState<LiveUsStockItem[]>([]);
  const [liveGlobalIndices, setLiveGlobalIndices] = useState<LiveGlobalIndexItem[]>([]);
  const [usdIdrRate, setUsdIdrRate] = useState<number>(15915);
  const [cryptoCoins, setCryptoCoins] = useState<CryptoCoinData[]>([]);
  const [liveNews, setLiveNews] = useState<NewsItem[]>([]);
  const [newsCounts, setNewsCounts] = useState<Record<string, number>>({});
  const [newsFetchedAt, setNewsFetchedAt] = useState<string | null>(null);
  const [isRefreshingLive, setIsRefreshingLive] = useState(false);
  const [isLoadingNews, setIsLoadingNews] = useState(false);

  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [marketAssetTab, setMarketAssetTab] = useState<AssetHubTab>('id_stocks');
  const [globalAsset, setGlobalAsset] = useState<GlobalAssetFilter>('ALL');
  const [activeCompany, setActiveCompany] = useState<string>('BBCA');
  const [globalSearch, setGlobalSearch] = useState('');

  // Research Center State
  const [researchQuery, setResearchQuery] = useState('');
  const [researchTickerContext, setResearchTickerContext] = useState('IHSG / Pasar Umum');
  const [researchPeriodContext, setResearchPeriodContext] = useState('30 Hari Terakhir');
  const [researchCategory, setResearchCategory] = useState('Market Overview');
  const [currentBrief, setCurrentBrief] = useState<ResearchBrief>(() =>
    generateResearchBrief('Bagaimana prospek industri perbankan Indonesia?'),
  );
  const [customResearchDisplay, setCustomResearchDisplay] = useState<{
    topic: string;
    date: string;
    notes: string;
  } | null>(null);

  // Modals & Toast
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isGeminiModalOpen, setIsGeminiModalOpen] = useState(false);
  const [geminiPromptText, setGeminiPromptText] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Fetch Live Market Snapshot (IHSG, BBCA, BBRI, TLKM, 17 Movers, 11 Sectors, USD/IDR, Crypto)
  const fetchLiveMarketSnapshot = useCallback(
    async (manual = false) => {
      setIsRefreshingLive(true);
      try {
        const res = await fetch('/api/market/live-snapshot');
        if (!res.ok) throw new Error('Live market fetch failed');
        const json = (await res.json()) as {
          status: string;
          fetchedAt: string;
          quotes: Record<string, LiveQuoteData>;
          movers?: LiveMoverItem[];
          usStocks?: LiveUsStockItem[];
          globalIndices?: LiveGlobalIndexItem[];
          sectorPerf?: Record<string, { c1d: number; c1w: number; c1m: number }>;
          crypto: CryptoCoinData[];
        };

        if (json.crypto && json.crypto.length > 0) {
          setCryptoCoins(json.crypto);
        }
        if (json.movers && json.movers.length > 0) {
          setLiveMovers(json.movers);
        }
        if (json.usStocks && json.usStocks.length > 0) {
          setLiveUsStocks(json.usStocks);
        }
        if (json.globalIndices && json.globalIndices.length > 0) {
          setLiveGlobalIndices(json.globalIndices);
        }

        const ihsg = json.quotes?.['^JKSE'];
        const usdIdr = json.quotes?.['IDR=X'];
        const bbcaQ = json.quotes?.['BBCA.JK'];
        const bbriQ = json.quotes?.['BBRI.JK'];
        const tlkmQ = json.quotes?.['TLKM.JK'];

        if (usdIdr && usdIdr.price > 0) {
          setUsdIdrRate(usdIdr.price);
        }

        if (ihsg) {
          setLiveIhsg1D(ihsg);
          setIsLiveConnected(true);
        }

        setDashboardData((prev) => {
          const next: DashboardData = JSON.parse(JSON.stringify(prev));
          if (json.fetchedAt) next.lastUpdated = json.fetchedAt;

          if (ihsg) {
            const sign = ihsg.change >= 0 ? '+' : '';
            next.kpis[0].value = ihsg.price.toLocaleString('id-ID', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            });
            next.kpis[0].change = `${sign}${ihsg.changePercent.toFixed(2)}% (1D)`;
            next.kpis[0].direction =
              ihsg.change > 0 ? 'up' : ihsg.change < 0 ? 'down' : 'neutral';
            next.kpis[0].date = ihsg.marketTime;
            next.kpis[0].badge = 'LIVE REAL-TIME';

            next.kpis[1].value = `${sign}${ihsg.changePercent.toFixed(2)}%`;
            next.kpis[1].change = `${sign}${ihsg.change.toLocaleString('id-ID', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })} poin`;
            next.kpis[1].direction =
              ihsg.change > 0 ? 'up' : ihsg.change < 0 ? 'down' : 'neutral';
            next.kpis[1].date = ihsg.marketTime;
            next.kpis[1].badge = 'LIVE REAL-TIME';

            // Update IHSG 1-Month KPI live too
            if (typeof ihsg.change1MPct === 'number') {
              next.kpis[2].value = formatPctId(ihsg.change1MPct);
              next.kpis[2].direction =
                ihsg.change1MPct > 0 ? 'up' : ihsg.change1MPct < 0 ? 'down' : 'neutral';
              if (ihsg.periodLow && ihsg.periodHigh) {
                next.kpis[2].change = `Rentang ${Math.round(ihsg.periodLow).toLocaleString(
                  'id-ID',
                )}–${Math.round(ihsg.periodHigh).toLocaleString('id-ID')}`;
              }
              next.kpis[2].date = ihsg.marketTime;
              next.kpis[2].badge = 'LIVE REAL-TIME';
            }
          }

          if (usdIdr) {
            const sign = usdIdr.change >= 0 ? '+' : '';
            next.kpis[3].value = `Rp${Math.round(usdIdr.price).toLocaleString('id-ID')}`;
            next.kpis[3].change = `${sign}${usdIdr.changePercent.toFixed(2)}% (1D)`;
            next.kpis[3].direction =
              usdIdr.change > 0 ? 'down' : usdIdr.change < 0 ? 'up' : 'neutral';
            next.kpis[3].date = usdIdr.marketTime;
            next.kpis[3].badge = 'LIVE REAL-TIME';

            const usdMacro = next.macroIndicators.find((m) => m.name.includes('USD/IDR'));
            if (usdMacro) {
              usdMacro.latest = `Rp${Math.round(usdIdr.price).toLocaleString('id-ID')}`;
              usdMacro.date = usdIdr.marketTime;
              usdMacro.status = 'LIVE REAL-TIME';
            }
          }

          // Update Watchlist stocks (1D, 1W, 1M, Volume, Value, Live Market Cap)
          const updateStockQuote = (code: TickerCode, q?: LiveQuoteData) => {
            if (!q) return;
            const st = next.stocks[code];
            st.priceNum = q.price;
            st.price = `Rp${Math.round(q.price).toLocaleString('id-ID')}`;
            st.dailyChange = formatPctId(q.changePercent);
            st.dailyDir = q.changePercent >= 0 ? 'up' : 'down';

            if (typeof q.change1WPct === 'number') {
              st.weeklyChange = formatPctId(q.change1WPct);
              st.weeklyDir = q.change1WPct >= 0 ? 'up' : 'down';
            }
            if (typeof q.change1MPct === 'number') {
              st.monthlyChange = formatPctId(q.change1MPct);
              st.monthlyDir = q.change1MPct >= 0 ? 'up' : 'down';
            }

            st.marketCap = formatIdrValueShort(q.price * LISTED_SHARES[code]);
            st.lastDate = q.marketTime;
            if (typeof q.avgPrice === 'number' && q.avgPrice > 0) {
              st.valuation.avgPrice1M = `Rp${Math.round(q.avgPrice).toLocaleString('id-ID')}`;
            }
            const fMeta = IDX_FUNDAMENTALS_MAP[code];
            if (fMeta) {
              st.valuation.per = computeLivePer(q.price, fMeta.eps);
              st.valuation.pbv = computeLivePbv(q.price, fMeta.bvps);
            }
            if (q.volume > 0) {
              st.volume = formatVolumeShort(q.volume);
              st.value = formatIdrValueShort(q.volume * q.price);
            }
          };

          updateStockQuote('BBCA', bbcaQ);
          updateStockQuote('BBRI', bbriQ);
          updateStockQuote('TLKM', tlkmQ);

          // Sync live 11-sector performance (1D, 1W, 1M)
          if (json.sectorPerf) {
            next.sectors = next.sectors.map((sec) => {
              const liveSec = json.sectorPerf?.[sec.code];
              if (!liveSec) return sec;
              return {
                ...sec,
                c1d: liveSec.c1d,
                c1w: liveSec.c1w,
                c1m: liveSec.c1m,
              };
            });
          }

          return next;
        });

        if (manual) {
          showToast('Data pergerakan saham real-time (IHSG, 17 Emiten BEI, Sektor & Crypto) diperbarui!');
        }
      } catch {
        if (manual) {
          showToast('Gagal menghubungi feed live sementara, menampilkan data terakhir.');
        }
      } finally {
        setIsRefreshingLive(false);
      }
    },
    [showToast],
  );

  // Fetch Live Multi-Source News (CNBC, Kontan, Stockbit, TradingView, CoinMarketCap)
  const fetchLiveNewsFeed = useCallback(
    async (manual = false) => {
      setIsLoadingNews(true);
      try {
        const res = await fetch('/api/news/live');
        if (!res.ok) throw new Error('News fetch failed');
        const json = (await res.json()) as {
          articles?: NewsItem[];
          counts?: Record<string, number>;
          fetchedAt?: string;
        };
        if (json.articles && json.articles.length > 0) {
          setLiveNews(json.articles.map((a) => ({ ...a, isLive: true })));
          setNewsCounts(json.counts ?? {});
          setNewsFetchedAt(json.fetchedAt ?? null);
          if (manual) {
            showToast(`Berhasil memuat ${json.articles.length} berita pasar live terbaru!`);
          }
        }
      } catch {
        if (manual) {
          showToast('Feed berita sedang sibuk, menampilkan berita tersimpan.');
        }
      } finally {
        setIsLoadingNews(false);
      }
    },
    [showToast],
  );

  // Initial load + 15s live stock/market polling + 3m news refresh
  useEffect(() => {
    fetchLiveMarketSnapshot(false);
    fetchLiveNewsFeed(false);

    const marketTimer = window.setInterval(() => {
      fetchLiveMarketSnapshot(false);
    }, 15_000);

    const newsTimer = window.setInterval(() => {
      fetchLiveNewsFeed(false);
    }, 180_000);

    return () => {
      window.clearInterval(marketTimer);
      window.clearInterval(newsTimer);
    };
  }, [fetchLiveMarketSnapshot, fetchLiveNewsFeed]);

  const handleSwitchTab = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAssetHub = (assetTab: AssetHubTab) => {
    setMarketAssetTab(assetTab);
    if (assetTab === 'id_stocks') setGlobalAsset('ID');
    else if (assetTab === 'us_stocks') setGlobalAsset('US');
    else if (assetTab === 'bonds') setGlobalAsset('BOND');
    else if (assetTab === 'crypto') setGlobalAsset('CRYPTO');
    setActiveTab('market');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCompany = (ticker: string) => {
    setActiveCompany(ticker);
    setActiveTab('company');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGlobalAssetChange = (asset: GlobalAssetFilter) => {
    setGlobalAsset(asset);
    if (asset === 'ID') {
      setMarketAssetTab('id_stocks');
      if (
        activeTab === 'overview' ||
        activeTab === 'economic' ||
        activeTab === 'research' ||
        activeTab === 'risk'
      ) {
        setActiveTab('market');
      }
    } else if (asset === 'US') {
      setMarketAssetTab('us_stocks');
      if (
        activeTab === 'overview' ||
        activeTab === 'economic' ||
        activeTab === 'research' ||
        activeTab === 'risk'
      ) {
        setActiveTab('market');
      }
    } else if (asset === 'BOND') {
      setMarketAssetTab('bonds');
      if (activeTab !== 'watchlist' && activeTab !== 'news' && activeTab !== 'market') {
        setActiveTab('market');
      }
    } else if (asset === 'CRYPTO') {
      setMarketAssetTab('crypto');
      if (activeTab !== 'watchlist' && activeTab !== 'news' && activeTab !== 'market') {
        setActiveTab('market');
      }
    } else {
      setMarketAssetTab('id_stocks');
      if (
        activeTab === 'market' ||
        activeTab === 'economic' ||
        activeTab === 'research' ||
        activeTab === 'risk'
      ) {
        setActiveTab('overview');
      }
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    const label = ASSET_FILTERS.find((a) => a.id === asset)?.label ?? asset;
    showToast(`Menampilkan pasar: ${label}`);
  };

  // Global Search Results (includes live movers, crypto & live news)
  const globalSearchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];

    const results: {
      type: string;
      title: string;
      desc: string;
      action: () => void;
    }[] = [];

    dashboardData.kpis.forEach((k) => {
      if (
        k.label.toLowerCase().includes(q) ||
        k.value.toLowerCase().includes(q) ||
        k.source.toLowerCase().includes(q)
      ) {
        results.push({
          type: 'Indikator',
          title: `${k.label}: ${k.value}`,
          desc: `${k.change} (${k.date})`,
          action: () => {
            setGlobalSearch('');
            handleSwitchTab(k.targetTab);
          },
        });
      }
    });

    liveMovers.forEach((m) => {
      if (
        m.ticker.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.sector.toLowerCase().includes(q)
      ) {
        results.push({
          type: 'Saham Live',
          title: `${m.ticker} — ${m.name}`,
          desc: `Rp${Math.round(m.price).toLocaleString('id-ID')} (${formatPctId(
            m.change1DPct,
          )} 1D | ${formatPctId(m.change1MPct)} 1M)`,
          action: () => {
            setGlobalSearch('');
            handleOpenCompany(m.ticker);
          },
        });
      }
    });

    liveUsStocks.forEach((u) => {
      if (
        u.ticker.toLowerCase().includes(q) ||
        u.name.toLowerCase().includes(q) ||
        u.sector.toLowerCase().includes(q)
      ) {
        results.push({
          type: 'Saham US Live',
          title: `${u.ticker} — ${u.name}`,
          desc: `$${u.priceUsd.toFixed(2)} (${u.change1DPct >= 0 ? '+' : ''}${u.change1DPct.toFixed(2)}% 1D)`,
          action: () => {
            setGlobalSearch('');
            handleOpenCompany(u.ticker);
          },
        });
      }
    });

    BIBIT_BOND_INSTRUMENTS.forEach((b) => {
      if (b.code.toLowerCase().includes(q) || b.name.toLowerCase().includes(q) || q.includes('obligasi') || q.includes('bibit')) {
        results.push({
          type: 'Obligasi (Bibit)',
          title: `${b.code} — ${b.type}`,
          desc: `Kupon ${b.couponPct}% · Yield ${b.yieldYtmPct}% · Jatuh Tempo ${b.maturityDate}`,
          action: () => {
            setGlobalSearch('');
            handleOpenAssetHub('bonds');
          },
        });
      }
    });

    cryptoCoins.forEach((c) => {
      if (c.symbol.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)) {
        results.push({
          type: 'CoinMarket',
          title: `${c.symbol} — ${c.name}`,
          desc: `$${c.usd.toLocaleString('en-US')} (${c.change24h >= 0 ? '+' : ''}${c.change24h}% 24h)`,
          action: () => {
            setGlobalSearch('');
            handleOpenAssetHub('crypto');
          },
        });
      }
    });

    [...liveNews, ...dashboardData.allNews].forEach((n) => {
      if (
        n.title.toLowerCase().includes(q) ||
        n.summary.toLowerCase().includes(q) ||
        n.source.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q)
      ) {
        results.push({
          type: n.isLive ? `Live (${n.platform || n.source})` : 'Berita',
          title: n.title,
          desc: `${n.source} • ${n.date} [${n.sentiment}]`,
          action: () => {
            setGlobalSearch('');
            handleSwitchTab('news');
          },
        });
      }
    });

    return results.slice(0, 9);
  }, [globalSearch, dashboardData, liveMovers, liveUsStocks, cryptoCoins, liveNews]);

  const handleSendSearchToResearch = () => {
    const q = globalSearch.trim();
    setGlobalSearch('');
    setActiveTab('research');
    setResearchQuery(q);
    setCustomResearchDisplay(null);
    setCurrentBrief(generateResearchBrief(q));
  };

  // Research Center handlers
  const handleExecuteResearch = (customQ?: string) => {
    const q = (customQ !== undefined ? customQ : researchQuery).trim();
    const finalQuery = q || 'Bagaimana prospek industri perbankan Indonesia?';
    setCustomResearchDisplay(null);
    setCurrentBrief(generateResearchBrief(finalQuery));
  };

  const handleCopyResearchPrompt = () => {
    const prompt = buildGeminiPrompt(
      researchQuery,
      researchTickerContext,
      researchCategory,
      researchPeriodContext,
    );
    copyTextToClipboard(prompt);
    showToast('Prompt riset terstruktur berhasil disalin ke clipboard!');
  };

  const handleOpenGeminiModal = () => {
    const prompt = buildGeminiPrompt(
      researchQuery,
      researchTickerContext,
      researchCategory,
      researchPeriodContext,
    );
    copyTextToClipboard(prompt);
    setGeminiPromptText(prompt);
    setIsGeminiModalOpen(true);
  };

  const handleSaveCurrentToHistory = () => {
    const entry: ResearchHistoryItem = {
      id: `hist-${Date.now()}`,
      topic: currentBrief.title,
      ticker: researchTickerContext,
      period: researchPeriodContext,
      category: researchCategory,
      date: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      isCustom: false,
    };
    const updated = [entry, ...researchHistory];
    setResearchHistory(updated);
    localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(updated));
    showToast('Topik riset disimpan ke Riwayat Penelusuran!');
  };

  const handleSaveCustomGeminiEntry = (topic: string, notes: string) => {
    const entry: ResearchHistoryItem = {
      id: `hist-${Date.now()}`,
      topic,
      ticker: researchTickerContext,
      period: researchPeriodContext,
      category: 'Gemini Deep Research',
      date: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      isCustom: true,
      customNotes: notes,
    };
    const updated = [entry, ...researchHistory];
    setResearchHistory(updated);
    localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(updated));
    setResearchQuery(topic);
    setCustomResearchDisplay({ topic, date: entry.date, notes });
    setIsGeminiModalOpen(false);
    showToast('Hasil riset Gemini ditambahkan ke dashboard!');
  };

  const handleLoadHistoryItem = (item: ResearchHistoryItem) => {
    setResearchQuery(item.topic);
    if (item.isCustom && item.customNotes) {
      setCustomResearchDisplay({
        topic: item.topic,
        date: item.date,
        notes: item.customNotes,
      });
    } else {
      setCustomResearchDisplay(null);
      setCurrentBrief(generateResearchBrief(item.topic));
    }
  };

  const handleDeleteHistoryItem = (id: string) => {
    const updated = researchHistory.filter((h) => h.id !== id);
    setResearchHistory(updated);
    localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(updated));
  };

  // Manual Data Update Handlers
  const handleApplyManualUpdate = (payload: {
    ihsg?: string;
    usdidr?: string;
    biRate?: string;
  }) => {
    const nowStr =
      new Date().toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }) + ' WIB';

    const nextData: DashboardData = JSON.parse(JSON.stringify(dashboardData));
    if (payload.ihsg) {
      nextData.kpis[0].value = payload.ihsg;
      nextData.kpis[0].badge = 'DEEP RESEARCH';
    }
    if (payload.usdidr) {
      nextData.kpis[3].value = payload.usdidr;
      nextData.kpis[3].badge = 'DEEP RESEARCH';
    }
    if (payload.biRate) {
      nextData.kpis[4].value = payload.biRate;
    }
    nextData.lastUpdated = nowStr;

    setDashboardData(nextData);
    localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(nextData));
    setIsUpdateModalOpen(false);
    showToast('Data dashboard berhasil diperbarui!');
  };

  const handleResetDashboardData = () => {
    localStorage.removeItem(STORAGE_DATA_KEY);
    const fresh = JSON.parse(JSON.stringify(DEFAULT_DASHBOARD_DATA)) as DashboardData;
    setDashboardData(fresh);
    setIsUpdateModalOpen(false);
    fetchLiveMarketSnapshot(false);
    showToast('Dashboard dikembalikan ke data default & disinkronkan ulang.');
  };

  const activeTabMeta = NAV_TABS.find((t) => t.id === activeTab) ?? NAV_TABS[0];
  const progressPct = Math.round((activeTabMeta.stepIdx / NAV_TABS.length) * 100);

  return (
    <div className="min-h-screen flex flex-col text-slate-900 dark:text-slate-100">
      {/* CLEAN REFERENCE-STYLE TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#090F1D]/95 backdrop-blur-md border-b border-slate-100 dark:border-slate-800/80 transition-colors">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand Zone (Circular Avatar Emblem + Clean Wordmark) */}
          <button
            onClick={() => handleSwitchTab('overview')}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-700 flex items-center justify-center shadow-sm ring-2 ring-emerald-500/20">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <span className="text-[15px] sm:text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              Market Intel
            </span>
          </button>

          {/* Center Navigation Links (Clean Typography + Signature Soft Pill Active State) */}
          <nav className="hidden lg:flex items-center gap-1 overflow-x-auto no-scrollbar">
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleSwitchTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-[13px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'dw-nav-pill-active font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-medium'
                  }`}
                >
                  {tab.shortLabel}
                </button>
              );
            })}
          </nav>

          {/* Right Action Zone: Dark/Light Theme Toggle (Exact Reference Moon/Sun) + Live Sync */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                fetchLiveMarketSnapshot(true);
                fetchLiveNewsFeed(false);
              }}
              disabled={isRefreshingLive}
              title="Sinkronkan data pasar real-time"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/25 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingLive ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>

            <button
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              aria-label={theme === 'dark' ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'}
              title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
            >
              {theme === 'dark' ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Horizontal Pill Nav */}
        <div className="lg:hidden border-t border-slate-100 dark:border-slate-800/80 px-4 py-2 overflow-x-auto no-scrollbar flex items-center gap-1">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleSwitchTab(tab.id)}
                className={`px-3 py-1.5 rounded-full text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'dw-nav-pill-active font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.shortLabel}
              </button>
            );
          })}
        </div>
      </header>

      {/* GLOBAL SEARCH RESULTS DRAWER */}
      {globalSearch.trim() !== '' && (
        <div className="bg-white/95 dark:bg-[#0E1629]/95 border-b border-emerald-500/30 shadow-lg">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Filter className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Hasil Pencarian Global:{' '}
                  <span className="text-slate-900 dark:text-white">&quot;{globalSearch}&quot;</span>
                </h3>
              </div>
              <button
                onClick={() => setGlobalSearch('')}
                className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 cursor-pointer"
              >
                Tutup Pencarian
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-72 overflow-y-auto">
              {globalSearchResults.length === 0 ? (
                <div className="col-span-full text-xs text-slate-500 dark:text-slate-400 py-3">
                  Tidak ditemukan kecocokan langsung. Gunakan{' '}
                  <button
                    onClick={handleSendSearchToResearch}
                    className="text-emerald-600 dark:text-emerald-400 underline font-semibold cursor-pointer"
                  >
                    Research Center
                  </button>{' '}
                  untuk menyusun analisis topik ini.
                </div>
              ) : (
                globalSearchResults.map((r, idx) => (
                  <div
                    key={idx}
                    onClick={r.action}
                    className="cursor-pointer p-3.5 rounded-xl bg-slate-50 dark:bg-[#0A1120] hover:border-emerald-500/50 border border-slate-200 dark:border-[#1E2D45] transition"
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono-num text-emerald-600 dark:text-emerald-400 mb-1">
                      <span>{r.type}</span>
                      <span>Buka →</span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                      {r.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                      {r.desc}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* CENTERED EDITORIAL HEADER & WORKSPACE CONTROL STRIP (SIGNATURE REFERENCE LAYOUT) */}
      <div className="max-w-[1380px] w-full mx-auto px-4 sm:px-6 pt-8 sm:pt-10 pb-2">
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <div className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-emerald-600 dark:text-emerald-400">
            {activeTabMeta.kicker}
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white text-balance">
            {activeTabMeta.title}
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
            {activeTabMeta.subtitle}
          </p>
        </div>

        {/* Signature Section Accent Bar + Live Sync Indicator */}
        <div className="mt-7 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
              <span>
                Modul {activeTabMeta.stepIdx} dari {NAV_TABS.length}
              </span>
              <span className="text-slate-300 dark:text-slate-600">·</span>
              <span className="font-normal text-slate-500 dark:text-slate-400">
                {activeTabMeta.label}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
              <span
                className={`inline-flex items-center gap-1.5 font-semibold ${
                  isLiveConnected
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                <Radio className="w-3 h-3 status-dot" />
                {isLiveConnected ? 'LIVE 15s' : 'CONNECTING'}
              </span>
              <span>·</span>
              <span>Sync: {dashboardData.lastUpdated}</span>
            </div>
          </div>
          <div className="h-[3px] w-full rounded-full bg-slate-200/90 dark:bg-slate-800/80 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Clean Unified Toolbar: Live Ticker Strip + Multi-Asset Switcher + Search + Manual */}
        <div className="mt-5 glass-panel p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            {/* Multi-Asset Global Selector (ALL | Saham ID | Saham US | Obligasi | Crypto) */}
            <div className="flex items-center gap-1 bg-slate-100/90 dark:bg-[#0A1120] p-1 rounded-full border border-slate-200/80 dark:border-[#1E2D45] text-xs font-medium overflow-x-auto no-scrollbar">
              {ASSET_FILTERS.map((a) => (
                <button
                  key={a.id}
                  onClick={() => handleGlobalAssetChange(a.id)}
                  className={`px-3.5 py-1.5 rounded-full transition cursor-pointer whitespace-nowrap shrink-0 ${
                    globalAsset === a.id
                      ? 'bg-emerald-500 text-white dark:text-slate-950 font-semibold shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>

            {/* Search + Quick Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:flex-initial sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Cari IHSG, saham, crypto, berita..."
                  className="w-full bg-slate-50 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] focus:border-emerald-500 rounded-full pl-9 pr-8 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition"
                />
                {globalSearch && (
                  <button
                    onClick={() => setGlobalSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                    aria-label="Hapus pencarian"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                onClick={() => {
                  fetchLiveMarketSnapshot(true);
                  fetchLiveNewsFeed(false);
                }}
                disabled={isRefreshingLive}
                className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 text-xs font-medium cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingLive ? 'animate-spin' : ''}`} />
                <span>Live</span>
              </button>

              <button
                onClick={() => setIsUpdateModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-[#162138] hover:bg-slate-200/80 dark:hover:bg-[#1F2D49] text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-[#243452] text-xs font-medium transition cursor-pointer whitespace-nowrap"
              >
                <Database className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Update Manual</span>
              </button>
            </div>
          </div>

          {/* Clean Single-Line Live Market Tape */}
          <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-4 overflow-x-auto no-scrollbar text-[11px] font-mono-num">
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => handleSwitchTab('market')}
                className="flex items-center gap-1.5 hover:text-emerald-600 dark:hover:text-emerald-400 transition cursor-pointer"
              >
                <span className="text-slate-500 dark:text-slate-400 font-bold">IHSG</span>
                <span className="text-slate-900 dark:text-white font-semibold">
                  {dashboardData.kpis[0].value}
                </span>
                <span
                  className={
                    dashboardData.kpis[1].direction === 'up'
                      ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                      : dashboardData.kpis[1].direction === 'down'
                        ? 'text-rose-600 dark:text-rose-400 font-semibold'
                        : 'text-amber-600 dark:text-amber-400 font-semibold'
                  }
                >
                  ({dashboardData.kpis[1].value})
                </span>
              </button>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              {liveMovers.slice(0, 5).map((m) => (
                <button
                  key={m.symbol}
                  onClick={() => handleOpenCompany(m.ticker)}
                  className="flex items-center gap-1 hover:text-emerald-600 dark:hover:text-emerald-400 transition cursor-pointer"
                >
                  <span className="text-slate-600 dark:text-slate-300 font-semibold">
                    {m.ticker}
                  </span>
                  <span className="text-slate-800 dark:text-slate-200">
                    {Math.round(m.price).toLocaleString('id-ID')}
                  </span>
                  <span
                    className={
                      m.change1DPct > 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : m.change1DPct < 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-500 dark:text-slate-400'
                    }
                  >
                    {m.change1DPct > 0 ? '+' : ''}
                    {m.change1DPct.toFixed(1)}%
                  </span>
                </button>
              ))}
              {liveGlobalIndices
                .filter((g) => g.symbol === '^GSPC' || g.symbol === 'EIDO')
                .map((g) => (
                  <React.Fragment key={g.symbol}>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <button
                      onClick={() => handleOpenAssetHub('msci_global')}
                      className="flex items-center gap-1 hover:text-emerald-600 dark:hover:text-emerald-400 transition cursor-pointer"
                    >
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        {g.code}
                      </span>
                      <span className="text-slate-800 dark:text-slate-200">
                        {g.price.toFixed(2)}
                      </span>
                      <span
                        className={
                          g.change1DPct >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }
                      >
                        {g.change1DPct >= 0 ? '+' : ''}
                        {g.change1DPct.toFixed(1)}%
                      </span>
                    </button>
                  </React.Fragment>
                ))}
            </div>

            <div className="hidden 2xl:flex items-center gap-2 text-slate-500 dark:text-slate-400 shrink-0">
              <span>BI-Rate 6,00%</span>
              <span>·</span>
              <span>USD/IDR {dashboardData.kpis[3].value}</span>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT CONTAINER */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 py-5">
        {activeTab === 'overview' && (
          <OverviewTab
            data={dashboardData}
            globalAsset={globalAsset}
            cryptoCoins={cryptoCoins}
            liveUsStocks={liveUsStocks}
            liveGlobalIndices={liveGlobalIndices}
            liveNews={liveNews}
            isLiveConnected={isLiveConnected}
            onSwitchTab={handleSwitchTab}
            onOpenAssetHub={handleOpenAssetHub}
            onOpenCompany={handleOpenCompany}
          />
        )}
        {activeTab === 'market' && (
          <MarketMonitorTab
            data={dashboardData}
            liveIhsg1D={liveIhsg1D}
            liveMovers={liveMovers}
            liveUsStocks={liveUsStocks}
            liveGlobalIndices={liveGlobalIndices}
            cryptoCoins={cryptoCoins}
            usdIdrRate={usdIdrRate}
            initialAssetTab={marketAssetTab}
            isLiveConnected={isLiveConnected}
            onRefreshLive={() => fetchLiveMarketSnapshot(true)}
            onOpenCompany={handleOpenCompany}
            onAssetTabChange={(tab) => {
              setMarketAssetTab(tab);
              if (tab === 'id_stocks') setGlobalAsset('ID');
              else if (tab === 'us_stocks') setGlobalAsset('US');
              else if (tab === 'bonds') setGlobalAsset('BOND');
              else if (tab === 'crypto') setGlobalAsset('CRYPTO');
            }}
          />
        )}
        {activeTab === 'valuation' && (
          <ValuationBandarTab
            liveMovers={liveMovers}
            liveUsStocks={liveUsStocks}
            usdIdrRate={usdIdrRate}
            globalAsset={globalAsset}
          />
        )}
        {activeTab === 'economic' && (
          <EconomicMonitorTab data={dashboardData} liveNews={liveNews} />
        )}
        {activeTab === 'watchlist' && (
          <StockWatchlistTab
            data={dashboardData}
            globalAsset={globalAsset}
            liveMovers={liveMovers}
            liveUsStocks={liveUsStocks}
            cryptoCoins={cryptoCoins}
            usdIdrRate={usdIdrRate}
            liveNews={liveNews}
            isLiveConnected={isLiveConnected}
            onOpenCompany={handleOpenCompany}
            onOpenValuationTab={() => handleSwitchTab('valuation')}
            onSwitchTab={handleSwitchTab}
          />
        )}
        {activeTab === 'company' && (
          <CompanyResearchTab
            data={dashboardData}
            activeCompany={activeCompany}
            globalAsset={globalAsset}
            liveMovers={liveMovers}
            liveUsStocks={liveUsStocks}
            usdIdrRate={usdIdrRate}
            onSelectCompany={setActiveCompany}
          />
        )}
        {activeTab === 'news' && (
          <NewsSentimentTab
            data={dashboardData}
            globalAsset={globalAsset}
            liveNews={liveNews}
            newsCounts={newsCounts}
            newsFetchedAt={newsFetchedAt}
            isLoadingNews={isLoadingNews}
            onRefreshNews={() => fetchLiveNewsFeed(true)}
          />
        )}
        {activeTab === 'research' && (
          <ResearchCenterTab
            data={dashboardData}
            query={researchQuery}
            onQueryChange={setResearchQuery}
            tickerContext={researchTickerContext}
            onTickerContextChange={setResearchTickerContext}
            periodContext={researchPeriodContext}
            onPeriodContextChange={setResearchPeriodContext}
            activeCategory={researchCategory}
            onCategoryChange={setResearchCategory}
            currentBrief={currentBrief}
            customDisplay={customResearchDisplay}
            history={researchHistory}
            onExecuteResearch={handleExecuteResearch}
            onCopyPrompt={handleCopyResearchPrompt}
            onOpenGeminiModal={handleOpenGeminiModal}
            onSaveToHistory={handleSaveCurrentToHistory}
            onLoadHistoryItem={handleLoadHistoryItem}
            onDeleteHistoryItem={handleDeleteHistoryItem}
          />
        )}
        {activeTab === 'risk' && <RiskOpportunityTab data={dashboardData} />}
      </main>

      {/* MANDATORY DISCLAIMER & DATA SOURCES FOOTER */}
      <footer className="bg-white/90 dark:bg-[#090F1D]/90 border-t border-slate-200/80 dark:border-slate-800/80 mt-12">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-7 space-y-5">
          <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-500/5 border border-amber-200/80 dark:border-amber-500/25 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong className="text-amber-700 dark:text-amber-400 block mb-1">
                DISCLAIMER INVESTASI &amp; KETERBATASAN DATA:
              </strong>
              &quot;Dashboard ini dibuat untuk membantu pengguna memahami perkembangan ekonomi, pasar modal, industri, dan emiten melalui informasi serta analisis yang tersedia. Seluruh informasi bukan merupakan rekomendasi atau ajakan untuk membeli maupun menjual saham. Data pasar dan berita dapat memiliki keterlambatan atau keterbatasan akses dari penyedia sumber. Pengguna wajib melakukan verifikasi dan riset mandiri sebelum mengambil keputusan investasi.&quot;
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 text-[11px] text-slate-500 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Sumber Resmi &amp; Portal Pasar:
              </span>
              <a href="https://www.idx.co.id" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-600 dark:hover:text-emerald-400 underline">BEI (IDX)</a>
              <a href="https://www.bi.go.id" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-600 dark:hover:text-emerald-400 underline">Bank Indonesia</a>
              <a href="https://stockbit.com" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-600 dark:hover:text-emerald-400 underline font-semibold">Stockbit</a>
              <a href="https://bibit.id" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-600 dark:hover:text-emerald-400 underline font-semibold">Bibit</a>
              <a href="https://coinmarketcap.com" target="_blank" rel="noopener noreferrer" className="hover:text-amber-600 dark:hover:text-amber-400 underline font-semibold">CoinMarketCap</a>
              <a href="https://www.msci.com/indexes" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-600 dark:hover:text-emerald-400 underline font-semibold">MSCI Indexes</a>
              <a href="https://www.bloomberg.com/asia" target="_blank" rel="noopener noreferrer" className="hover:text-amber-600 dark:hover:text-amber-400 underline font-semibold">Bloomberg Asia</a>
              <a href="https://www.tradingview.com/symbols/IDX-COMPOSITE/" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-600 dark:hover:text-emerald-400 underline">TradingView</a>
              <a href="https://www.cnbcindonesia.com/market" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-600 dark:hover:text-emerald-400 underline">CNBC Indonesia</a>
              <a href="https://investasi.kontan.co.id" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-600 dark:hover:text-emerald-400 underline">Kontan</a>
            </div>
            <div className="font-mono-num text-slate-500 dark:text-slate-500">
              INDONESIA &amp; GLOBAL MARKET INTELLIGENCE © 2026
            </div>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      <UpdateDataModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        onCopyPrompt={(text) => {
          copyTextToClipboard(text);
          showToast('Prompt pembaruan data disalin!');
        }}
        onApplyUpdate={handleApplyManualUpdate}
        onResetDefault={handleResetDashboardData}
        onNotify={showToast}
      />

      <GeminiWorkflowModal
        isOpen={isGeminiModalOpen}
        promptText={geminiPromptText}
        initialTopic={researchQuery}
        onClose={() => setIsGeminiModalOpen(false)}
        onSaveCustomEntry={handleSaveCustomGeminiEntry}
        onNotify={showToast}
      />

      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-white dark:bg-[#0E1629] border border-emerald-500/40 text-slate-900 dark:text-white px-4 py-3 rounded-2xl shadow-2xl text-xs flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
