"use client";

import { formatDuration } from "@/lib/time";
import type { CrewRole, TrendPoint } from "@/lib/types";

const WIDTH = 1000;
const HEIGHT = 170;
const PADDING = { top: 14, right: 24, bottom: 30, left: 58 };
const SERIES: Array<{ role: CrewRole; label: string; color: string }> = [
  { role: "rr", label: "RR", color: "#ed6a5a" },
  { role: "aux", label: "Auxiliar", color: "#8b5cf6" },
  { role: "conductor", label: "Conductor", color: "#f59e0b" },
];

export function TrendChart({ points }: { points: TrendPoint[] }) {
  const maxValue = Math.max(1800, ...points.flatMap((point) => Object.values(point.averages)));
  const chartWidth = WIDTH - PADDING.left - PADDING.right;
  const chartHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const x = (index: number) => PADDING.left + (points.length <= 1 ? chartWidth / 2 : (index / (points.length - 1)) * chartWidth);
  const y = (value: number) => PADDING.top + chartHeight - (value / maxValue) * chartHeight;

  return (
    <section className="panel mx-auto w-full max-w-6xl overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-3">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-cyan-700">Evolución del día</p>
          <h2 className="mt-0.5 text-base font-bold text-[#2d1b4e]">Promedio TD por corte</h2>
        </div>
        <div className="flex flex-wrap gap-2.5 text-[10px] font-semibold text-slate-600">
          {SERIES.map((serie) => <span className="inline-flex items-center gap-1" key={serie.role}><i className="h-2 w-2 rounded-full" style={{ background: serie.color }} />{serie.label}</span>)}
        </div>
      </div>

      {points.length ? (
        <div className="overflow-x-auto p-3 scrollbar-thin">
          <svg aria-label="Evolución del promedio TD" className="w-full min-w-[640px]" role="img" viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
            {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
              const value = Math.round(maxValue * fraction);
              const gridY = y(value);
              return <g key={fraction}><line stroke="#e2e8f0" strokeWidth="1" x1={PADDING.left} x2={WIDTH - PADDING.right} y1={gridY} y2={gridY} /><text fill="#64748b" fontSize="9" textAnchor="end" x={PADDING.left - 8} y={gridY + 3}>{formatDuration(value).slice(0, 5)}</text></g>;
            })}
            {SERIES.map((serie) => {
              const coordinates = points.map((point, index) => `${x(index)},${y(point.averages[serie.role])}`).join(" ");
              return <g key={serie.role}><polyline fill="none" points={coordinates} stroke={serie.color} strokeLinejoin="round" strokeWidth="3" />{points.map((point, index) => <circle cx={x(index)} cy={y(point.averages[serie.role])} fill="white" key={point.snapshotId} r="4" stroke={serie.color} strokeWidth="3"><title>{`${serie.label}: ${formatDuration(point.averages[serie.role])}`}</title></circle>)}</g>;
            })}
            {points.map((point, index) => <text fill="#64748b" fontSize="9" key={point.snapshotId} textAnchor="middle" x={x(index)} y={HEIGHT - 9}>{formatTime(point.uploadedAt)}</text>)}
          </svg>
          <div className="mt-1 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
            {points.map((point) => <div className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5" key={point.snapshotId}><p className="text-[8px] font-bold uppercase tracking-wider text-slate-400">Corte {formatTime(point.uploadedAt)}</p><p className="mt-0.5 text-xs font-black text-red-600">{point.missingMarks} sin marcación</p></div>)}
          </div>
        </div>
      ) : <div className="grid min-h-56 place-items-center px-5 text-center text-sm text-slate-500">Se necesitan cortes guardados para mostrar la evolución.</div>}
    </section>
  );
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("es-CO", { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(value));
}
