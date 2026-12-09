import React, { useMemo, useState } from 'react';
import { Radio } from 'lucide-react';
import { DashboardData, NewsItem } from '../data/dashboardData';

interface EconomicMonitorTabProps {
  data: DashboardData;
  liveNews?: NewsItem[];
}

const ECON_CATEGORIES = [
  'ALL',
  'Kebijakan Bank Indonesia',
  'Inflasi dan Daya Beli',
  'Nilai Tukar Rupiah',
  'Kebijakan Pemerintah',
  'Kondisi Ekonomi Global',
  'Kebijakan The Fed dan bank sentral utama',
];

const LIVE_ECON_SOURCES = [
  { id: 'ALL', label: 'Semua Sumber' },
  { id: 'Kontan', label: 'Kontan.co.id' },
  { id: 'Bloomberg Asia', label: 'Bloomberg.com' },
  { id: 'MSCI', label: 'MSCI' },
  { id: 'CNBC Indonesia', label: 'CNBC Indonesia' },
] as const;

export const EconomicMonitorTab: React.FC<EconomicMonitorTabProps> = ({
  data,
  liveNews = [],
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [liveSource, setLiveSource] = useState<(typeof LIVE_ECON_SOURCES)[number]['id']>('ALL');

  const filteredNews =
    activeCategory === 'ALL'
      ? data.economicNews
      : data.economicNews.filter((n) => n.category === activeCategory);

  const liveEconArticles = useMemo(() => {
    const allowed = new Set(['Kontan', 'Bloomberg Asia', 'MSCI', 'CNBC Indonesia', 'Bibit & Obligasi']);
    const pool = liveNews.filter((n) => (n.platform ? allowed.has(n.platform) : false));
    if (liveSource !== 'ALL') {
      return pool.filter((n) => n.platform === liveSource).slice(0, 9);
    }
    // Interleave Kontan.co.id, Bloomberg.com, MSCI, CNBC evenly
    const order = ['Kontan', 'Bloomberg Asia', 'MSCI', 'CNBC Indonesia'];
    const result: NewsItem[] = [];
    const used = new Set<string>();
    for (let round = 0; round < 3; round += 1) {
      for (const src of order) {
        const match = pool.find((n) => n.platform === src && !used.has(n.id));
        if (match) {
          result.push(match);
          used.add(match.id);
        }
      }
    }
    return result.slice(0, 9);
  }, [liveNews, liveSource]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-[#1E2D45]/80">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Economic Monitor — Makroekonomi &amp; Kebijakan Moneter
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Indikator makroekonomi resmi Bank Indonesia, BPS, dan Kementerian Keuangan beserta dampaknya terhadap pasar modal.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <a
            href="https://www.bi.go.id"
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1 rounded bg-slate-100 dark:bg-[#162138] hover:bg-slate-200/80 dark:hover:bg-[#1E2E4E] text-emerald-600 dark:text-emerald-400 border border-slate-200 dark:border-[#243452]"
          >
            Portal BI ↗
          </a>
          <a
            href="https://www.bps.go.id"
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1 rounded bg-slate-100 dark:bg-[#162138] hover:bg-slate-200/80 dark:hover:bg-[#1E2E4E] text-emerald-600 dark:text-emerald-400 border border-slate-200 dark:border-[#243452]"
          >
            BPS ↗
          </a>
          <a
            href="https://investasi.kontan.co.id"
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1 rounded bg-slate-100 dark:bg-[#162138] hover:bg-slate-200/80 dark:hover:bg-[#1E2E4E] text-emerald-600 dark:text-emerald-400 border border-slate-200 dark:border-[#243452]"
          >
            Kontan.co.id ↗
          </a>
          <a
            href="https://www.bloomberg.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1 rounded bg-slate-100 dark:bg-[#162138] hover:bg-slate-200/80 dark:hover:bg-[#1E2E4E] text-amber-600 dark:text-amber-400 border border-slate-200 dark:border-[#243452]"
          >
            Bloomberg.com ↗
          </a>
          <a
            href="https://www.msci.com/indexes"
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1 rounded bg-slate-100 dark:bg-[#162138] hover:bg-slate-200/80 dark:hover:bg-[#1E2E4E] text-teal-700 dark:text-teal-300 border border-slate-200 dark:border-[#243452]"
          >
            MSCI ↗
          </a>
        </div>
      </div>

      {/* A. ECONOMIC INDICATORS TABLE */}
      <div className="glass-panel rounded-xl p-5">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3">
          A. Tabel Indikator Makroekonomi Indonesia
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100/80 dark:bg-[#0A1120] text-slate-500 dark:text-slate-400 font-mono-num text-[11px] uppercase border-y border-slate-200 dark:border-[#1E2D45]">
              <tr>
                <th className="px-4 py-3">Indikator</th>
                <th className="px-4 py-3 text-right">Data Terbaru</th>
                <th className="px-4 py-3 text-right">Sebelumnya</th>
                <th className="px-4 py-3 text-right">Perubahan</th>
                <th className="px-4 py-3">Tanggal / Periode</th>
                <th className="px-4 py-3">Sumber</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#1E2D45]/80">
              {data.macroIndicators.map((m) => {
                const chColor =
                  m.dir === 'up'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : m.dir === 'down'
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-amber-600 dark:text-amber-400';
                return (
                  <tr key={m.name} className="hover:bg-slate-50 dark:hover:bg-[#131F36]">
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{m.name}</td>
                    <td className="px-4 py-3 text-right font-mono-num font-bold text-slate-900 dark:text-white">
                      {m.latest}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num text-slate-500 dark:text-slate-400">{m.prev}</td>
                    <td className={`px-4 py-3 text-right font-mono-num font-semibold ${chColor}`}>
                      {m.change}
                    </td>
                    <td className="px-4 py-3 font-mono-num text-slate-600 dark:text-slate-300">{m.date}</td>
                    <td className="px-4 py-3">
                      <a
                        href={m.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-600 dark:text-emerald-400 hover:underline"
                      >
                        {m.source} ↗
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[10px] font-mono-num px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                        {m.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* LIVE BERITA EKONOMI & PASAR GLOBAL (KONTAN.CO.ID, BLOOMBERG.COM, MSCI, CNBC) */}
      {liveEconArticles.length > 0 && (
        <div className="glass-panel rounded-xl p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                <span>Berita Live Ekonomi &amp; Pasar Global</span>
                <span className="text-[10px] font-mono-num px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 inline-flex items-center gap-1">
                  <Radio className="w-3 h-3 status-dot" />
                  KONTAN · BLOOMBERG · MSCI · CNBC
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Berita ekonomi domestik dan internasional terbaru secara real-time dari Kontan.co.id, Bloomberg.com, MSCI, dan CNBC Indonesia.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {LIVE_ECON_SOURCES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setLiveSource(s.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer ${
                    liveSource === s.id
                      ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                      : 'bg-slate-100/80 dark:bg-[#0A1120] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-[#1E2D45]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {liveEconArticles.map((n) => {
              const displayPlatform =
                n.platform === 'Kontan'
                  ? 'Kontan.co.id'
                  : n.platform === 'Bloomberg Asia'
                    ? 'Bloomberg.com'
                    : n.platform || n.source;
              const badgeCls =
                n.platform === 'Kontan'
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                  : n.platform === 'Bloomberg Asia'
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
                    : n.platform === 'MSCI'
                      ? 'bg-emerald-50/80 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                      : 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30';
              return (
                <a
                  key={n.id}
                  href={n.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-xl bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] hover:border-emerald-500/50 flex flex-col justify-between space-y-2.5 transition group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span
                        className={`text-[10px] font-mono-num font-bold px-2 py-0.5 rounded border ${badgeCls}`}
                      >
                        {displayPlatform}
                      </span>
                      <span className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400">{n.date}</span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 leading-snug line-clamp-2">
                      {n.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{n.summary}</p>
                  </div>
                  <div className="pt-2 border-t border-slate-200/80 dark:border-[#1E2D45]/80 flex items-center justify-between text-[10px] font-mono-num">
                    <span className="text-slate-500 dark:text-slate-400 truncate max-w-[180px]">{n.source}</span>
                    <span className="text-emerald-600 dark:text-emerald-400 shrink-0">Baca ↗</span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      )}

      {/* B. ECONOMIC NEWS BY 6 CATEGORIES */}
      <div className="glass-panel rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">B. Berita &amp; Analisis Makroekonomi</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Filter berdasarkan topik kebijakan moneter, inflasi, rupiah, fiskal, dan bank sentral global.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ECON_CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setActiveCategory(c)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer ${
                  activeCategory === c
                    ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                    : 'bg-slate-100/80 dark:bg-[#0A1120] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-[#1E2D45]'
                }`}
              >
                {c === 'ALL' ? 'Semua Topik' : c}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNews.map((n, i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50/80 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                    {n.category}
                  </span>
                  <span className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400">{n.date}</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">{n.title}</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-2.5">{n.summary}</p>
                <div className="space-y-1.5 text-[11px] bg-slate-50/95 dark:bg-[#0A1120] p-3 rounded-lg border border-slate-200/80 dark:border-[#1E2D45]/80">
                  <div>
                    <span className="text-emerald-600 dark:text-emerald-400 font-mono-num font-bold">[FAKTA]</span>{' '}
                    <span className="text-slate-600 dark:text-slate-300">{n.fact}</span>
                  </div>
                  <div>
                    <span className="text-emerald-600 dark:text-emerald-400 font-mono-num font-bold">[DAMPAK RI]</span>{' '}
                    <span className="text-slate-600 dark:text-slate-300">{n.impactId}</span>
                  </div>
                  <div>
                    <span className="text-amber-600 dark:text-amber-400 font-mono-num font-bold">[DAMPAK IHSG]</span>{' '}
                    <span className="text-slate-600 dark:text-slate-300">{n.impactStock}</span>
                  </div>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-[#1E2D45] flex items-center justify-between text-[11px] font-mono-num">
                <span className="text-slate-400 dark:text-slate-500">Sumber Resmi:</span>
                <a
                  href={n.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  {n.source} ↗
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* C. ECONOMIC CALENDAR */}
      <div className="glass-panel rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">C. Kalender Agenda Ekonomi Mendatang</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Jadwal rilis data makroekonomi domestik &amp; global. Tanggal yang belum dikonfirmasi resmi ditandai sebagai{' '}
              <span className="text-amber-600 dark:text-amber-400 font-semibold">TENTATIVE</span>.
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100/80 dark:bg-[#0A1120] text-slate-500 dark:text-slate-400 font-mono-num text-[11px] uppercase border-y border-slate-200 dark:border-[#1E2D45]">
              <tr>
                <th className="px-4 py-2.5">Tanggal / Status</th>
                <th className="px-4 py-2.5">Agenda Ekonomi</th>
                <th className="px-4 py-2.5">Institusi</th>
                <th className="px-4 py-2.5">Tingkat Kepentingan</th>
                <th className="px-4 py-2.5">Potensi Dampak Pasar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#1E2D45]/80">
              {data.economicCalendar.map((ev, i) => (
                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-[#131F36]">
                  <td className="px-4 py-3 font-mono-num">
                    <div className="text-slate-700 dark:text-slate-200 font-semibold">{ev.date}</div>
                    <span
                      className={`inline-block mt-1 text-[9px] px-1.5 py-0.5 rounded ${
                        ev.confirmed
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {ev.confirmed ? 'TERKONFIRMASI' : 'TENTATIVE / JADWAL RUTIN'}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{ev.agenda}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{ev.inst}</td>
                  <td className="px-4 py-3 font-mono-num">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        ev.importance === 'TINGGI'
                          ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                          : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      {ev.importance}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{ev.impact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
