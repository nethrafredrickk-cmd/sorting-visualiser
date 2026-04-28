import React, { useState } from 'react';
import type { AlgorithmKey, AlgorithmMeta } from '../lib/sorting';

interface ControlPanelProps {
  algorithm: AlgorithmKey;
  meta: AlgorithmMeta;
  algorithmOptions: { key: AlgorithmKey; label: string }[];
  speed: number;
  size: number;
  running: boolean;
  paused: boolean;
  soundEnabled: boolean;
  heatmap: boolean;
  ghostMode: boolean;
  trailMode: boolean;
  beatMode: boolean;
  battleMode: boolean;
  status: string;
  customArrayInput: string;
  customArrayError: string;
  customArrayTouched: boolean;
  hintsDismissed: boolean;
  onNew: () => void;
  onStart: () => void;
  onPauseResume: () => void;
  onReset: () => void;
  onAlgorithmChange: (algorithm: AlgorithmKey) => void;
  onSpeedChange: (value: number) => void;
  onSizeChange: (value: number) => void;
  onSoundToggle: () => void;
  onHeatmapToggle: () => void;
  onGhostToggle: () => void;
  onTrailToggle: () => void;
  onBeatToggle: () => void;
  onBattleModeToggle: () => void;
  onCustomArrayChange: (value: string) => void;
  onUseCustomArray: () => void;
  onDismissHints: () => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  algorithm,
  meta,
  algorithmOptions,
  speed,
  size,
  running,
  paused,
  soundEnabled,
  heatmap,
  ghostMode,
  trailMode,
  beatMode,
  battleMode,
  status,
  customArrayInput,
  customArrayError,
  customArrayTouched,
  hintsDismissed,
  onNew,
  onStart,
  onPauseResume,
  onReset,
  onAlgorithmChange,
  onSpeedChange,
  onSizeChange,
  onSoundToggle,
  onHeatmapToggle,
  onGhostToggle,
  onTrailToggle,
  onBeatToggle,
  onBattleModeToggle,
  onCustomArrayChange,
  onUseCustomArray,
  onDismissHints,
}) => {
  const [advancedOpen, setAdvancedOpen] = useState(false);

  return (
    <section className="glass-card sticky top-4 z-20 mx-2 mb-6 rounded-3xl border border-white/10 p-5 shadow-glass backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/80">Sorting Algorithm Lab</p>
          <h1 className="text-3xl font-semibold tracking-tight text-white">Visual Sorter</h1>
          <p className="max-w-xl text-sm text-slate-300/85">Watch sorting algorithms work in real time. Generate an array, pick an algorithm, and press Start.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`rounded-full border px-3 py-1 text-xs font-medium ${running ? 'border-amber-400/30 bg-amber-400/15 text-amber-200' : paused ? 'border-pink-400/30 bg-pink-400/15 text-pink-200' : status === 'done' ? 'border-emerald-400/30 bg-emerald-400/15 text-emerald-200' : 'border-cyan-400/20 bg-cyan-400/10 text-cyan-100'}`}>
            {status}
          </span>
        </div>
      </div>

      {/* Onboarding Hints */}
      {!hintsDismissed && !running && status !== 'done' && (
        <div className="mt-5 rounded-2xl border border-cyan-400/20 bg-cyan-950/40 p-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-cyan-100/90">
            <span className="flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-cyan-500/20 text-xs font-bold text-cyan-200">1</span>Generate or enter an array</span>
            <span className="hidden text-slate-500 sm:inline">→</span>
            <span className="flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-cyan-500/20 text-xs font-bold text-cyan-200">2</span>Choose an algorithm</span>
            <span className="hidden text-slate-500 sm:inline">→</span>
            <span className="flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-cyan-500/20 text-xs font-bold text-cyan-200">3</span>Press Start</span>
            <button onClick={onDismissHints} className="ml-auto text-xs text-cyan-300/70 underline underline-offset-2 transition hover:text-cyan-200">Dismiss hints</button>
          </div>
        </div>
      )}

      {/* Primary Workflow Grid */}
      <div className="mt-5 grid gap-4 lg:grid-cols-[1.2fr,1fr,1fr]">
        {/* Step 1 — Array Input */}
        <div className="space-y-4 rounded-3xl border border-white/10 bg-slate-950/70 p-4 shadow-neon">
          <p className="text-xs uppercase tracking-[0.28em] text-cyan-300/70">Step 1 — Array</p>

          {/* Custom array */}
          <div className="space-y-2">
            <label className="text-xs text-slate-400/80">Custom Array (comma-separated, 2–72 numbers, 1–999)</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customArrayInput}
                onChange={(e) => onCustomArrayChange(e.target.value)}
                disabled={running}
                placeholder="e.g. 45, 12, 89, 3, 67"
                className="flex-1 rounded-2xl border border-slate-700/80 bg-slate-900/85 px-4 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/15 disabled:opacity-50"
              />
              <button
                onClick={onUseCustomArray}
                disabled={running || !customArrayInput.trim()}
                className="rounded-2xl border border-emerald-700/80 bg-emerald-900/40 px-4 py-2.5 text-sm font-medium text-emerald-100 transition hover:border-emerald-500/70 hover:bg-emerald-800/40 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Use My Array
              </button>
            </div>
            {customArrayTouched && customArrayError && (
              <p className="text-xs text-rose-400">{customArrayError}</p>
            )}
          </div>

          <div className="h-px bg-white/5" />

          {/* Generate random */}
          <div className="space-y-2">
            <label className="text-xs text-slate-400/80">Array Size</label>
            <input
              type="range"
              min={2}
              max={72}
              step={1}
              value={size}
              disabled={running}
              onChange={(e) => onSizeChange(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>2 bars</span>
              <span className="text-sm text-cyan-200">{size} bars</span>
              <span>72 bars</span>
            </div>
          </div>

          <button
            onClick={onNew}
            disabled={running}
            className="w-full rounded-2xl border border-cyan-700/80 bg-cyan-900/30 px-4 py-3 text-sm font-semibold text-cyan-100 transition hover:border-cyan-500/70 hover:bg-cyan-800/30 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Generate Random Array
          </button>
        </div>

        {/* Step 2 — Algorithm */}
        <div className="space-y-4 rounded-3xl border border-white/10 bg-slate-950/70 p-4 shadow-neon">
          <p className="text-xs uppercase tracking-[0.28em] text-cyan-300/70">Step 2 — Algorithm</p>

          <div className="space-y-2">
            <select
              value={algorithm}
              onChange={(e) => onAlgorithmChange(e.target.value as AlgorithmKey)}
              disabled={running}
              className="w-full rounded-2xl border border-slate-700/80 bg-slate-900/85 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/15 disabled:opacity-50"
            >
              {algorithmOptions.map((option) => (
                <option key={option.key} value={option.key} className="bg-slate-950 text-slate-100">
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl border border-white/5 bg-slate-900/60 p-3">
            <p className="text-sm font-medium text-white">{meta.name}</p>
            <p className="mt-1 text-xs leading-5 text-slate-300/80">{meta.description}</p>
          </div>

          <div className="space-y-2">
            <label className="text-xs text-slate-400/80">Speed</label>
            <input
              type="range"
              min={8}
              max={98}
              value={speed}
              onChange={(e) => onSpeedChange(Number(e.target.value))}
              className="w-full accent-fuchsia-400"
            />
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Slow</span>
              <span className="text-sm text-fuchsia-200">{Math.round((100 - speed) / 2 + 10)} ms</span>
              <span>Fast</span>
            </div>
          </div>
        </div>

        {/* Step 3 — Primary Actions */}
        <div className="space-y-4 rounded-3xl border border-white/10 bg-slate-950/70 p-4 shadow-neon">
          <p className="text-xs uppercase tracking-[0.28em] text-cyan-300/70">Step 3 — Action</p>

          <button
            onClick={onStart}
            disabled={running && !paused}
            className="w-full rounded-3xl bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-500 px-5 py-4 text-base font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {running && paused ? 'Resume' : 'Start Sorting'}
          </button>

          <button
            onClick={onPauseResume}
            disabled={!running}
            className="w-full rounded-2xl border border-slate-700/75 bg-slate-900/80 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-amber-400/70 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {paused ? 'Resume' : 'Pause'}
          </button>

          <button
            onClick={onReset}
            disabled={running}
            className="w-full rounded-2xl border border-slate-700/75 bg-slate-900/80 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-rose-400/70 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Advanced Lab — Collapsible */}
      <div className="mt-4">
        <button
          onClick={() => setAdvancedOpen((prev) => !prev)}
          className="flex w-full items-center justify-between rounded-2xl border border-white/5 bg-slate-950/40 px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-900/60 hover:text-slate-100"
        >
          <span className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-[0.2em] text-slate-400">Advanced Lab</span>
            <span className="text-xs text-slate-500">Effects, battle mode & more</span>
          </span>
          <svg className={`h-4 w-4 transition-transform ${advancedOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {advancedOpen && (
          <div className="mt-3 grid gap-3 rounded-2xl border border-white/5 bg-slate-950/50 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <button onClick={onSoundToggle} className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${soundEnabled ? 'border-cyan-500/40 bg-cyan-950/30 text-cyan-200' : 'border-slate-700/80 bg-slate-900/75 text-slate-300 hover:border-slate-500/70'}`}>
              Sound {soundEnabled ? 'On' : 'Off'}
            </button>
            <button onClick={onHeatmapToggle} className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${heatmap ? 'border-violet-500/40 bg-violet-950/30 text-violet-200' : 'border-slate-700/80 bg-slate-900/75 text-slate-300 hover:border-slate-500/70'}`}>
              Heatmap
            </button>
            <button onClick={onGhostToggle} className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${ghostMode ? 'border-pink-500/40 bg-pink-950/30 text-pink-200' : 'border-slate-700/80 bg-slate-900/75 text-slate-300 hover:border-slate-500/70'}`}>
              Ghost Mode
            </button>
            <button onClick={onTrailToggle} className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${trailMode ? 'border-cyan-500/40 bg-cyan-950/30 text-cyan-200' : 'border-slate-700/80 bg-slate-900/75 text-slate-300 hover:border-slate-500/70'}`}>
              Trail Mode
            </button>
            <button onClick={onBeatToggle} className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${beatMode ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200' : 'border-slate-700/80 bg-slate-900/75 text-slate-300 hover:border-slate-500/70'}`}>
              Beat Sync
            </button>
            <button onClick={onBattleModeToggle} className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${battleMode ? 'border-amber-500/40 bg-amber-950/30 text-amber-200' : 'border-slate-700/80 bg-slate-900/75 text-slate-300 hover:border-slate-500/70'}`}>
              {battleMode ? 'Battle Mode On' : 'Battle Mode'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default ControlPanel;

