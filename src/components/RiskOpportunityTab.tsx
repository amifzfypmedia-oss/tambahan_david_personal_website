import React from 'react';
import { AlertTriangle, TrendingUp } from 'lucide-react';
import { DashboardData } from '../data/dashboardData';

interface RiskOpportunityTabProps {
  data: DashboardData;
}

export const RiskOpportunityTab: React.FC<RiskOpportunityTabProps> = ({ data }) => {
  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-[#1E2D45]/80">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Risk &amp; Opportunity Matrix — Pemetaan Skenario
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Identifikasi peluang katalis, faktor risiko utama, dan perbandingan objektif skenario Bullish vs Bearish (bukan rekomendasi transaksi).
          </p>
        </div>
      </div>

      {/* A. OPPORTUNITY MONITOR & B. RISK MONITOR */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              <span>A. Opportunity Monitor (Katalis &amp; Peluang)</span>
            </h3>
            <span className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400">5 Area Utama</span>
          </div>
          <div className="space-y-3">
            {data.opportunities.map((o, i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20"
              >
                <div className="text-[10px] font-mono-num uppercase text-emerald-600 dark:text-emerald-400 font-bold mb-0.5">
                  {o.area}
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mb-1">{o.title}</div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">{o.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-rose-600 dark:text-rose-400 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              <span>B. Risk Monitor (Faktor Risiko Pasar &amp; Emiten)</span>
            </h3>
            <span className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400">10 Risiko Terpantau</span>
          </div>
          <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
            {data.risks.map((r, i) => {
              const badge =
                r.severity === 'TINGGI'
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
                  : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30';
              return (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-slate-50/85 dark:bg-[#0A1120] border border-slate-200 dark:border-[#1E2D45] flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span
                        className={`text-[9px] font-mono-num font-bold px-1.5 py-0.5 rounded border ${badge}`}
                      >
                        RISIKO {r.severity}
                      </span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{r.title}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{r.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* C. BULLISH VS BEARISH SCENARIO MATRIX */}
      <div className="glass-panel rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              C. Matriks Skenario Dua Sisi: Bullish vs Bearish
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pemetaan faktor pendukung dan pemberat untuk 9 dimensi utama tanpa memberikan rekomendasi beli, jual, atau tahan.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100/80 dark:bg-[#0A1120] text-slate-600 dark:text-slate-300 font-mono-num text-[11px] uppercase border-y border-slate-200 dark:border-[#1E2D45]">
              <tr>
                <th className="px-4 py-3 w-40">Faktor / Emiten</th>
                <th className="px-4 py-3 text-emerald-600 dark:text-emerald-400">Skenario Bullish (Katalis Positif)</th>
                <th className="px-4 py-3 text-rose-600 dark:text-rose-400">Skenario Bearish (Faktor Risiko)</th>
                <th className="px-4 py-3 w-52">Indikator Kunci Dipantau</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#1E2D45]/80">
              {data.bullBearMatrix.map((row) => (
                <tr key={row.factor} className="hover:bg-slate-50 dark:hover:bg-[#131F36] align-top">
                  <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{row.factor}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300 bg-emerald-500/[0.03]">{row.bullish}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300 bg-rose-500/[0.03]">{row.bearish}</td>
                  <td className="px-4 py-3 font-mono-num text-[11px] text-emerald-600 dark:text-emerald-400">
                    {row.indicators}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
