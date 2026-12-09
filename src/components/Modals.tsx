import React, { useState } from 'react';
import { Copy, ExternalLink, RefreshCw, Wand2, X } from 'lucide-react';

const UPDATE_PROMPT_TEMPLATE =
  'Lakukan riset pasar modal Indonesia terbaru hari ini dari sumber resmi IDX, Bank Indonesia, BPS, dan keterbukaan informasi emiten. Berikan data terbaru untuk: IHSG, USD/IDR, BI Rate, Inflasi YoY, Yield SBN 10Y, Net Foreign Flow, serta harga & berita terbaru BBCA, BBRI, dan TLKM dalam format JSON terstruktur.';

interface UpdateDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCopyPrompt: (text: string) => void;
  onApplyUpdate: (payload: { ihsg?: string; usdidr?: string; biRate?: string }) => void;
  onResetDefault: () => void;
  onNotify: (msg: string) => void;
}

export const UpdateDataModal: React.FC<UpdateDataModalProps> = ({
  isOpen,
  onClose,
  onCopyPrompt,
  onApplyUpdate,
  onResetDefault,
  onNotify,
}) => {
  const [quickIhsg, setQuickIhsg] = useState('');
  const [quickUsd, setQuickUsd] = useState('');
  const [jsonInput, setJsonInput] = useState('');

  if (!isOpen) return null;

  const handleApply = () => {
    let parsed: { ihsg?: string; usdidr?: string; biRate?: string } = {};
    if (jsonInput.trim()) {
      try {
        parsed = JSON.parse(jsonInput.trim());
      } catch {
        onNotify('Format JSON tidak valid. Periksa tanda kutip dan kurung kurawal.');
        return;
      }
    }

    onApplyUpdate({
      ihsg: parsed.ihsg || quickIhsg.trim() || undefined,
      usdidr: parsed.usdidr || quickUsd.trim() || undefined,
      biRate: parsed.biRate || undefined,
    });
    setQuickIhsg('');
    setQuickUsd('');
    setJsonInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#0E1629] border border-slate-200 dark:border-[#243452] rounded-2xl max-w-2xl w-full p-5 sm:p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-[#1E2D45] pb-3">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Sistem Pembaruan Data Dashboard</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
          <strong>Transparansi Konektivitas:</strong> Aplikasi web mandiri ini tidak melakukan scraping otomatis ke IDX, Bloomberg, atau TradingView. Untuk memperbarui data dengan hasil riset terbaru dari Gemini:
          <ol className="list-decimal pl-4 mt-1 space-y-1 text-slate-600 dark:text-slate-300">
            <li>
              Salin <strong>Prompt Pembaruan Data</strong> di bawah dan jalankan di Gemini Deep Research.
            </li>
            <li>
              Tempelkan (paste) ringkasan/angka terbaru atau JSON hasil riset ke kolom pembaruan di bawah ini.
            </li>
          </ol>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Langkah 1: Salin Prompt Update untuk Gemini
            </label>
            <button
              onClick={() => onCopyPrompt(UPDATE_PROMPT_TEMPLATE)}
              className="px-2.5 py-1 rounded bg-emerald-50 dark:bg-emerald-500/20 hover:bg-emerald-100 dark:hover:bg-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Copy className="w-3 h-3" />
              Salin Prompt Update
            </button>
          </div>
          <textarea
            readOnly
            rows={3}
            value={UPDATE_PROMPT_TEMPLATE}
            className="w-full bg-slate-50 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] rounded-lg p-2.5 text-[11px] font-mono-num text-slate-500 dark:text-slate-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Update Cepat Level IHSG
            </label>
            <input
              type="text"
              value={quickIhsg}
              onChange={(e) => setQuickIhsg(e.target.value)}
              placeholder="Contoh: 7.310,25"
              className="w-full bg-slate-50 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] rounded-lg px-3 py-2 text-xs font-mono-num text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Update Cepat Kurs USD/IDR
            </label>
            <input
              type="text"
              value={quickUsd}
              onChange={(e) => setQuickUsd(e.target.value)}
              placeholder="Contoh: Rp15.890"
              className="w-full bg-slate-50 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] rounded-lg px-3 py-2 text-xs font-mono-num text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Atau Tempel JSON Pembaruan Lanjutan (Opsional)
          </label>
          <textarea
            rows={3}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder='{"ihsg": "7.310,25", "usdidr": "Rp15.890", "biRate": "6,00%"}'
            className="w-full bg-slate-50 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] rounded-lg p-2.5 text-xs font-mono-num text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-[#1E2D45]">
          <button
            onClick={onResetDefault}
            className="px-3 py-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-400 text-xs font-semibold cursor-pointer"
          >
            Reset ke Data Default
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-[#162138] text-slate-600 dark:text-slate-300 text-xs font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              onClick={handleApply}
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white dark:text-slate-950 text-xs font-bold cursor-pointer"
            >
              Terapkan Pembaruan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface GeminiWorkflowModalProps {
  isOpen: boolean;
  promptText: string;
  initialTopic: string;
  onClose: () => void;
  onSaveCustomEntry: (topic: string, notes: string) => void;
  onNotify: (msg: string) => void;
}

export const GeminiWorkflowModal: React.FC<GeminiWorkflowModalProps> = ({
  isOpen,
  promptText,
  initialTopic,
  onClose,
  onSaveCustomEntry,
  onNotify,
}) => {
  const [topic, setTopic] = useState(initialTopic);
  const [notes, setNotes] = useState('');

  React.useEffect(() => {
    if (isOpen) {
      setTopic(initialTopic);
    }
  }, [isOpen, initialTopic]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!topic.trim() || !notes.trim()) {
      onNotify('Isi judul topik dan ringkasan hasil riset terlebih dahulu.');
      return;
    }
    onSaveCustomEntry(topic.trim(), notes.trim());
    setNotes('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#0E1629] border border-slate-200 dark:border-[#243452] rounded-2xl max-w-2xl w-full p-5 sm:p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-[#1E2D45] pb-3">
          <div className="flex items-center gap-2">
            <Wand2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Alur Kerja Gemini Deep Research</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-500/30 text-xs text-slate-700 dark:text-slate-200 space-y-2">
          <p>
            <strong className="text-emerald-600 dark:text-emerald-400">
              Prompt riset telah otomatis disalin ke clipboard Anda!
            </strong>
          </p>
          <p className="text-slate-600 dark:text-slate-300">
            Silakan tempelkan (Ctrl+V / Cmd+V) prompt tersebut pada percakapan{' '}
            <strong>Gemini Deep Research</strong> untuk memperoleh penelusuran web mendalam terbaru, lalu simpan ringkasannya di bawah agar tercatat di Research History dashboard.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Preview Prompt yang Disalin:
          </label>
          <textarea
            readOnly
            rows={4}
            value={promptText}
            className="w-full bg-slate-50 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] rounded-lg p-2.5 text-[11px] font-mono-num text-slate-600 dark:text-slate-300"
          />
        </div>

        <div className="border-t border-slate-200 dark:border-[#1E2D45] pt-3 space-y-3">
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            Simpan Hasil Riset Baru dari Gemini ke Dashboard:
          </div>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Judul Topik Riset..."
            className="w-full bg-slate-50 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
          />
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Tempelkan ringkasan jawaban singkat & fakta utama dari Gemini di sini..."
            className="w-full bg-slate-50 dark:bg-[#0A1120] border border-slate-200 dark:border-[#243452] rounded-lg p-2.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-[#1E2D45]">
          <a
            href="https://gemini.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <span>Buka Gemini di Tab Baru</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-[#162138] text-slate-600 dark:text-slate-300 text-xs font-semibold cursor-pointer"
            >
              Tutup
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white dark:text-slate-950 text-xs font-bold cursor-pointer"
            >
              Simpan ke Riwayat Riset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
