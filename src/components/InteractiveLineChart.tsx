import React, { useEffect, useId, useRef, useState } from 'react';

export interface ChartDataset {
  name: string;
  values: number[];
  color: string;
}

interface InteractiveLineChartProps {
  labels: string[];
  datasets: ChartDataset[];
  isPercent?: boolean;
  isLive?: boolean;
  isLoading?: boolean;
}

interface HoverState {
  idx: number;
  label: string;
  left: number;
  top: number;
}

export const InteractiveLineChart: React.FC<InteractiveLineChartProps> = ({
  labels,
  datasets,
  isPercent = false,
  isLive = false,
  isLoading = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 800, height: 240 });
  const [hover, setHover] = useState<HoverState | null>(null);
  const gradId = useId().replace(/:/g, '');

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({
          width: Math.max(rect.width - 24, 240),
          height: Math.max(rect.height - 24, 160),
        });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const padL = 58;
  const padR = 20;
  const padT = 16;
  const padB = 28;
  const plotW = Math.max(size.width - padL - padR, 100);
  const plotH = Math.max(size.height - padT - padB, 80);

  const allVals: number[] = [];
  datasets.forEach((d) => allVals.push(...d.values));

  let minV = allVals.length ? Math.min(...allVals) : 0;
  let maxV = allVals.length ? Math.max(...allVals) : 1;
  if (minV === maxV) {
    minV -= 1;
    maxV += 1;
  }
  const marginV = (maxV - minV) * 0.12;
  minV -= marginV;
  maxV += marginV;

  const getX = (idx: number) =>
    padL + (idx / Math.max(labels.length - 1, 1)) * plotW;
  const getY = (val: number) =>
    padT + plotH - ((val - minV) / (maxV - minV)) * plotH;

  const colW = plotW / Math.max(labels.length, 1);

  // Thin out X-axis labels cleanly when intraday/5D series has many points
  const maxVisibleTicks = size.width < 500 ? 4 : 7;
  const tickStep = Math.max(1, Math.ceil(labels.length / maxVisibleTicks));
  const isDense = labels.length > 18;

  const handleMouseMove = (
    evt: React.MouseEvent<SVGRectElement>,
    idx: number,
    label: string,
  ) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const left = Math.min(Math.max(evt.clientX - rect.left + 12, 10), rect.width - 175);
    const top = Math.max(evt.clientY - rect.top - 52, 10);
    setHover({ idx, label, left, top });
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-72 bg-slate-50/80 dark:bg-[#0A1120] rounded-2xl border border-slate-200/80 dark:border-[#1C2A42] p-3 select-none"
    >
      {isLoading && (
        <div className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-white/95 dark:bg-[#0E1629]/95 border border-emerald-500/40 text-[10px] font-mono-num text-emerald-600 dark:text-emerald-400 shadow-sm">
          Memuat data live...
        </div>
      )}

      <svg
        width={size.width}
        height={size.height}
        viewBox={`0 0 ${size.width} ${size.height}`}
        className="w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={`areaGrad-${gradId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={datasets[0]?.color || '#10B981'} stopOpacity="0.22" />
            <stop offset="100%" stopColor={datasets[0]?.color || '#10B981'} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal Grid Lines */}
        {[0, 1, 2, 3, 4].map((step) => {
          const val = minV + (step / 4) * (maxV - minV);
          const y = getY(val);
          const labelTxt = isPercent
            ? `${val >= 0 ? '+' : ''}${val.toFixed(1)}%`
            : val.toLocaleString('id-ID', { maximumFractionDigits: 0 });
          return (
            <g key={step}>
              <line
                x1={padL}
                y1={y}
                x2={padL + plotW}
                y2={y}
                stroke="var(--chart-grid)"
                strokeDasharray="3,3"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fill="var(--chart-axis)"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {labelTxt}
              </text>
            </g>
          );
        })}

        {/* Zero Baseline for % Comparison */}
        {isPercent && minV < 0 && maxV > 0 && (
          <line
            x1={padL}
            y1={getY(0)}
            x2={padL + plotW}
            y2={getY(0)}
            stroke="var(--chart-zero)"
            strokeWidth="1.2"
          />
        )}

        {/* Active Hover Vertical Guide */}
        {hover && (
          <line
            x1={getX(hover.idx)}
            y1={padT}
            x2={getX(hover.idx)}
            y2={padT + plotH}
            stroke="#10B981"
            strokeOpacity="0.5"
            strokeDasharray="2,2"
            strokeWidth="1"
          />
        )}

        {/* Thinned X-Axis Labels */}
        {labels.map((lbl, idx) => {
          const isEdge = idx === 0 || idx === labels.length - 1;
          const showTick =
            isEdge || (idx % tickStep === 0 && labels.length - 1 - idx >= Math.ceil(tickStep / 2));
          if (!showTick) return null;
          return (
            <text
              key={`${lbl}-${idx}`}
              x={getX(idx)}
              y={padT + plotH + 18}
              textAnchor={idx === 0 ? 'start' : idx === labels.length - 1 ? 'end' : 'middle'}
              fill="var(--chart-axis)"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              {lbl}
            </text>
          );
        })}

        {/* Lines, Area & Dots */}
        {datasets.map((ds) => {
          if (ds.values.length === 0) return null;
          const points = ds.values.map((v, i) => `${getX(i)},${getY(v)}`).join(' ');
          const areaPts = `${getX(0)},${padT + plotH} ${points} ${getX(
            ds.values.length - 1,
          )},${padT + plotH}`;
          const lastIdx = ds.values.length - 1;
          const lastVal = ds.values[lastIdx];

          return (
            <g key={ds.name}>
              {datasets.length === 1 && (
                <polygon points={areaPts} fill={`url(#areaGrad-${gradId})`} />
              )}
              <polyline
                fill="none"
                stroke={ds.color}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={points}
              />
              {!isDense &&
                ds.values.map((v, i) => (
                  <circle
                    key={i}
                    cx={getX(i)}
                    cy={getY(v)}
                    r={hover?.idx === i ? 5 : 3.2}
                    fill="var(--chart-dot-bg)"
                    stroke={ds.color}
                    strokeWidth="2"
                  />
                ))}
              {isDense && hover && ds.values[hover.idx] !== undefined && (
                <circle
                  cx={getX(hover.idx)}
                  cy={getY(ds.values[hover.idx])}
                  r={4.5}
                  fill="var(--chart-dot-bg)"
                  stroke={ds.color}
                  strokeWidth="2.2"
                />
              )}
              {isLive && lastVal !== undefined && (
                <g>
                  <circle
                    cx={getX(lastIdx)}
                    cy={getY(lastVal)}
                    r={6.5}
                    fill={ds.color}
                    fillOpacity="0.25"
                    className="status-dot"
                  />
                  <circle
                    cx={getX(lastIdx)}
                    cy={getY(lastVal)}
                    r={3.5}
                    fill={ds.color}
                    stroke="var(--chart-dot-bg)"
                    strokeWidth="1.5"
                  />
                </g>
              )}
            </g>
          );
        })}

        {/* Hover Hit Columns */}
        {labels.map((lbl, idx) => {
          const x = getX(idx) - colW / 2;
          return (
            <rect
              key={`hit-${idx}`}
              x={Math.max(padL, x)}
              y={padT}
              width={Math.max(colW, 4)}
              height={plotH}
              fill="transparent"
              className="cursor-crosshair"
              onMouseEnter={(e) => handleMouseMove(e, idx, lbl)}
              onMouseMove={(e) => handleMouseMove(e, idx, lbl)}
              onMouseLeave={() => setHover(null)}
            />
          );
        })}
      </svg>

      {/* Interactive Tooltip */}
      {hover && (
        <div
          className="chart-tooltip absolute z-20 bg-white/95 dark:bg-[#0E1629]/95 border border-slate-200 dark:border-emerald-500/40 rounded-xl px-3 py-2 text-xs shadow-xl"
          style={{ left: `${hover.left}px`, top: `${hover.top}px` }}
        >
          <div className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400 mb-1">
            {hover.label}
          </div>
          {datasets.map((ds) => {
            const v = ds.values[hover.idx];
            if (v === undefined) return null;
            const formatted = isPercent
              ? `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`
              : v.toLocaleString('id-ID', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                });
            return (
              <div key={ds.name} className="flex items-center justify-between gap-3">
                <span style={{ color: ds.color }} className="font-bold">
                  {ds.name}:
                </span>
                <span className="font-mono-num text-slate-900 dark:text-white font-semibold">
                  {formatted}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
