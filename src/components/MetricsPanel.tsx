import React from 'react';

interface MetricsPanelProps {
  comparisons: number;
  swaps: number;
  accesses: number;
  steps: number;
  elapsed: number;
  winner?: string | null;
}

const MetricsPanel: React.FC<MetricsPanelProps> = ({ comparisons, swaps, accesses, steps, elapsed, winner }) => {
  return (
    <section className="glass-card rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-glass">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400/80">Live Performance</p>
          <h3 className="text-2xl font-semibold text-white">Metrics Dashboard</h3>
        </div>
        {winner ? (
          <span className="rounded-full bg-emerald-500/15 px-4 py-2 text-sm font-semibold text-emerald-200 ring-1 ring-emerald-500/20">
            Winner: {winner}
          </span>
        ) : null}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-5">
        {[
          { title: 'Comparisons', value: comparisons },
          { title: 'Swaps', value: swaps },
          { title: 'Accesses', value: accesses },
          { title: 'Steps', value: steps },
          { title: 'Elapsed', value: `${elapsed.toFixed(1)}s` },
        ].map((item) => (
          <div key={item.title} className="rounded-3xl border border-slate-700/70 bg-slate-900/80 p-4 text-sm text-slate-200">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">{item.title}</p>
            <p className="mt-3 text-2xl font-semibold text-white">{item.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default MetricsPanel;
