import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Strict allowlist of IDX, US/Global stocks, MSCI ETFs, Bond benchmarks & FX
// Prevents SSRF or arbitrary upstream symbol requests
const ALLOWED_SYMBOLS: Record<string, string> = {
  // IDX Primary & FX
  '^JKSE': '%5EJKSE',
  'IDR=X': 'IDR%3DX',
  'BBCA.JK': 'BBCA.JK',
  'BBRI.JK': 'BBRI.JK',
  'TLKM.JK': 'TLKM.JK',
  'BMRI.JK': 'BMRI.JK',
  'BBNI.JK': 'BBNI.JK',
  'ASII.JK': 'ASII.JK',
  'ADRO.JK': 'ADRO.JK',
  'ANTM.JK': 'ANTM.JK',
  'ICBP.JK': 'ICBP.JK',
  'KLBF.JK': 'KLBF.JK',
  'BSDE.JK': 'BSDE.JK',
  'GOTO.JK': 'GOTO.JK',
  'BIRD.JK': 'BIRD.JK',
  'ACES.JK': 'ACES.JK',
  'BREN.JK': 'BREN.JK',
  'AMMN.JK': 'AMMN.JK',
  'UNTR.JK': 'UNTR.JK',
  // Global / US Indices & MSCI Index Proxies
  '^GSPC': '%5EGSPC',
  '^IXIC': '%5EIXIC',
  '^DJI': '%5EDJI',
  'EIDO': 'EIDO',
  'EEM': 'EEM',
  'URTH': 'URTH',
  'AAXJ': 'AAXJ',
  // Bond Yields & Bond ETFs
  '^TNX': '%5ETNX',
  'TLT': 'TLT',
  // Global / US Top Stocks
  NVDA: 'NVDA',
  AAPL: 'AAPL',
  MSFT: 'MSFT',
  AMZN: 'AMZN',
  GOOGL: 'GOOGL',
  META: 'META',
  TSLA: 'TSLA',
  JPM: 'JPM',
  'BRK-B': 'BRK-B',
  TSM: 'TSM',
  // Crypto 24/7 Live Chart Pairs
  'BTC-USD': 'BTC-USD',
  'ETH-USD': 'ETH-USD',
  'SOL-USD': 'SOL-USD',
  'BNB-USD': 'BNB-USD',
  'XRP-USD': 'XRP-USD',
};

const MOVER_META: Array<{
  symbol: string;
  ticker: string;
  name: string;
  sector: string;
}> = [
  { symbol: 'BBCA.JK', ticker: 'BBCA', name: 'Bank Central Asia', sector: 'Keuangan' },
  { symbol: 'BBRI.JK', ticker: 'BBRI', name: 'Bank Rakyat Indonesia', sector: 'Keuangan' },
  { symbol: 'BMRI.JK', ticker: 'BMRI', name: 'Bank Mandiri', sector: 'Keuangan' },
  { symbol: 'BBNI.JK', ticker: 'BBNI', name: 'Bank Negara Indonesia', sector: 'Keuangan' },
  { symbol: 'TLKM.JK', ticker: 'TLKM', name: 'Telkom Indonesia', sector: 'Infrastruktur' },
  { symbol: 'ASII.JK', ticker: 'ASII', name: 'Astra International', sector: 'Perindustrian' },
  { symbol: 'ADRO.JK', ticker: 'ADRO', name: 'Alamtri Resources', sector: 'Energi' },
  { symbol: 'ANTM.JK', ticker: 'ANTM', name: 'Aneka Tambang', sector: 'Bahan Baku' },
  { symbol: 'AMMN.JK', ticker: 'AMMN', name: 'Amman Mineral', sector: 'Bahan Baku' },
  { symbol: 'ICBP.JK', ticker: 'ICBP', name: 'Indofood CBP', sector: 'Konsumen Primer' },
  { symbol: 'KLBF.JK', ticker: 'KLBF', name: 'Kalbe Farma', sector: 'Kesehatan' },
  { symbol: 'BREN.JK', ticker: 'BREN', name: 'Barito Renewables', sector: 'Infrastruktur' },
  { symbol: 'UNTR.JK', ticker: 'UNTR', name: 'United Tractors', sector: 'Perindustrian' },
  { symbol: 'BSDE.JK', ticker: 'BSDE', name: 'Bumi Serpong Damai', sector: 'Properti' },
  { symbol: 'ACES.JK', ticker: 'ACES', name: 'Aspirasi Hidup', sector: 'Konsumen Non-Primer' },
  { symbol: 'BIRD.JK', ticker: 'BIRD', name: 'Blue Bird', sector: 'Transportasi' },
  { symbol: 'GOTO.JK', ticker: 'GOTO', name: 'GoTo Gojek Tokopedia', sector: 'Teknologi' },
];

const US_STOCK_META: Array<{
  symbol: string;
  ticker: string;
  name: string;
  sector: string;
  exchange: string;
}> = [
  { symbol: 'NVDA', ticker: 'NVDA', name: 'NVIDIA Corporation', sector: 'Semiconductors / AI', exchange: 'NASDAQ' },
  { symbol: 'AAPL', ticker: 'AAPL', name: 'Apple Inc.', sector: 'Consumer Tech', exchange: 'NASDAQ' },
  { symbol: 'MSFT', ticker: 'MSFT', name: 'Microsoft Corp.', sector: 'Cloud & Software', exchange: 'NASDAQ' },
  { symbol: 'AMZN', ticker: 'AMZN', name: 'Amazon.com Inc.', sector: 'E-Commerce & Cloud', exchange: 'NASDAQ' },
  { symbol: 'GOOGL', ticker: 'GOOGL', name: 'Alphabet Inc.', sector: 'Digital Media & AI', exchange: 'NASDAQ' },
  { symbol: 'META', ticker: 'META', name: 'Meta Platforms Inc.', sector: 'Social & AI', exchange: 'NASDAQ' },
  { symbol: 'TSLA', ticker: 'TSLA', name: 'Tesla Inc.', sector: 'EV & Clean Energy', exchange: 'NASDAQ' },
  { symbol: 'JPM', ticker: 'JPM', name: 'JPMorgan Chase & Co.', sector: 'Global Banking', exchange: 'NYSE' },
  { symbol: 'BRK-B', ticker: 'BRK-B', name: 'Berkshire Hathaway B', sector: 'Conglomerate', exchange: 'NYSE' },
  { symbol: 'TSM', ticker: 'TSM', name: 'TSMC (ADR)', sector: 'Foundry / Chips', exchange: 'NYSE' },
];

const GLOBAL_INDEX_META: Array<{
  symbol: string;
  code: string;
  name: string;
  region: string;
  category: 'MSCI' | 'US' | 'BOND';
}> = [
  { symbol: 'EIDO', code: 'MSCI ID (EIDO)', name: 'iShares MSCI Indonesia ETF', region: 'Indonesia / MSCI', category: 'MSCI' },
  { symbol: 'EEM', code: 'MSCI EM (EEM)', name: 'iShares MSCI Emerging Markets', region: 'Emerging / MSCI', category: 'MSCI' },
  { symbol: 'URTH', code: 'MSCI World (URTH)', name: 'iShares MSCI World ETF', region: 'Global / MSCI', category: 'MSCI' },
  { symbol: 'AAXJ', code: 'MSCI Asia (AAXJ)', name: 'iShares MSCI AC Asia ex Japan', region: 'Asia / MSCI', category: 'MSCI' },
  { symbol: '^GSPC', code: 'S&P 500', name: 'S&P 500 Index', region: 'United States', category: 'US' },
  { symbol: '^IXIC', code: 'NASDAQ', name: 'Nasdaq Composite', region: 'United States', category: 'US' },
  { symbol: '^DJI', code: 'DOW JONES', name: 'Dow Jones Industrial Avg', region: 'United States', category: 'US' },
  { symbol: '^TNX', code: 'US 10Y Yield', name: 'US Treasury 10-Year Yield (%)', region: 'Global Bonds', category: 'BOND' },
  { symbol: 'TLT', code: 'US 20Y+ Bond (TLT)', name: 'iShares 20+ Yr Treasury Bond ETF', region: 'Global Bonds', category: 'BOND' },
];

const SECTOR_PROXY_MAP: Record<string, string[]> = {
  IDXENERGY: ['ADRO.JK', 'UNTR.JK'],
  IDXBASIC: ['ANTM.JK', 'AMMN.JK'],
  IDXINFRA: ['TLKM.JK', 'BREN.JK'],
  IDXHEALTH: ['KLBF.JK'],
  IDXNONCYC: ['ICBP.JK'],
  IDXINDUST: ['ASII.JK', 'UNTR.JK'],
  IDXFINANCE: ['BBCA.JK', 'BBRI.JK', 'BMRI.JK', 'BBNI.JK'],
  IDXCYCLIC: ['ACES.JK'],
  IDXPROPERT: ['BSDE.JK'],
  IDXTRANS: ['BIRD.JK'],
  IDXTECHNO: ['GOTO.JK'],
};

type RangeKey = '1D' | '5D' | '1W' | '1M' | '3M' | '6M' | '1Y';

const RANGE_CONFIG: Record<RangeKey, { range: string; interval: string }> = {
  '1D': { range: '1d', interval: '5m' },
  '5D': { range: '5d', interval: '30m' },
  '1W': { range: '5d', interval: '60m' },
  '1M': { range: '1mo', interval: '1d' },
  '3M': { range: '3mo', interval: '1d' },
  '6M': { range: '6mo', interval: '1d' },
  '1Y': { range: '1y', interval: '1wk' },
};

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();

function getCached<T>(key: string): T | null {
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCached<T>(key: string, data: T, ttlMs: number): void {
  memoryCache.set(key, { data, expiresAt: Date.now() + ttlMs });
}

function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatWibTime(epochSec: number, rangeKey: RangeKey): string {
  const d = new Date(epochSec * 1000);
  if (rangeKey === '1D') {
    return d.toLocaleTimeString('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  if (rangeKey === '5D' || rangeKey === '1W') {
    return d.toLocaleString('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  if (rangeKey === '1Y') {
    return d.toLocaleDateString('id-ID', {
      timeZone: 'Asia/Jakarta',
      month: 'short',
      year: '2-digit',
    });
  }
  return d.toLocaleDateString('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: 'short',
  });
}

interface YahooChartResult {
  meta?: {
    symbol?: string;
    regularMarketPrice?: number;
    chartPreviousClose?: number;
    previousClose?: number;
    regularMarketDayHigh?: number;
    regularMarketDayLow?: number;
    regularMarketVolume?: number;
    regularMarketTime?: number;
    fiftyTwoWeekHigh?: number;
    fiftyTwoWeekLow?: number;
    marketState?: string;
  };
  timestamp?: number[];
  indicators?: {
    quote?: Array<{
      close?: Array<number | null>;
    }>;
  };
}

interface YahooChartResponse {
  chart?: {
    result?: YahooChartResult[];
  };
}

async function fetchYahooChart(symbol: string, rangeKey: RangeKey) {
  const encoded = ALLOWED_SYMBOLS[symbol];
  if (!encoded) {
    throw new Error('Symbol not allowed');
  }
  const cfg = RANGE_CONFIG[rangeKey];
  const cacheKey = `yf:${symbol}:${rangeKey}`;
  const cached = getCached<ReturnType<typeof parseYahooResult>>(cacheKey);
  if (cached) return cached;

  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encoded}?range=${cfg.range}&interval=${cfg.interval}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      Accept: 'application/json',
    },
    signal: AbortSignal.timeout(7000),
  });

  if (!res.ok) {
    throw new Error(`Upstream HTTP ${res.status}`);
  }

  const json = (await res.json()) as YahooChartResponse;
  const result = json.chart?.result?.[0];
  if (!result) {
    throw new Error('Empty chart result');
  }

  const parsed = parseYahooResult(symbol, rangeKey, result);
  const ttl = rangeKey === '1D' ? 12_000 : rangeKey === '1M' ? 25_000 : 45_000;
  setCached(cacheKey, parsed, ttl);
  return parsed;
}

function parseYahooResult(symbol: string, rangeKey: RangeKey, result: YahooChartResult) {
  const meta = result.meta ?? {};
  const timestamps = result.timestamp ?? [];
  const closes = result.indicators?.quote?.[0]?.close ?? [];

  const points: { ts: number; label: string; value: number }[] = [];
  for (let i = 0; i < timestamps.length; i++) {
    const val = closes[i];
    const ts = timestamps[i];
    if (typeof val === 'number' && Number.isFinite(val) && typeof ts === 'number') {
      points.push({
        ts,
        label: formatWibTime(ts, rangeKey),
        value: Number(val.toFixed(2)),
      });
    }
  }

  const maxPoints = rangeKey === '1D' ? 78 : rangeKey === '5D' ? 65 : 60;
  let sampled = points;
  if (points.length > maxPoints) {
    const step = (points.length - 1) / (maxPoints - 1);
    sampled = [];
    for (let i = 0; i < maxPoints; i++) {
      sampled.push(points[Math.round(i * step)]);
    }
  }

  const price =
    meta.regularMarketPrice ?? (sampled.length ? sampled[sampled.length - 1].value : 0);
  const firstVal = sampled.length ? sampled[0].value : price;
  const prevClose = meta.chartPreviousClose ?? meta.previousClose ?? firstVal;

  const prevDayClose =
    points.length >= 2 ? points[points.length - 2].value : prevClose;
  const weekRefClose =
    points.length >= 6 ? points[points.length - 6].value : firstVal;

  const baseRef = rangeKey === '1D' ? prevClose : firstVal;
  const change = price - baseRef;
  const changePct = baseRef > 0 ? (change / baseRef) * 100 : 0;

  const change1D = price - (rangeKey === '1D' ? prevClose : prevDayClose);
  const ref1D = rangeKey === '1D' ? prevClose : prevDayClose;
  const change1DPct = ref1D > 0 ? (change1D / ref1D) * 100 : 0;
  const change1WPct = weekRefClose > 0 ? ((price - weekRefClose) / weekRefClose) * 100 : 0;
  const change1MPct = firstVal > 0 ? ((price - firstVal) / firstVal) * 100 : 0;

  const allSeriesVals = points.map((p) => p.value);
  const periodHigh = allSeriesVals.length ? Math.max(...allSeriesVals, price) : price;
  const periodLow = allSeriesVals.length ? Math.min(...allSeriesVals, price) : price;
  const avgPrice = allSeriesVals.length
    ? allSeriesVals.reduce((acc, v) => acc + v, 0) / allSeriesVals.length
    : price;
  const priceVsAvgPct = avgPrice > 0 ? ((price - avgPrice) / avgPrice) * 100 : 0;

  return {
    symbol,
    range: rangeKey,
    price: Number(price.toFixed(2)),
    previousClose: Number(prevClose.toFixed(2)),
    change: Number(change.toFixed(2)),
    changePercent: Number(changePct.toFixed(2)),
    change1D: Number(change1D.toFixed(2)),
    change1DPct: Number(change1DPct.toFixed(2)),
    change1WPct: Number(change1WPct.toFixed(2)),
    change1MPct: Number(change1MPct.toFixed(2)),
    avgPrice: Number(avgPrice.toFixed(2)),
    priceVsAvgPct: Number(priceVsAvgPct.toFixed(2)),
    dayHigh: Number((meta.regularMarketDayHigh ?? periodHigh).toFixed(2)),
    dayLow: Number((meta.regularMarketDayLow ?? periodLow).toFixed(2)),
    periodHigh: Number(periodHigh.toFixed(2)),
    periodLow: Number(periodLow.toFixed(2)),
    fiftyTwoWeekHigh: Number((meta.fiftyTwoWeekHigh ?? periodHigh).toFixed(2)),
    fiftyTwoWeekLow: Number((meta.fiftyTwoWeekLow ?? periodLow).toFixed(2)),
    volume: meta.regularMarketVolume ?? 0,
    marketTime: meta.regularMarketTime
      ? new Date(meta.regularMarketTime * 1000).toLocaleString('id-ID', {
          timeZone: 'Asia/Jakarta',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }) + ' WIB'
      : new Date().toLocaleString('id-ID', {
          timeZone: 'Asia/Jakarta',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }) + ' WIB',
    labels: sampled.map((p) => p.label),
    values: sampled.map((p) => p.value),
  };
}

interface CoinGeckoSimplePrice {
  [id: string]: {
    usd?: number;
    usd_24h_change?: number;
    usd_24h_vol?: number;
    usd_market_cap?: number;
    idr?: number;
    idr_24h_change?: number;
  };
}

async function fetchCryptoPrices() {
  const cacheKey = 'crypto:top8';
  const cached = getCached<Array<{
    id: string;
    symbol: string;
    name: string;
    usd: number;
    idr: number;
    change24h: number;
    volume24hUsd: number;
    marketCapUsd: number;
  }>>(cacheKey);
  if (cached) return cached;

  const url =
    'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,binancecoin,ripple,cardano,dogecoin,tether&vs_currencies=usd,idr&include_24hr_change=true&include_24hr_vol=true&include_market_cap=true';
  const res = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0' },
    signal: AbortSignal.timeout(6500),
  });
  if (!res.ok) throw new Error(`CoinGecko HTTP ${res.status}`);
  const data = (await res.json()) as CoinGeckoSimplePrice;

  const metaMap: Array<{ id: string; symbol: string; name: string }> = [
    { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
    { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
    { id: 'solana', symbol: 'SOL', name: 'Solana' },
    { id: 'binancecoin', symbol: 'BNB', name: 'BNB' },
    { id: 'ripple', symbol: 'XRP', name: 'XRP' },
    { id: 'cardano', symbol: 'ADA', name: 'Cardano' },
    { id: 'dogecoin', symbol: 'DOGE', name: 'Dogecoin' },
    { id: 'tether', symbol: 'USDT', name: 'Tether USD' },
  ];

  const list = metaMap
    .map((m) => {
      const entry = data[m.id];
      if (!entry || typeof entry.usd !== 'number') return null;
      return {
        id: m.id,
        symbol: m.symbol,
        name: m.name,
        usd: entry.usd,
        idr: entry.idr ?? 0,
        change24h: Number((entry.usd_24h_change ?? 0).toFixed(2)),
        volume24hUsd: Math.round(entry.usd_24h_vol ?? 0),
        marketCapUsd: Math.round(entry.usd_market_cap ?? 0),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  setCached(cacheKey, list, 30_000);
  return list;
}

type NewsPlatformType =
  | 'CNBC Indonesia'
  | 'Kontan'
  | 'Stockbit'
  | 'TradingView'
  | 'CoinMarketCap'
  | 'Bloomberg Asia'
  | 'MSCI'
  | 'Bibit & Obligasi';

interface LiveNewsArticle {
  id: string;
  title: string;
  source: string;
  platform: NewsPlatformType;
  date: string;
  publishedTs: number;
  category: string;
  ticker: string;
  sentiment: 'Positif' | 'Negatif' | 'Netral';
  summary: string;
  impact: string;
  url: string;
}

const RSS_SOURCES: Array<{
  platform: NewsPlatformType;
  url: string;
  defaultCategory: string;
}> = [
  {
    platform: 'Kontan',
    url: 'https://news.google.com/rss/search?q=site:kontan.co.id+(IHSG+OR+saham+OR+ekonomi+OR+inflasi+OR+%22BI+Rate%22+OR+rupiah+OR+obligasi)&hl=id&gl=ID&ceid=ID:id',
    defaultCategory: 'Pasar Saham',
  },
  {
    platform: 'Bloomberg Asia',
    url: 'https://news.google.com/rss/search?q=site:bloomberg.com+(markets+OR+economy+OR+Asia+OR+Indonesia+OR+stocks+OR+%22Federal+Reserve%22+OR+bonds)&hl=en&gl=US&ceid=US:en',
    defaultCategory: 'Bloomberg Asia',
  },
  {
    platform: 'MSCI',
    url: 'https://news.google.com/rss/search?q=(MSCI+Indonesia+OR+%22MSCI+index%22+OR+%22MSCI+Emerging%22+OR+%22MSCI+World%22+OR+%22MSCI+rebalancing%22)&hl=en&gl=US&ceid=US:en',
    defaultCategory: 'MSCI & Indeks',
  },
  {
    platform: 'CNBC Indonesia',
    url: 'https://www.cnbcindonesia.com/market/rss',
    defaultCategory: 'Pasar Saham',
  },
  {
    platform: 'Stockbit',
    url: 'https://news.google.com/rss/search?q=Stockbit+OR+%22Stockbit+Snips%22+IHSG+saham+Indonesia&hl=id&gl=ID&ceid=ID:id',
    defaultCategory: 'Pasar Saham',
  },
  {
    platform: 'Bibit & Obligasi',
    url: 'https://news.google.com/rss/search?q=Bibit+OR+SBN+OR+Obligasi+OR+ORI+OR+%22Fixed+Rate%22+Indonesia&hl=id&gl=ID&ceid=ID:id',
    defaultCategory: 'Obligasi & SBN',
  },
  {
    platform: 'TradingView',
    url: 'https://news.google.com/rss/search?q=TradingView+IHSG+OR+NVDA+OR+AAPL+OR+BBCA+OR+BBRI+saham&hl=id&gl=ID&ceid=ID:id',
    defaultCategory: 'Saham Global / US',
  },
  {
    platform: 'CoinMarketCap',
    url: 'https://news.google.com/rss/search?q=CoinMarketCap+OR+Bitcoin+OR+Ethereum+OR+Kripto+market&hl=id&gl=ID&ceid=ID:id',
    defaultCategory: 'Crypto & CoinMarket',
  },
];

function classifySentiment(text: string): 'Positif' | 'Negatif' | 'Netral' {
  const lower = text.toLowerCase();
  const posWords = [
    'menguat', 'naik', 'melonjak', 'rebound', 'hijau', 'laba', 'tumbuh', 'dividen',
    'net buy', 'akumulasi', 'surplus', 'rekor', 'bullish', 'rally', 'positif', 'melesat',
    'surge', 'surges', 'gain', 'gains', 'rise', 'rises', 'rallies', 'jump', 'soars',
    'beats', 'upgrade', 'inflow', 'inflows', 'growth', 'record high', 'inclusion', 'added',
  ];
  const negWords = [
    'melemah', 'turun', 'anjlok', 'merosot', 'merah', 'rugi', 'koreksi', 'net sell',
    'outflow', 'tekanan', 'bearish', 'ambles', 'risiko', 'jatuh', 'tertekan', 'defisit',
    'drop', 'drops', 'fall', 'falls', 'slump', 'plunge', 'decline', 'selloff', 'downgrade',
    'outflows', 'cut', 'warning', 'risk', 'fear', 'loss', 'removed', 'exclusion',
  ];
  let score = 0;
  for (const w of posWords) if (lower.includes(w)) score += 1;
  for (const w of negWords) if (lower.includes(w)) score -= 1;
  if (score > 0) return 'Positif';
  if (score < 0) return 'Negatif';
  return 'Netral';
}

function detectTickerAndCategory(
  title: string,
  platform: NewsPlatformType,
  defaultCategory: string,
): { ticker: string; category: string } {
  const upper = title.toUpperCase();
  if (upper.includes('BBCA') || upper.includes('BCA')) return { ticker: 'BBCA', category: 'BBCA' };
  if (upper.includes('BBRI') || upper.includes('BRI')) return { ticker: 'BBRI', category: 'BBRI' };
  if (upper.includes('TLKM') || upper.includes('TELKOM')) return { ticker: 'TLKM', category: 'TLKM' };
  if (platform === 'MSCI' || upper.includes('MSCI')) {
    return { ticker: 'MSCI', category: 'MSCI & Indeks' };
  }
  if (platform === 'Bloomberg Asia') {
    return { ticker: 'GLOBAL', category: 'Bloomberg Asia' };
  }
  if (
    platform === 'Bibit & Obligasi' ||
    upper.includes('OBLIGASI') ||
    upper.includes('SBN') ||
    upper.includes('ORI') ||
    upper.includes('SUKUK') ||
    upper.includes('BOND') ||
    upper.includes('TREASURY')
  ) {
    return { ticker: 'BOND', category: 'Obligasi & SBN' };
  }
  if (
    upper.includes('NVIDIA') ||
    upper.includes('NVDA') ||
    upper.includes('APPLE') ||
    upper.includes('AAPL') ||
    upper.includes('TESLA') ||
    upper.includes('S&P 500') ||
    upper.includes('NASDAQ') ||
    upper.includes('WALL STREET')
  ) {
    return { ticker: 'US', category: 'Saham Global / US' };
  }
  if (
    platform === 'CoinMarketCap' ||
    upper.includes('BITCOIN') ||
    upper.includes('BTC') ||
    upper.includes('ETHEREUM') ||
    upper.includes('KRIPTO') ||
    upper.includes('CRYPTO')
  ) {
    return { ticker: 'CRYPTO', category: 'Crypto & CoinMarket' };
  }
  if (upper.includes('BI RATE') || upper.includes('INFLASI') || upper.includes('RUPIAH') || upper.includes('THE FED')) {
    return { ticker: 'ALL', category: 'Ekonomi Indonesia' };
  }
  if (upper.includes('BANK') || upper.includes('PERBANKAN')) {
    return { ticker: 'ALL', category: 'Perbankan' };
  }
  return { ticker: 'ALL', category: defaultCategory };
}

function parseRssXml(
  xml: string,
  platform: NewsPlatformType,
  defaultCategory: string,
): LiveNewsArticle[] {
  const items: LiveNewsArticle[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = itemRegex.exec(xml)) !== null && idx < 10) {
    const block = match[1];
    const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
    const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
    const pubDateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
    const descMatch = block.match(/<description>([\s\S]*?)<\/description>/i);
    const sourceMatch = block.match(/<source[^>]*>([\s\S]*?)<\/source>/i);

    const rawTitle = titleMatch ? decodeXmlEntities(titleMatch[1]) : '';
    const rawLink = linkMatch ? decodeXmlEntities(linkMatch[1]) : '';
    if (!rawTitle || !isSafeHttpUrl(rawLink)) continue;

    const cleanTitle = rawTitle.replace(/\s+-\s+[^-]+$/, '').trim();
    const rawDesc = descMatch ? decodeXmlEntities(descMatch[1]) : '';
    const summary =
      rawDesc && rawDesc.length > 20 && rawDesc !== rawTitle
        ? rawDesc.slice(0, 210) + (rawDesc.length > 210 ? '…' : '')
        : `Berita pasar terbaru dari ${platform} mengenai ${cleanTitle}.`;

    const pubTs = pubDateMatch ? Date.parse(pubDateMatch[1]) : Date.now();
    const validTs = Number.isFinite(pubTs) ? pubTs : Date.now();
    const formattedDate =
      new Date(validTs).toLocaleString('id-ID', {
        timeZone: 'Asia/Jakarta',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }) + ' WIB';

    const sourceLabel = sourceMatch
      ? `${platform} (${decodeXmlEntities(sourceMatch[1])})`
      : platform;
    const sentiment = classifySentiment(`${cleanTitle} ${summary}`);
    const { ticker, category } = detectTickerAndCategory(
      cleanTitle,
      platform,
      defaultCategory,
    );

    const impactText =
      sentiment === 'Positif'
        ? 'Berpotensi memberi sentimen konstruktif bagi pergerakan aset terkait.'
        : sentiment === 'Negatif'
          ? 'Berpotensi meningkatkan kehati-hatian dan volatilitas jangka pendek.'
          : 'Informasi perkembangan pasar sebagai referensi pemantauan investor.';

    items.push({
      id: `live-${platform.toLowerCase().replace(/[^a-z0-9]/g, '')}-${idx}-${validTs}`,
      title: cleanTitle,
      source: sourceLabel,
      platform,
      date: formattedDate,
      publishedTs: validTs,
      category,
      ticker,
      sentiment,
      summary,
      impact: impactText,
      url: rawLink,
    });
    idx += 1;
  }

  return items;
}

async function fetchAllLiveNews(): Promise<LiveNewsArticle[]> {
  const cacheKey = 'news:all_live_v3';
  const cached = getCached<LiveNewsArticle[]>(cacheKey);
  if (cached) return cached;

  const settled = await Promise.allSettled(
    RSS_SOURCES.map(async (src) => {
      const res = await fetch(src.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; MarketIntelligenceBot/1.0)',
          Accept: 'application/rss+xml, application/xml, text/xml',
        },
        signal: AbortSignal.timeout(6500),
      });
      if (!res.ok) throw new Error(`${src.platform} HTTP ${res.status}`);
      const xml = await res.text();
      return parseRssXml(xml, src.platform, src.defaultCategory);
    }),
  );

  // Deduplicate and sort each platform bucket by newest first, then interleave round-robin
  // so Kontan.co.id, Bloomberg.com, MSCI, and CNBC Indonesia are all prominently visible at the top
  const seenTitles = new Set<string>();
  const buckets: LiveNewsArticle[][] = [];

  for (const r of settled) {
    if (r.status === 'fulfilled') {
      const uniqueBucket: LiveNewsArticle[] = [];
      for (const item of r.value) {
        const key = item.title.toLowerCase().slice(0, 60);
        if (!seenTitles.has(key)) {
          seenTitles.add(key);
          uniqueBucket.push(item);
        }
      }
      uniqueBucket.sort((a, b) => b.publishedTs - a.publishedTs);
      if (uniqueBucket.length > 0) buckets.push(uniqueBucket);
    }
  }

  const combined: LiveNewsArticle[] = [];
  const maxLen = Math.max(...buckets.map((b) => b.length), 0);
  for (let i = 0; i < maxLen; i += 1) {
    for (const bucket of buckets) {
      if (bucket[i]) combined.push(bucket[i]);
    }
  }

  setCached(cacheKey, combined, 180_000);
  return combined;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  // 1. Live Multi-Asset Snapshot (IDX Primary + 17 IDX Movers + 10 US Stocks + MSCI/Global Indices + US Treasury + 11 Sectors + Crypto)
  app.get('/api/market/live-snapshot', async (_req, res) => {
    try {
      const coreIntraday = ['^JKSE', 'BBCA.JK', 'BBRI.JK', 'TLKM.JK', 'IDR=X', '^TNX'];
      const idxMonthlySymbols = ['^JKSE', ...MOVER_META.map((m) => m.symbol)];
      const usMonthlySymbols = US_STOCK_META.map((u) => u.symbol);
      const globalMonthlySymbols = GLOBAL_INDEX_META.map((g) => g.symbol);

      const [intradayRes, idxMonthlyRes, usMonthlyRes, globalMonthlyRes, cryptoResult] =
        await Promise.all([
          Promise.allSettled(coreIntraday.map((s) => fetchYahooChart(s, '1D'))),
          Promise.allSettled(idxMonthlySymbols.map((s) => fetchYahooChart(s, '1M'))),
          Promise.allSettled(usMonthlySymbols.map((s) => fetchYahooChart(s, '1M'))),
          Promise.allSettled(globalMonthlySymbols.map((s) => fetchYahooChart(s, '1M'))),
          fetchCryptoPrices().catch(() => []),
        ]);

      const quotes1D: Record<string, ReturnType<typeof parseYahooResult>> = {};
      intradayRes.forEach((r, idx) => {
        if (r.status === 'fulfilled') quotes1D[coreIntraday[idx]] = r.value;
      });

      const monthlyMap: Record<string, ReturnType<typeof parseYahooResult>> = {};
      idxMonthlyRes.forEach((r, idx) => {
        if (r.status === 'fulfilled') monthlyMap[idxMonthlySymbols[idx]] = r.value;
      });
      usMonthlyRes.forEach((r, idx) => {
        if (r.status === 'fulfilled') monthlyMap[usMonthlySymbols[idx]] = r.value;
      });
      globalMonthlyRes.forEach((r, idx) => {
        if (r.status === 'fulfilled') monthlyMap[globalMonthlySymbols[idx]] = r.value;
      });

      const quotes: Record<string, ReturnType<typeof parseYahooResult>> = {};
      for (const sym of coreIntraday) {
        const q1d = quotes1D[sym];
        const q1m = monthlyMap[sym];
        if (q1d) {
          quotes[sym] = {
            ...q1d,
            change1WPct: q1m ? q1m.change1WPct : q1d.change1WPct,
            change1MPct: q1m ? q1m.change1MPct : q1d.change1MPct,
            avgPrice: q1m ? q1m.avgPrice : q1d.avgPrice,
            priceVsAvgPct: q1m ? q1m.priceVsAvgPct : q1d.priceVsAvgPct,
            periodHigh: q1m ? q1m.periodHigh : q1d.dayHigh,
            periodLow: q1m ? q1m.periodLow : q1d.dayLow,
            fiftyTwoWeekHigh: q1m ? q1m.fiftyTwoWeekHigh : q1d.fiftyTwoWeekHigh,
            fiftyTwoWeekLow: q1m ? q1m.fiftyTwoWeekLow : q1d.fiftyTwoWeekLow,
          };
        } else if (q1m) {
          quotes[sym] = q1m;
        }
      }

      // Live IDX Blue-Chip / LQ45 Movers (Primary Indonesia Market)
      const movers = MOVER_META.map((meta) => {
        const q1d = quotes1D[meta.symbol];
        const q1m = monthlyMap[meta.symbol];
        const src = q1d ?? q1m;
        if (!src) return null;
        return {
          symbol: meta.symbol,
          ticker: meta.ticker,
          name: meta.name,
          sector: meta.sector,
          price: src.price,
          change1D: q1d ? q1d.change : src.change1D,
          change1DPct: q1d ? q1d.changePercent : src.change1DPct,
          change1WPct: q1m ? q1m.change1WPct : src.change1WPct,
          change1MPct: q1m ? q1m.change1MPct : src.change1MPct,
          avgPrice1M: q1m ? q1m.avgPrice : src.avgPrice,
          priceVsAvgPct: q1m ? q1m.priceVsAvgPct : src.priceVsAvgPct,
          dayHigh: src.dayHigh,
          dayLow: src.dayLow,
          volume: src.volume,
          valueIdr: Math.round(src.volume * src.price),
          marketTime: src.marketTime,
        };
      }).filter((item): item is NonNullable<typeof item> => item !== null);

      // Live Global / US Stocks
      const usStocks = US_STOCK_META.map((meta) => {
        const q = monthlyMap[meta.symbol];
        if (!q) return null;
        return {
          symbol: meta.symbol,
          ticker: meta.ticker,
          name: meta.name,
          sector: meta.sector,
          exchange: meta.exchange,
          priceUsd: q.price,
          change1D: q.change1D,
          change1DPct: q.change1DPct,
          change1WPct: q.change1WPct,
          change1MPct: q.change1MPct,
          avgPrice1M: q.avgPrice,
          priceVsAvgPct: q.priceVsAvgPct,
          dayHigh: q.dayHigh,
          dayLow: q.dayLow,
          volume: q.volume,
          marketTime: q.marketTime,
        };
      }).filter((item): item is NonNullable<typeof item> => item !== null);

      // Live Global Indices, MSCI ETFs & Bond Benchmarks
      const globalIndices = GLOBAL_INDEX_META.map((meta) => {
        const q = monthlyMap[meta.symbol];
        if (!q) return null;
        return {
          symbol: meta.symbol,
          code: meta.code,
          name: meta.name,
          region: meta.region,
          category: meta.category,
          price: q.price,
          change1D: q.change1D,
          change1DPct: q.change1DPct,
          change1WPct: q.change1WPct,
          change1MPct: q.change1MPct,
          avgPrice1M: q.avgPrice,
          priceVsAvgPct: q.priceVsAvgPct,
          marketTime: q.marketTime,
        };
      }).filter((item): item is NonNullable<typeof item> => item !== null);

      // Live 11 IDX-IC Sector Performance
      const sectorPerf: Record<string, { c1d: number; c1w: number; c1m: number }> = {};
      for (const [code, proxySyms] of Object.entries(SECTOR_PROXY_MAP)) {
        const matched = proxySyms
          .map((s) => movers.find((m) => m.symbol === s))
          .filter((m): m is NonNullable<typeof m> => Boolean(m));
        if (matched.length > 0) {
          const avg = (arr: number[]) =>
            Number((arr.reduce((sum, v) => sum + v, 0) / arr.length).toFixed(2));
          sectorPerf[code] = {
            c1d: avg(matched.map((m) => m.change1DPct)),
            c1w: avg(matched.map((m) => m.change1WPct)),
            c1m: avg(matched.map((m) => m.change1MPct)),
          };
        }
      }

      const fetchedAt =
        new Date().toLocaleString('id-ID', {
          timeZone: 'Asia/Jakarta',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }) + ' WIB';

      res.json({
        status: Object.keys(quotes).length > 0 ? 'live' : 'degraded',
        fetchedAt,
        quotes,
        movers,
        usStocks,
        globalIndices,
        sectorPerf,
        crypto: cryptoResult,
      });
    } catch {
      res.status(502).json({
        status: 'error',
        message: 'Gagal memuat data pasar real-time sementara waktu.',
      });
    }
  });

  // 2. Live Chart Series for any allowlisted IDX, US, MSCI, or Bond symbol & range
  app.get('/api/market/chart', async (req, res) => {
    const rawSymbols = typeof req.query.symbols === 'string' ? req.query.symbols : '^JKSE';
    const rawRange = typeof req.query.range === 'string' ? req.query.range.toUpperCase() : '1D';

    if (!(rawRange in RANGE_CONFIG)) {
      res.status(400).json({ error: 'Rentang waktu tidak valid.' });
      return;
    }

    const requestedSymbols = rawSymbols
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s in ALLOWED_SYMBOLS)
      .slice(0, 6);

    if (requestedSymbols.length === 0) {
      res.status(400).json({ error: 'Simbol saham/indeks tidak valid.' });
      return;
    }

    const rangeKey = rawRange as RangeKey;
    const settled = await Promise.allSettled(
      requestedSymbols.map((sym) => fetchYahooChart(sym, rangeKey)),
    );

    const series: Record<string, ReturnType<typeof parseYahooResult>> = {};
    settled.forEach((r, idx) => {
      if (r.status === 'fulfilled') {
        series[requestedSymbols[idx]] = r.value;
      }
    });

    res.json({
      range: rangeKey,
      series,
      fetchedAt:
        new Date().toLocaleString('id-ID', {
          timeZone: 'Asia/Jakarta',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }) + ' WIB',
    });
  });

  // 3. Live Market News Feed (CNBC, Kontan, Stockbit, Bloomberg Asia, MSCI, Bibit & Obligasi, TradingView, CoinMarketCap)
  app.get('/api/news/live', async (req, res) => {
    try {
      const sourceParam = typeof req.query.source === 'string' ? req.query.source : 'ALL';
      const allowedPlatforms = new Set([
        'ALL',
        'CNBC Indonesia',
        'Kontan',
        'Stockbit',
        'Bloomberg Asia',
        'MSCI',
        'Bibit & Obligasi',
        'TradingView',
        'CoinMarketCap',
      ]);

      const safeSource = allowedPlatforms.has(sourceParam) ? sourceParam : 'ALL';
      const allArticles = await fetchAllLiveNews();
      const filtered =
        safeSource === 'ALL'
          ? allArticles
          : allArticles.filter((a) => a.platform === safeSource);

      const counts: Record<string, number> = {
        'CNBC Indonesia': 0,
        Kontan: 0,
        Stockbit: 0,
        'Bloomberg Asia': 0,
        MSCI: 0,
        'Bibit & Obligasi': 0,
        TradingView: 0,
        CoinMarketCap: 0,
      };
      for (const a of allArticles) {
        counts[a.platform] = (counts[a.platform] ?? 0) + 1;
      }

      res.json({
        status: allArticles.length > 0 ? 'live' : 'empty',
        fetchedAt:
          new Date().toLocaleString('id-ID', {
            timeZone: 'Asia/Jakarta',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }) + ' WIB',
        counts,
        articles: filtered.slice(0, 65),
      });
    } catch {
      res.status(502).json({
        status: 'error',
        articles: [],
        counts: {},
      });
    }
  });

  // Frontend serving: Vite middleware in dev, dist/ static in prod
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
