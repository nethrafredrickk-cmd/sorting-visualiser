import React, { useEffect, useRef, useState } from 'react';
import ControlPanel from './components/ControlPanel';
import SortingVisualizer from './components/SortingVisualizer';
import MetricsPanel from './components/MetricsPanel';
import AlgorithmInfo from './components/AlgorithmInfo';
import ErrorBoundary from './components/ErrorBoundary';
import {
  ALGORITHM_META,
  AlgorithmKey,
  algorithmOptions,
  generateRandomArray,
  generateSortEvents,
  SortEvent,
  SortEventType,
} from './lib/sorting';

interface VisualState {
  compare: number[];
  swap: number[];
  overwrite: number[];
  pivot: number[];
  activeRange: number[];
  sorted: number[];
}

interface Metrics {
  comparisons: number;
  swaps: number;
  accesses: number;
  steps: number;
  elapsed: number;
}

interface SortState {
  array: number[];
  eventIndex: number;
  visualState: VisualState;
  metrics: Metrics;
  currentAction: string;
  currentEventType: SortEventType | null;
}

interface BattleSide {
  algorithm: AlgorithmKey;
  array: number[];
  events: SortEvent[];
  eventIndex: number;
  visualState: VisualState;
  metrics: Metrics;
  currentAction: string;
  currentEventType: SortEventType | null;
  done: boolean;
}

interface AllBattleState {
  sides: Record<AlgorithmKey, BattleSide>;
  winner: AlgorithmKey | 'tie' | null;
  allDone: boolean;
}

const createEmptyVisualState = (): VisualState => ({
  compare: [],
  swap: [],
  overwrite: [],
  pivot: [],
  activeRange: [],
  sorted: [],
});

const createEmptyMetrics = (): Metrics => ({
  comparisons: 0,
  swaps: 0,
  accesses: 0,
  steps: 0,
  elapsed: 0,
});

const getActiveLine = (eventType: SortEventType | null) => {
  switch (eventType) {
    case 'compare':
      return 2;
    case 'swap':
      return 3;
    case 'overwrite':
      return 4;
    case 'markSorted':
      return 4;
    case 'pivot':
      return 2;
    case 'activeRange':
      return 3;
    case 'finish':
      return 0;
    default:
      return 0;
  }
};

const getModeDescription = (type: SortEventType | null, event?: SortEvent) => {
  if (!type || !event) return 'Ready to deploy the algorithm.';
  switch (type) {
    case 'compare':
      return `Comparing bars ${event.indices.join(' and ')}.`;
    case 'swap':
      return `Swapping bars ${event.indices.join(' and ')}.`;
    case 'overwrite':
      return `Overwriting value at ${event.indices[0]}.`;
    case 'markSorted':
      return `Marking bar ${event.indices.join(', ')} as sorted.`;
    case 'pivot':
      return `Pivot selected at ${event.indices[0]}.`;
    case 'activeRange':
      return `Active range ${event.indices[0]} → ${event.indices[1]}.`;
    case 'finish':
      return 'Sorting complete. Enjoy the completion ripple.';
    default:
      return 'Processing the next step.';
  }
};

const createSortState = (array: number[]): SortState => ({
  array,
  eventIndex: 0,
  visualState: createEmptyVisualState(),
  metrics: createEmptyMetrics(),
  currentAction: 'Ready to sort the new array.',
  currentEventType: null,
});

const createBattleSide = (algorithm: AlgorithmKey, array: number[]): BattleSide => ({
  algorithm,
  array: [...array],
  events: generateSortEvents(algorithm, array),
  eventIndex: 0,
  visualState: createEmptyVisualState(),
  metrics: createEmptyMetrics(),
  currentAction: 'Queued and waiting.',
  currentEventType: null,
  done: false,
});

const updateMetrics = (metrics: Metrics, event: SortEvent): Metrics => {
  const next = { ...metrics, steps: metrics.steps + 1 };
  if (event.type === 'compare') {
    next.comparisons += 1;
    next.accesses += 2;
  }
  if (event.type === 'swap') {
    next.swaps += 1;
    next.accesses += 2;
  }
  if (event.type === 'overwrite') {
    next.accesses += 1;
  }
  return next;
};

const applyEvent = (event: SortEvent, prevArray: number[], prevState: VisualState): { array: number[]; visualState: VisualState } => {
  const array = [...prevArray];
  const visualState: VisualState = {
    compare: [],
    swap: [],
    overwrite: [],
    pivot: [],
    activeRange: [],
    sorted: [...prevState.sorted],
  };

  switch (event.type) {
    case 'compare':
      visualState.compare = [...event.indices];
      visualState.activeRange = [...event.indices];
      break;
    case 'swap':
      if (event.indices.length === 2) {
        const [a, b] = event.indices;
        [array[a], array[b]] = [array[b], array[a]];
      }
      visualState.swap = [...event.indices];
      break;
    case 'overwrite':
      if (event.values && event.indices.length === 1) {
        array[event.indices[0]] = event.values[0];
      }
      visualState.overwrite = [...event.indices];
      break;
    case 'markSorted':
      visualState.sorted = Array.from(new Set([...visualState.sorted, ...event.indices]));
      break;
    case 'pivot':
      visualState.pivot = [...event.indices];
      break;
    case 'activeRange':
      visualState.activeRange = [...event.indices];
      break;
    case 'finish':
      visualState.sorted = array.map((_, index) => index);
      break;
    default:
      break;
  }

  return { array, visualState };
};

const App = () => {
  const [arraySize, setArraySize] = useState(42);
  const [baseArray, setBaseArray] = useState(() => generateRandomArray(42));
  const [sortState, setSortState] = useState(() => createSortState(baseArray));
  const [events, setEvents] = useState<SortEvent[]>([]);
  const [status, setStatus] = useState<'idle' | 'running' | 'paused' | 'done'>('idle');
  const [paused, setPaused] = useState(false);
  const [algorithm, setAlgorithm] = useState<AlgorithmKey>('quick');
  const [soundOn, setSoundOn] = useState(true);
  const [heatmap, setHeatmap] = useState(false);
  const [ghostMode, setGhostMode] = useState(false);
  const [trailMode, setTrailMode] = useState(false);
  const [beatMode, setBeatMode] = useState(false);
  const [speed, setSpeed] = useState(64);
  const [allBattleMode, setAllBattleMode] = useState(false);
  const [allBattleState, setAllBattleState] = useState<AllBattleState | null>(null);
  const [customArrayInput, setCustomArrayInput] = useState('');
  const [customArrayError, setCustomArrayError] = useState('');
  const [customArrayTouched, setCustomArrayTouched] = useState(false);
  const [hintsDismissed, setHintsDismissed] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);
  const isPausedRef = useRef(false);
  const isSortingRef = useRef(false);
  const eventsRef = useRef<SortEvent[]>(events);
  const sortStateRef = useRef<SortState>(sortState);
  const allBattleStateRef = useRef<AllBattleState | null>(allBattleState);
  const allBattleModeRef = useRef(allBattleMode);
  const stepDelayRef = useRef(0);

  const speedToDelay = (value: number) => Math.max(24, 320 - value * 2.5);
  const stepDelay = speedToDelay(speed);

  useEffect(() => { isPausedRef.current = paused; }, [paused]);
  useEffect(() => { isSortingRef.current = status === 'running'; }, [status]);
  useEffect(() => { eventsRef.current = events; }, [events]);
  useEffect(() => { sortStateRef.current = sortState; }, [sortState]);
  useEffect(() => { allBattleStateRef.current = allBattleState; }, [allBattleState]);
  useEffect(() => { allBattleModeRef.current = allBattleMode; }, [allBattleMode]);
  useEffect(() => { stepDelayRef.current = stepDelay; }, [stepDelay]);

  useEffect(() => {
    if (soundOn && !audioRef.current && typeof window !== 'undefined') {
      const AudioConstructor = (window.AudioContext || (window as any).webkitAudioContext) as typeof AudioContext;
      if (AudioConstructor) audioRef.current = new AudioConstructor();
    }
  }, [soundOn]);

  const playTone = (value: number) => {
    if (!soundOn || !audioRef.current) return;
    const ctx = audioRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => null);
    }
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.frequency.value = 220 + value * 3.2;
    oscillator.type = 'sine';
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.18);
  };

  const resetAll = () => {
    setStatus('idle');
    setPaused(false);
    setEvents([]);
    setAllBattleState(null);
  };

  const createNewArray = (size: number) => {
    const next = generateRandomArray(size);
    setBaseArray(next);
    setSortState(createSortState(next));
    resetAll();
  };

  const resetArray = () => {
    setSortState(createSortState(baseArray));
    resetAll();
  };

  const handleCustomArrayChange = (value: string) => {
    setCustomArrayInput(value);
    if (customArrayTouched) {
      setCustomArrayTouched(false);
      setCustomArrayError('');
    }
  };

  const useCustomArray = () => {
    setCustomArrayTouched(true);
    const parts = customArrayInput.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length < 2) {
      setCustomArrayError('Enter at least 2 numbers');
      return;
    }
    if (parts.length > 72) {
      setCustomArrayError('Maximum 72 numbers allowed');
      return;
    }
    const nums: number[] = [];
    for (const part of parts) {
      const n = Number(part);
      if (isNaN(n) || !Number.isInteger(n)) {
        setCustomArrayError(`"${part}" is not a valid integer`);
        return;
      }
      if (n < 1 || n > 999) {
        setCustomArrayError('Values must be between 1 and 999');
        return;
      }
      nums.push(n);
    }
    setCustomArrayError('');
    setBaseArray(nums);
    setSortState(createSortState(nums));
    resetAll();
  };

  const prepareSorting = () => {
    const eventList = generateSortEvents(algorithm, sortState.array);
    setEvents(eventList);
    setSortState((prev) => ({ ...prev, eventIndex: 0, visualState: createEmptyVisualState(), metrics: createEmptyMetrics(), currentAction: 'Initializing algorithm.', currentEventType: null }));
  };

  const startSorting = () => {
    if (status === 'running') return;
    if (status === 'paused') {
      setStatus('running');
      setPaused(false);
      return;
    }
    if (allBattleMode) {
      const sides: Record<AlgorithmKey, BattleSide> = {
        bubble: createBattleSide('bubble', sortState.array),
        selection: createBattleSide('selection', sortState.array),
        insertion: createBattleSide('insertion', sortState.array),
        merge: createBattleSide('merge', sortState.array),
        quick: createBattleSide('quick', sortState.array),
        heap: createBattleSide('heap', sortState.array),
      };
      setAllBattleState({ sides, winner: null, allDone: false });
      setStatus('running');
      setPaused(false);
      return;
    }
    prepareSorting();
    setStatus('running');
    setPaused(false);
  };

  const pauseResume = () => {
    setPaused((prev) => !prev);
    setStatus((prev) => (prev === 'running' ? 'paused' : 'running'));
  };

  const handleSpeedChange = (value: number) => {
    setSpeed(value);
  };

  const handleSizeChange = (value: number) => {
    setArraySize(value);
    createNewArray(value);
  };

  // Main sort loop
  useEffect(() => {
    if (status !== 'running') return;

    let cancelled = false;
    const sleep = (ms: number) => new Promise<void>((res) => setTimeout(res, ms));

    const run = async () => {
      while (isSortingRef.current && !cancelled) {
        while (isPausedRef.current && !cancelled) {
          await sleep(40);
        }
        if (!isSortingRef.current || cancelled) break;

        if (allBattleModeRef.current && allBattleStateRef.current) {
          const prev = allBattleStateRef.current;
          const nextSides: Record<AlgorithmKey, BattleSide> = { ...prev.sides };
          let anyChanged = false;
          (Object.keys(nextSides) as AlgorithmKey[]).forEach((key) => {
            const side = nextSides[key];
            if (side.done || side.eventIndex >= side.events.length) return;
            const event = side.events[side.eventIndex];
            const next = applyEvent(event, side.array, side.visualState);
            const nextMetrics = updateMetrics(side.metrics, event);
            playTone(event.indices[0] ?? 0);
            nextSides[key] = {
              ...side,
              array: next.array,
              visualState: next.visualState,
              eventIndex: side.eventIndex + 1,
              metrics: nextMetrics,
              currentAction: getModeDescription(event.type, event),
              currentEventType: event.type,
              done: event.type === 'finish',
            };
            anyChanged = true;
          });
          const allDone = (Object.values(nextSides) as BattleSide[]).every((s) => s.done);
          const winner = allDone ? determineAllBattleWinner(nextSides) : null;
          const nextState = { sides: nextSides, winner, allDone };
          setAllBattleState(nextState);
          allBattleStateRef.current = nextState;
          if (cancelled || !isSortingRef.current) break;
          if (allDone) {
            setStatus('done');
            break;
          }
        } else {
          const evs = eventsRef.current;
          if (!evs.length) break;
          setSortState((prev) => {
            if (prev.eventIndex >= evs.length) {
              return prev;
            }
            const event = evs[prev.eventIndex];
            const next = applyEvent(event, prev.array, prev.visualState);
            const nextMetrics = updateMetrics(prev.metrics, event);
            playTone(event.indices[0] ?? 0);
            const nextState = {
              ...prev,
              array: next.array,
              visualState: next.visualState,
              eventIndex: prev.eventIndex + 1,
              metrics: nextMetrics,
              currentAction: getModeDescription(event.type, event),
              currentEventType: event.type,
            };
            sortStateRef.current = nextState;
            return nextState;
          });
          if (cancelled || !isSortingRef.current) break;
          const justFinished = sortStateRef.current.currentEventType === 'finish';
          if (justFinished || sortStateRef.current.eventIndex >= evs.length) {
            setStatus('done');
            break;
          }
        }

        await sleep(stepDelayRef.current);
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [status]);

  // Elapsed timer (ticks only while running, using refs so deps stay stable)
  useEffect(() => {
    if (status !== 'running') return;
    const timer = window.setInterval(() => {
      if (!isSortingRef.current || isPausedRef.current) return;
      setSortState((prev) => ({ ...prev, metrics: { ...prev.metrics, elapsed: prev.metrics.elapsed + 0.1 } }));
      if (allBattleStateRef.current) {
        setAllBattleState((prev) => {
          if (!prev) return prev;
          const nextSides: Record<AlgorithmKey, BattleSide> = { ...prev.sides };
          (Object.keys(prev.sides) as AlgorithmKey[]).forEach((key) => {
            nextSides[key] = { ...prev.sides[key], metrics: { ...prev.sides[key].metrics, elapsed: prev.sides[key].metrics.elapsed + 0.1 } };
          });
          return { ...prev, sides: nextSides };
        });
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [status]);

  const determineAllBattleWinner = (sides: Record<AlgorithmKey, BattleSide>): AlgorithmKey | 'tie' => {
    const entries = Object.entries(sides) as [AlgorithmKey, BattleSide][];
    const doneEntries = entries.filter(([, s]) => s.done);
    if (doneEntries.length !== entries.length) return 'tie';
    let best: AlgorithmKey = entries[0][0];
    let bestSteps = entries[0][1].metrics.steps;
    for (const [key, side] of entries) {
      if (side.metrics.steps < bestSteps) {
        best = key;
        bestSteps = side.metrics.steps;
      }
    }
    const tied = entries.filter(([, s]) => s.metrics.steps === bestSteps);
    if (tied.length > 1) return 'tie';
    return best;
  };

  const statusText = status === 'running' ? (paused ? 'Paused' : 'Running') : status === 'done' ? 'Finished' : 'Idle';
  const currentMeta = ALGORITHM_META[algorithm];
  const currentLine = getActiveLine(sortState.currentEventType);
  const currentDescription = sortState.currentAction;

  if (!sortState.array.length) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-x-hidden">
        <div className="ambient-layer" />
        <div className="relative z-10 space-y-4 text-center">
          <h1 className="text-3xl font-semibold text-white">Sorting Algorithm Lab</h1>
          <p className="text-slate-300">Initializing visualizer...</p>
          <div className="mx-auto h-2 w-48 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full w-full animate-pulse bg-cyan-500" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="ambient-layer" />
      <main className="relative mx-auto flex min-h-screen max-w-[1600px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <ErrorBoundary>
          <ControlPanel
            algorithm={algorithm}
            meta={currentMeta}
            algorithmOptions={algorithmOptions}
            speed={speed}
            size={arraySize}
            running={status === 'running'}
            paused={paused}
            soundEnabled={soundOn}
            heatmap={heatmap}
            ghostMode={ghostMode}
            trailMode={trailMode}
            beatMode={beatMode}
            battleMode={allBattleMode}
            status={statusText}
            customArrayInput={customArrayInput}
            customArrayError={customArrayError}
            customArrayTouched={customArrayTouched}
            hintsDismissed={hintsDismissed}
            onNew={() => createNewArray(arraySize)}
            onStart={startSorting}
            onPauseResume={pauseResume}
            onReset={resetArray}
            onAlgorithmChange={(value) => {
              setAlgorithm(value);
              setSortState((prev) => ({ ...prev, currentAction: `Selected ${ALGORITHM_META[value].name}.`, currentEventType: null }));
            }}
            onSpeedChange={handleSpeedChange}
            onSizeChange={handleSizeChange}
            onSoundToggle={() => setSoundOn((prev) => !prev)}
            onHeatmapToggle={() => setHeatmap((prev) => !prev)}
            onGhostToggle={() => setGhostMode((prev) => !prev)}
            onTrailToggle={() => setTrailMode((prev) => !prev)}
            onBeatToggle={() => setBeatMode((prev) => !prev)}
            onBattleModeToggle={() => setAllBattleMode((prev) => !prev)}
            onCustomArrayChange={handleCustomArrayChange}
            onUseCustomArray={useCustomArray}
            onDismissHints={() => setHintsDismissed(true)}
          />
        </ErrorBoundary>

        {allBattleMode && allBattleState ? (
          <ErrorBoundary>
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(Object.keys(allBattleState.sides) as AlgorithmKey[]).map((key) => {
                  const side = allBattleState.sides[key];
                  return (
                    <SortingVisualizer
                      key={key}
                      title={ALGORITHM_META[key].name}
                      algorithm={key}
                      personality={ALGORITHM_META[key].personality}
                      array={side.array}
                      state={side.visualState}
                      actionText={side.currentAction}
                      accent={ALGORITHM_META[key].accent}
                      heatmap={heatmap}
                      ghostMode={ghostMode}
                      trailMode={trailMode}
                      beatMode={beatMode}
                      showLegend={false}
                      compact
                    />
                  );
                })}
              </div>

              {/* Leaderboard */}
              <div className="glass-card rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-glass">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-amber-300/80">Algorithm Battle</p>
                    <h2 className="text-2xl font-semibold text-white">Leaderboard</h2>
                  </div>
                  {allBattleState.allDone && allBattleState.winner && (
                    <span className="rounded-full border border-amber-400/30 bg-amber-400/15 px-4 py-2 text-sm font-semibold text-amber-200">
                      Winner: {allBattleState.winner === 'tie' ? 'Tie' : ALGORITHM_META[allBattleState.winner].name}
                    </span>
                  )}
                </div>
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full text-sm text-slate-200">
                    <thead>
                      <tr className="border-b border-white/10 text-left text-xs uppercase tracking-[0.2em] text-slate-400">
                        <th className="pb-3 pr-4">Rank</th>
                        <th className="pb-3 pr-4">Algorithm</th>
                        <th className="pb-3 pr-4">Steps</th>
                        <th className="pb-3 pr-4">Comparisons</th>
                        <th className="pb-3 pr-4">Swaps</th>
                        <th className="pb-3 pr-4">Accesses</th>
                        <th className="pb-3">Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(Object.entries(allBattleState.sides) as [AlgorithmKey, BattleSide][])
                        .sort(([, a], [, b]) => a.metrics.steps - b.metrics.steps)
                        .map(([key, side], index) => (
                          <tr key={key} className={`border-b border-white/5 transition ${allBattleState.winner === key ? 'bg-amber-500/5' : ''}`}>
                            <td className="py-3 pr-4 font-semibold text-white">{index + 1}</td>
                            <td className="py-3 pr-4 font-medium text-cyan-200">{ALGORITHM_META[key].name}</td>
                            <td className="py-3 pr-4">{side.metrics.steps}</td>
                            <td className="py-3 pr-4">{side.metrics.comparisons}</td>
                            <td className="py-3 pr-4">{side.metrics.swaps}</td>
                            <td className="py-3 pr-4">{side.metrics.accesses}</td>
                            <td className="py-3">{side.metrics.elapsed.toFixed(1)}s</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </ErrorBoundary>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[2.2fr,1fr]">
            <ErrorBoundary>
              <div className="space-y-6">
                <SortingVisualizer
                  title="Primary array"
                  algorithm={algorithm}
                  personality={currentMeta.personality}
                  array={sortState.array}
                  state={sortState.visualState}
                  actionText={currentDescription}
                  accent={currentMeta.accent}
                  heatmap={heatmap}
                  ghostMode={ghostMode}
                  trailMode={trailMode}
                  beatMode={beatMode}
                  showLegend
                />
              </div>
            </ErrorBoundary>

            <ErrorBoundary>
              <div className="space-y-6">
                <MetricsPanel
                  comparisons={sortState.metrics.comparisons}
                  swaps={sortState.metrics.swaps}
                  accesses={sortState.metrics.accesses}
                  steps={sortState.metrics.steps}
                  elapsed={sortState.metrics.elapsed}
                />
                <AlgorithmInfo
                  algorithm={algorithm}
                  meta={currentMeta}
                  activeLine={currentLine}
                  compareCount={sortState.metrics.comparisons}
                  swapCount={sortState.metrics.swaps}
                  accesses={sortState.metrics.accesses}
                />
              </div>
            </ErrorBoundary>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;

