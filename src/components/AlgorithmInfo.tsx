import React from 'react';
import type { AlgorithmKey, AlgorithmMeta } from '../lib/sorting';

interface AlgorithmInfoProps {
  algorithm: AlgorithmKey;
  meta: AlgorithmMeta;
  activeLine: number;
  compareCount: number;
  swapCount: number;
  accesses: number;
}

const AlgorithmInfo: React.FC<AlgorithmInfoProps> = ({ algorithm, meta, activeLine, compareCount, swapCount, accesses }) => {
  return (
    <section className="glass-card rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-glass">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/80">Algorithm Intelligence</p>
            <h3 className="text-2xl font-semibold text-white">{meta.name}</h3>
          </div>
          <div className="rounded-3xl bg-slate-900/80 px-4 py-3 text-sm text-slate-100">{algorithm.toUpperCase()}</div>
        </div>

        <p className="text-sm leading-7 text-slate-300">{meta.description}</p>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3 rounded-3xl border border-slate-700/70 bg-slate-900/80 p-4">
            <div className="text-sm uppercase tracking-[0.22em] text-slate-400">Complexity</div>
            <div className="grid gap-2 text-sm text-slate-200">
              <div className="flex justify-between"><span>Best</span><span>{meta.complexity.best}</span></div>
              <div className="flex justify-between"><span>Average</span><span>{meta.complexity.average}</span></div>
              <div className="flex justify-between"><span>Worst</span><span>{meta.complexity.worst}</span></div>
              <div className="flex justify-between"><span>Space</span><span>{meta.complexity.space}</span></div>
              <div className="flex justify-between"><span>Stability</span><span>{meta.complexity.stability}</span></div>
            </div>
          </div>

          <div className="space-y-3 rounded-3xl border border-slate-700/70 bg-slate-900/80 p-4">
            <div className="text-sm uppercase tracking-[0.22em] text-slate-400">Live insight</div>
            <div className="grid gap-2 text-sm text-slate-200">
              <div className="flex justify-between"><span>Comparisons</span><span>{compareCount}</span></div>
              <div className="flex justify-between"><span>Swaps</span><span>{swapCount}</span></div>
              <div className="flex justify-between"><span>Array accesses</span><span>{accesses}</span></div>
            </div>
          </div>
        </div>

        <div className="space-y-3 hidden lg:block">
          <div className="text-sm uppercase tracking-[0.24em] text-slate-400">Pseudocode</div>
          <div className="rounded-3xl border border-slate-700/60 bg-slate-950/80 p-4 text-sm text-slate-200">
            {meta.pseudocode.map((line, index) => {
              const active = index === activeLine;
              return (
                <div key={line} className={`rounded-2xl px-3 py-2 transition ${active ? 'bg-cyan-500/10 text-white' : 'text-slate-300'}`}>
                  <span className="mr-3 inline-flex w-6 text-right text-xs text-slate-500">{index + 1}</span>
                  {line}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AlgorithmInfo;
