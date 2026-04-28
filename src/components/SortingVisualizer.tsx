import React from 'react';
import type { AlgorithmKey } from '../lib/sorting';

interface VisualState {
  compare: number[];
  swap: number[];
  overwrite: number[];
  pivot: number[];
  activeRange: number[];
  sorted: number[];
}

interface SortingVisualizerProps {
  title: string;
  algorithm: AlgorithmKey;
  personality: string;
  array: number[];
  state: VisualState;
  actionText: string;
  accent: string;
  heatmap: boolean;
  ghostMode: boolean;
  trailMode: boolean;
  beatMode: boolean;
  showLegend?: boolean;
  compact?: boolean;
}

const stateStyles: Record<string, string> = {
  default: 'from-sky-500 via-cyan-400 to-cyan-300',
  compare: 'from-rose-500 via-red-500 to-orange-400',
  swap: 'from-amber-400 via-orange-400 to-amber-300',
  pivot: 'from-violet-500 via-fuchsia-500 to-pink-400',
  sorted: 'from-emerald-400 via-lime-400 to-teal-300',
  active: 'from-cyan-300 via-sky-300 to-blue-300',
  overwrite: 'from-pink-400 via-fuchsia-400 to-violet-400',
};

const SortingVisualizer: React.FC<SortingVisualizerProps> = ({
  title,
  algorithm,
  personality,
  array,
  state,
  actionText,
  accent,
  heatmap,
  ghostMode,
  trailMode,
  beatMode,
  showLegend = true,
  compact = false,
}) => {
  const getState = (index: number) => {
    if (state.sorted.includes(index)) return 'sorted';
    if (state.swap.includes(index)) return 'swap';
    if (state.compare.includes(index)) return 'compare';
    if (state.overwrite.includes(index)) return 'overwrite';
    if (state.pivot.includes(index)) return 'pivot';
    if (state.activeRange.includes(index)) return 'active';
    return 'default';
  };

  return (
    <div className={`glass-card relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/70 shadow-glass ${compact ? 'p-3' : 'p-5'}`}>
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-fuchsia-500/5 opacity-80 pointer-events-none" />
      <div className="relative z-10 space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400/80">{title}</p>
            <h2 className={`font-semibold text-white ${compact ? 'text-lg' : 'text-2xl'}`}>{algorithm} sort</h2>
          </div>
          {!compact && (
            <div className="rounded-3xl border border-slate-700/70 bg-slate-900/80 px-4 py-3 text-sm text-slate-100">
              {personality}
            </div>
          )}
        </div>

        <div className={`flex items-center justify-between gap-4 rounded-3xl border border-slate-700/70 bg-slate-900/80 text-sm text-slate-200 ${compact ? 'px-3 py-2' : 'px-4 py-3'}`}>
          <div className="font-medium text-white truncate">{actionText}</div>
          {!compact && <div className="rounded-full bg-slate-800/70 px-3 py-1 text-xs uppercase tracking-[0.25em] text-cyan-200">{accent} mood</div>}
        </div>

        <div className={`relative flex w-full items-end justify-center overflow-hidden rounded-[1.7rem] border border-slate-700/50 bg-slate-950/80 p-4 ${compact ? 'h-[200px]' : 'h-[350px] sm:h-[360px]'}`}>
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950 to-transparent" />
          <div className="relative flex h-full w-full items-end gap-[0.35rem] md:gap-1">
            {array.map((value, index) => {
              const stateType = getState(index);
              const colorClass = stateStyles[stateType];
              const brightness = heatmap ? Math.min(100, Math.round(value * 1.2)) : 100;
              return (
                <div
                  key={index}
                  className={`bar-visual relative flex-1 origin-bottom rounded-[1.1rem] ${trailMode ? 'opacity-90' : ''} ${ghostMode ? 'opacity-70' : 'opacity-100'} ${beatMode ? 'animate-pulseGlow' : ''}`}
                  style={{
                    height: `${Math.max(value, 7)}%`,
                    backgroundImage: `linear-gradient(180deg, rgba(255,255,255,0.18), transparent 85%)`,
                    boxShadow: stateType === 'sorted' ? '0 0 30px rgba(52,211,153,0.26)' : undefined,
                    filter: heatmap ? `hue-rotate(${value * 2.7}deg)` : undefined,
                  }}
                >
                  <div
                    className={`absolute inset-0 rounded-[1.1rem] bg-gradient-to-t ${colorClass}`}
                    style={{ opacity: 0.96 }}
                  />
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 h-full rounded-[1.1rem]" />
                </div>
              );
            })}
          </div>
        </div>

        {showLegend ? (
          <div className="grid gap-3 sm:grid-cols-4">
            {[
              { label: 'Compare', color: 'bg-rose-500/20 text-rose-200' },
              { label: 'Swap', color: 'bg-amber-500/20 text-amber-200' },
              { label: 'Pivot', color: 'bg-violet-500/20 text-violet-200' },
              { label: 'Sorted', color: 'bg-emerald-500/20 text-emerald-200' },
            ].map((item) => (
              <div key={item.label} className={`rounded-3xl border border-slate-700/60 ${item.color} px-3 py-2 text-xs font-semibold uppercase tracking-[0.22em]`}>
                {item.label}
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default SortingVisualizer;
