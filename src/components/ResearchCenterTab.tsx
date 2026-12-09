import React from 'react';
import {
  Bookmark,
  Copy,
  Info,
  Microscope,
  Search,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import {
  DashboardData,
  ResearchBrief,
  ResearchHistoryItem,
} from '../data/dashboardData';

interface ResearchCenterTabProps {
  data: DashboardData;
  query: string;
  onQueryChange: (q: string) => void;
  tickerContext: string;
  onTickerContextChange: (val: string) => void;
  periodContext: string;
  onPeriodContextChange: (val: string) => void;
  activeCategory: string;
  onCategoryChange: (cat: string) => void;
  currentBrief: ResearchBrief;
  customDisplay: { topic: string; date: string; notes: string } | null;
  history: ResearchHistoryItem[];
  onExecuteResearch: (customQuery?: string) => void;
  onCopyPrompt: () => void;
  onOpenGeminiModal: () => void;
  onSaveToHistory: () => void;
  onLoadHistoryItem: (item: ResearchHistoryItem) => void;
  onDeleteHistoryItem: (id: string) => void;
}

export const ResearchCenterTab: React.FC<ResearchCenterTabProps> = ({
  data,
  query,
  onQueryChange,
  tickerContext,
  onTickerContextChange,
  periodContext,
  onPeriodContextChange,
  activeCategory,
  onCategoryChange,
  currentBrief,
  customDisplay,
  history,
  onExecuteResearch,
  onCopyPrompt,
  onOpenGeminiModal,
  onSaveToHistory,
  onLoadHistoryItem,
  onDeleteHistoryItem,
}) => {
  const handlePresetClick = (q: string) => {
    onQueryChange(q);
    if (q.includes('BBCA')) onTickerContextChange('BBCA');
    else if (q.includes('BBRI')) onTickerContextChange('BBRI');
    else if (q.includes('TLKM') || q.includes('Telkomsel')) onTickerContextChange('TLKM');
    else onTickerContextChange('IHSG / Pasar Umum');
    onExecuteResearch(q);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-[#1E2D45]/80">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Microscope className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              Research Center — Penelusuran Topik &amp; Integrasi Gemini Deep Research
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Ajukan pertanyaan riset, hasilkan analisis terstruktur 8 bagian dari basis data terverifikasi, atau susun prompt Deep Research untuk Gemini.
          </p>
        </div>
      </div>

      {/* A. SEARCH & RESEARCH INPUT + B. 10 CATEGORIES */}
      <div className="glass-panel rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onExecuteResearch();
              }}
              placeholder="Apa yang ingin kamu riset hari ini?"
              className="w-full bg-slate-50 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] focus:border-emerald-500 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap sm:flex-nowrap gap-2">
            <select
              value={tickerContext}
              onChange={(e) => onTickerContextChange(e.target.value)}
              className="bg-slate-100/80 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] rounded-xl px-3 py-2.5 text-xs text-slate-700 dark:text-slate-200 font-mono-num"
            >
              <option value="IHSG / Pasar Umum">Emiten: Umum (IHSG)</option>
              <option value="BBCA">Emiten: BBCA</option>
              <option value="BBRI">Emiten: BBRI</option>
              <option value="TLKM">Emiten: TLKM</option>
            </select>
            <select
              value={periodContext}
              onChange={(e) => onPeriodContextChange(e.target.value)}
              className="bg-slate-100/80 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] rounded-xl px-3 py-2.5 text-xs text-slate-700 dark:text-slate-200 font-mono-num"
            >
              <option value="30 Hari Terakhir">Periode: 30 Hari</option>
              <option value="1 Minggu Terakhir">Periode: 1 Minggu</option>
              <option value="3-6 Bulan (Menengah)">Periode: 3–6 Bulan</option>
              <option value="1 Tahun (YTD/YoY)">Periode: 1 Tahun</option>
            </select>
            <button
              onClick={() => onExecuteResearch()}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white dark:text-slate-950 font-bold text-xs transition flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Analisis Riset</span>
            </button>
          </div>
        </div>

        {/* B. 10 Quick Research Categories */}
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            B. Kategori Riset Cepat:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {data.researchCategories.map((c) => (
              <button
                key={c}
                onClick={() => onCategoryChange(c)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer ${
                  activeCategory === c
                    ? 'bg-emerald-500 text-white dark:text-slate-950 font-bold'
                    : 'bg-slate-100/80 dark:bg-[#0A1120] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-[#1E2D45]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Example Questions */}
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            Contoh Pertanyaan Riset (Klik untuk langsung menganalisis):
          </div>
          <div className="flex flex-wrap gap-1.5">
            {data.presetQuestions.map((q) => (
              <button
                key={q}
                onClick={() => handlePresetClick(q)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-50/85 dark:bg-[#0A1120] hover:bg-slate-100 dark:hover:bg-[#16233D] text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 border border-slate-200 dark:border-[#1E2D45] text-[11px] text-left transition cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* D. Gemini Deep Research Action Buttons */}
        <div className="pt-3 border-t border-slate-200 dark:border-[#1E2D45] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Gunakan tombol di samping untuk menyalin prompt terstruktur dan menjalankan{' '}
              <strong>Deep Research</strong> di tab Gemini Anda, lalu simpan ringkasannya ke riwayat dashboard.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={onCopyPrompt}
              className="px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-[#162138] hover:bg-slate-200/80 dark:hover:bg-[#1E2E4E] text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-[#243452] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Salin Prompt Riset</span>
            </button>
            <button
              onClick={onOpenGeminiModal}
              className="px-3.5 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-sky-500/20 transition cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Riset Topik Ini dengan Gemini</span>
            </button>
          </div>
        </div>
      </div>

      {/* C. STRUCTURED 8-PART RESEARCH OUTPUT & HISTORY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Main 8-Section Output (8 cols) */}
        <div className="lg:col-span-8 glass-panel rounded-xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-200 dark:border-[#1E2D45]">
            <div>
              <span className="text-[10px] font-mono-num px-2 py-0.5 rounded bg-emerald-50/80 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                STRUCTURED RESEARCH BRIEF
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                {customDisplay ? customDisplay.topic : currentBrief.title}
              </h3>
            </div>
            {!customDisplay && (
              <button
                onClick={onSaveToHistory}
                className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 text-xs font-semibold transition flex items-center gap-1.5 self-start sm:self-auto cursor-pointer shrink-0"
              >
                <Bookmark className="w-3.5 h-3.5" />
                Simpan ke Riwayat
              </button>
            )}
          </div>

          {customDisplay ? (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  Hasil Riset Eksternal (Gemini Deep Research)
                </span>
                <span className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400">
                  {customDisplay.date}
                </span>
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                {customDisplay.notes}
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-xs leading-relaxed">
              <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-500/30">
                <div className="font-bold text-emerald-600 dark:text-emerald-400 mb-1">1. Jawaban Singkat</div>
                <p className="text-slate-700 dark:text-slate-200">{currentBrief.s1}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                <div className="font-bold text-slate-900 dark:text-white mb-1">
                  2. Fakta dan Data Terbaru{' '}
                  <span className="text-[10px] font-mono-num text-emerald-600 dark:text-emerald-400">[FAKTA]</span>
                </div>
                <p className="font-mono-num text-[11px] text-slate-600 dark:text-slate-300">{currentBrief.s2}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                <div className="font-bold text-slate-900 dark:text-white mb-1">
                  3. Perkembangan atau Berita Terkait
                </div>
                <p className="text-slate-600 dark:text-slate-300">{currentBrief.s3}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                <div className="font-bold text-purple-700 dark:text-purple-300 mb-1">
                  4. Analisis Dampak terhadap Pasar atau Emiten{' '}
                  <span className="text-[10px] font-mono-num">[ANALISIS]</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300">{currentBrief.s4}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/25">
                  <div className="font-bold text-emerald-600 dark:text-emerald-400 mb-1.5">5. Faktor Positif</div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                    {currentBrief.s5.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-3.5 rounded-xl bg-rose-500/5 border border-rose-500/25">
                  <div className="font-bold text-rose-600 dark:text-rose-400 mb-1.5">
                    6. Risiko atau Faktor Negatif
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                    {currentBrief.s6.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45]">
                <div className="font-bold text-amber-600 dark:text-amber-400 mb-1">7. Kesimpulan Objektif</div>
                <p className="text-slate-700 dark:text-slate-200">{currentBrief.s7}</p>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                <span>8. Sumber &amp; Tautan Terverifikasi:</span>
                <div className="flex flex-wrap gap-3">
                  {currentBrief.s8.map((l) => (
                    <a
                      key={l.name}
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      {l.name} ↗
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Research History Sidebar (4 cols) */}
        <div className="lg:col-span-4 glass-panel rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Riwayat Penelusuran Riset
              </h3>
              <button
                onClick={onOpenGeminiModal}
                className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline font-medium cursor-pointer"
              >
                + Tambah Hasil Gemini
              </button>
            </div>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mb-3">
              Tersimpan secara lokal di browser Anda (localStorage).
            </p>
            <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
              {history.length === 0 ? (
                <div className="text-xs text-slate-400 dark:text-slate-500 py-4 text-center">
                  Belum ada riwayat riset tersimpan.
                </div>
              ) : (
                history.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] hover:border-emerald-500/40 transition group"
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono-num text-slate-500 dark:text-slate-400 mb-1">
                      <span className={item.isCustom ? 'text-emerald-600 dark:text-emerald-400' : 'text-emerald-600 dark:text-emerald-400'}>
                        {item.category}
                      </span>
                      <button
                        onClick={() => onDeleteHistoryItem(item.id)}
                        className="text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:text-rose-400 cursor-pointer"
                        title="Hapus"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                    <div
                      onClick={() => onLoadHistoryItem(item)}
                      className="cursor-pointer text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 leading-snug"
                    >
                      {item.topic}
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono-num text-slate-400 dark:text-slate-500 mt-1.5">
                      <span>{item.ticker}</span>
                      <span>{item.date}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
