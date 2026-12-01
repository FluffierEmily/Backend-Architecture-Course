import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Database,
  FlaskConical,
  Gauge,
  GitBranch,
  Globe,
  HardDrive,
  HeartPulse,
  KeyRound,
  Layers,
  Lock,
  Radio,
  Rocket,
  Scale,
  Shield,
  Zap,
} from 'lucide-react';
import { ARCHITECTURE_META_BY_ID } from '../data/courseMeta';
import { FOUNDATION_BLOCKS } from '../data/foundations';
import type { FoundationBlock } from '../types/course';
import { AvailabilityAndOutboxLab, CircuitBreakerLab } from './ResilienceLabs';
import { FoundationDiagram, hasFoundationDiagram } from './FoundationDiagram';
import { ImplementationDrawer } from './ImplementationDrawer';
import { CalloutBox } from './CalloutBox';
import { CourseText } from './CourseText';
import { ArchitectureIcon } from './ArchitectureIcon';
import { SurfaceCard } from './SurfaceCard';
import { usePersistedState } from '../hooks/usePersistedState';
import { useSwipeNavigation } from '../hooks/useSwipeNavigation';

const BLOCK_ICONS: Record<FoundationBlock['icon'], typeof Globe> = {
  globe: Globe,
  shield: Shield,
  database: Database,
  layers: Layers,
  zap: Zap,
  scale: Scale,
  cpu: Cpu,
  gauge: Gauge,
  activity: Activity,
  lock: Lock,
  'git-branch': GitBranch,
  'flask-conical': FlaskConical,
  'key-round': KeyRound,
  radio: Radio,
  'hard-drive': HardDrive,
  rocket: Rocket,
  building: Building2,
  'heart-pulse': HeartPulse,
};

export const FOUNDATION_LAB_ORDER = ['spike', 'breaker', 'reliability'] as const;
export type FoundationLabId = (typeof FOUNDATION_LAB_ORDER)[number];

interface FoundationsPlaygroundProps {
  section?: 'blocks' | 'lab' | 'both';
  onFinishBlocks?: () => void;
  activeLab?: FoundationLabId;
  onSelectLab?: (lab: FoundationLabId) => void;
}

const isBlockIndex = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < FOUNDATION_BLOCKS.length;
const isStringArray = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((item) => typeof item === 'string');
export const isFoundationLabId = (v: unknown): v is FoundationLabId =>
  v === 'spike' || v === 'breaker' || v === 'reliability';

export function FoundationsPlayground({
  section = 'both',
  onFinishBlocks,
  activeLab: controlledActiveLab,
  onSelectLab,
}: FoundationsPlaygroundProps) {
  const [activeIndex, setActiveIndex] = usePersistedState<number>(
    'foundations.activeBlockIdx',
    0,
    isBlockIndex
  );
  const [visitedIds, setVisitedIds] = usePersistedState<string[]>(
    'foundations.visitedBlockIds',
    [FOUNDATION_BLOCKS[0].id],
    isStringArray
  );
  const [jumpOpen, setJumpOpen] = useState(false);
  const jumpRef = useRef<HTMLDivElement | null>(null);
  const [trafficSpike, setTrafficSpike] = useState(false);
  const [internalActiveLab, setInternalActiveLab] = usePersistedState<FoundationLabId>(
    'foundations.activeLab',
    'spike',
    isFoundationLabId
  );
  const activeLab = controlledActiveLab ?? internalActiveLab;
  const setActiveLab = (next: FoundationLabId) => {
    if (onSelectLab) {
      onSelectLab(next);
    } else {
      setInternalActiveLab(next);
    }
  };

  const activeBlock = FOUNDATION_BLOCKS[activeIndex] ?? FOUNDATION_BLOCKS[0];
  const ActiveIcon = BLOCK_ICONS[activeBlock.icon];

  const selectBlock = (index: number) => {
    setActiveIndex(index);
    setJumpOpen(false);
    const id = FOUNDATION_BLOCKS[index]?.id;
    if (id) {
      setVisitedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  };

  useEffect(() => {
    if (!jumpOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (jumpRef.current && !jumpRef.current.contains(e.target as Node)) {
        setJumpOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setJumpOpen(false);
    };
    window.addEventListener('pointerdown', handlePointerDown, true);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [jumpOpen]);

  const activeLabIdx = FOUNDATION_LAB_ORDER.indexOf(activeLab);

  const blocksSwipeHandlers = useSwipeNavigation({
    enabled: section === 'blocks' || section === 'both',
    onSwipeLeft:
      activeIndex < FOUNDATION_BLOCKS.length - 1
        ? () => selectBlock(activeIndex + 1)
        : onFinishBlocks,
    onSwipeRight: activeIndex > 0 ? () => selectBlock(activeIndex - 1) : undefined,
  });

  const labSwipeHandlers = useSwipeNavigation({
    enabled: section === 'lab' || section === 'both',
    onSwipeLeft:
      activeLabIdx < FOUNDATION_LAB_ORDER.length - 1
        ? () => setActiveLab(FOUNDATION_LAB_ORDER[activeLabIdx + 1])
        : undefined,
    onSwipeRight:
      activeLabIdx > 0 ? () => setActiveLab(FOUNDATION_LAB_ORDER[activeLabIdx - 1]) : undefined,
  });

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* PART 1: Open Main-Content Lesson Panel (Flush under page header, no card chrome) */}
      {(section === 'blocks' || section === 'both') && (
        <section className="pt-4 sm:pt-5" {...blocksSwipeHandlers}>
          {/* Slim Progress Bar + Quiet Controls */}
          <div className="mb-5 space-y-2.5 sm:mb-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div ref={jumpRef} className="relative">
                <button
                  type="button"
                  onClick={() => setJumpOpen((o) => !o)}
                  aria-expanded={jumpOpen}
                  className="-ml-2.5 inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-stone-200/60 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <span>
                    Block {activeIndex + 1} of {FOUNDATION_BLOCKS.length}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                </button>

                {jumpOpen && (
                  <div className="absolute left-0 z-20 mt-1.5 max-h-80 w-[min(20rem,calc(100vw-3rem))] overflow-y-auto rounded-md border border-stone-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-[#0f172a]">
                    {FOUNDATION_BLOCKS.map((block, index) => {
                      const isCurrent = index === activeIndex;
                      const isVisited = visitedIds.includes(block.id);
                      return (
                        <button
                          key={block.id}
                          type="button"
                          onClick={() => selectBlock(index)}
                          className={`flex w-full items-center justify-between gap-2 rounded-sm px-3 py-2.5 text-left text-xs font-medium transition ${
                            isCurrent
                              ? 'bg-indigo-500/15 font-semibold text-indigo-700 dark:text-indigo-300'
                              : 'text-slate-700 hover:bg-stone-100 dark:text-slate-300 dark:hover:bg-slate-800'
                          }`}
                        >
                          <span className="truncate">
                            {index + 1}. {block.name}
                          </span>
                          {isVisited && (
                            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="-mr-2 flex items-center gap-1">
                <button
                  type="button"
                  disabled={activeIndex === 0}
                  onClick={() => selectBlock(Math.max(0, activeIndex - 1))}
                  aria-label="Previous foundation block"
                  className="rounded-sm p-2 text-slate-500 transition hover:bg-stone-100 hover:text-slate-900 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={activeIndex === FOUNDATION_BLOCKS.length - 1}
                  onClick={() =>
                    selectBlock(Math.min(FOUNDATION_BLOCKS.length - 1, activeIndex + 1))
                  }
                  aria-label="Next foundation block"
                  className="rounded-sm p-2 text-slate-500 transition hover:bg-stone-100 hover:text-slate-900 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Quiet Segmented Progress Track */}
            <div className="flex gap-1.5" aria-hidden="true">
              {FOUNDATION_BLOCKS.map((block, index) => {
                const isCurrent = index === activeIndex;
                const isVisited = visitedIds.includes(block.id);
                return (
                  <button
                    key={block.id}
                    type="button"
                    tabIndex={-1}
                    title={`${index + 1}. ${block.name}`}
                    onClick={() => selectBlock(index)}
                    className={`h-1.5 flex-1 rounded-xs transition-colors ${
                      isCurrent
                        ? 'bg-indigo-500'
                        : isVisited
                        ? 'bg-indigo-400/40 hover:bg-indigo-400/70'
                        : 'bg-stone-200 hover:bg-stone-300 dark:bg-slate-700/80 dark:hover:bg-slate-600'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Lesson Heading */}
          <div className="flex items-start gap-3 sm:items-center">
            <div className="shrink-0 rounded-md bg-indigo-500/15 p-2.5 text-indigo-600 dark:text-indigo-300">
              <ActiveIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-white">
                <CourseText text={activeBlock.name} />
              </h2>
            </div>
          </div>
          <p className="mt-2.5 text-sm leading-6 text-slate-600 dark:text-slate-300">
            <CourseText text={activeBlock.oneLiner} />
          </p>

          {/* Content Blocks */}
          <div className="mt-6 space-y-5">
            <CalloutBox type="info" title="Real-World Analogy">
              <p className="text-sm leading-7 text-slate-800 dark:text-slate-100">
                <CourseText text={activeBlock.realWorldAnalogy} />
              </p>
            </CalloutBox>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                How It Works in Backends
              </p>
              <p className="mt-1.5 text-sm leading-7 text-slate-700 dark:text-slate-200">
                <CourseText text={activeBlock.howItWorks} />
              </p>
            </div>

            {hasFoundationDiagram(activeBlock.id) && (
              <FoundationDiagram blockId={activeBlock.id} />
            )}

            <CalloutBox
              type="warning"
              title="Beginner Watch-Out"
              icon={<AlertTriangle className="h-3.5 w-3.5" />}
            >
              <p className="text-sm leading-7 text-slate-800 dark:text-slate-100">
                <CourseText text={activeBlock.beginnerWatchOut} />
              </p>
            </CalloutBox>

            {activeBlock.howToImplement && activeBlock.howToImplement.length > 0 && (
              <ImplementationDrawer
                recipes={activeBlock.howToImplement}
                triggerLabel="How to Implement"
              />
            )}
          </div>

          {/* Single Primary Action Footer */}
          <div className="mt-7 flex flex-col gap-4 pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between dark:border-slate-700/80">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Used in:</span>
              {activeBlock.relevantArchitectures.map((archId) => {
                const mod = ARCHITECTURE_META_BY_ID[archId];
                return (
                  <Link
                    key={archId}
                    to={`/modules/${archId}`}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-stone-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 transition hover:border-indigo-400/60 hover:text-indigo-600 sm:py-1 dark:border-slate-700/80 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:border-indigo-400/50 dark:hover:text-indigo-300"
                  >
                    <ArchitectureIcon architectureId={archId} className="h-3.5 w-3.5" colored />
                    {mod.shortName}
                  </Link>
                );
              })}
            </div>

            {activeIndex < FOUNDATION_BLOCKS.length - 1 ? (
              <button
                type="button"
                onClick={() => selectBlock(activeIndex + 1)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-500 sm:w-auto"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4 shrink-0" />
              </button>
            ) : onFinishBlocks ? (
              <button
                type="button"
                onClick={onFinishBlocks}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-500 sm:w-auto"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4 shrink-0" />
              </button>
            ) : null}
          </div>
        </section>
      )}

      {/* PART 2: Interactive Mini-Labs (1 calm lab at a time via clean switcher) */}
      {(section === 'lab' || section === 'both') && (
        <div
          className={`space-y-4 ${section === 'lab' ? 'pt-5 sm:pt-6' : ''}`}
          {...labSwipeHandlers}
        >
          <div
            className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-x-visible sm:pb-0"
            role="tablist"
            aria-label="Interactive labs"
          >
            {(
              [
                { id: 'spike', label: 'Lab 1 · Traffic Spike (Sync vs. Queue)' },
                { id: 'breaker', label: 'Lab 2 · Circuit Breaker States' },
                { id: 'reliability', label: 'Lab 3 · Availability Math & Outbox Crash' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeLab === tab.id}
                onClick={() => setActiveLab(tab.id)}
                className={`shrink-0 whitespace-nowrap rounded-md px-3.5 py-2.5 text-xs font-semibold transition sm:py-2 ${
                  activeLab === tab.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-stone-100 text-slate-700 hover:bg-stone-200 dark:bg-[#162033] dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <SurfaceCard>
            {activeLab === 'spike' && (
              <>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Interactive Mini-Lab
                    </span>
                    <h2 className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl dark:text-white">
                      Why Queues &amp; Async Matter During Traffic Spikes
                    </h2>
                    <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      <CourseText text="Toggle a 10x burst of PDF and image jobs to compare a direct synchronous server against a queue-buffered worker backend." />
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTrafficSpike((prev) => !prev)}
                    className={`w-full shrink-0 rounded-md px-4 py-2.5 text-xs font-bold text-white shadow-xs transition sm:w-auto ${
                      trafficSpike
                        ? 'bg-emerald-600 hover:bg-emerald-500'
                        : 'bg-indigo-600 hover:bg-indigo-500'
                    }`}
                  >
                    {trafficSpike
                      ? 'Reset to Normal Load (20 req/s)'
                      : 'Trigger 10x Flash Spike (200 req/s)'}
                  </button>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2 md:gap-5">
                  {/* Direct Sync */}
                  <div
                    className={`rounded-md border p-4 transition sm:p-5 ${
                      trafficSpike
                        ? 'border-rose-500/40 bg-rose-500/10'
                        : 'border-stone-200 bg-stone-50 dark:border-slate-700/80 dark:bg-[#0f172a]/70'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        1. Direct Synchronous Server
                      </span>
                      <span
                        className={`rounded-sm px-2 py-0.5 text-[11px] font-bold ${
                          trafficSpike
                            ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                            : 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {trafficSpike ? 'OVERLOADED (503 Errors!)' : 'Healthy'}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2.5 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-600 dark:text-slate-400">
                          <CourseText text="Server CPU & Memory" />
                        </span>
                        <span className="text-right font-mono font-bold text-slate-900 dark:text-white">
                          {trafficSpike ? '100% Saturated' : '32%'}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-xs bg-stone-200 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-xs transition-all duration-500 ${
                            trafficSpike ? 'w-full bg-rose-500' : 'w-1/3 bg-emerald-500'
                          }`}
                        />
                      </div>
                      <div className="flex justify-between gap-2 pt-1">
                        <span className="text-slate-600 dark:text-slate-400">Dropped Requests</span>
                        <span className="text-right font-mono font-bold text-rose-600 dark:text-rose-400">
                          {trafficSpike ? '140 req/sec failed (504 Timeout)' : '0'}
                        </span>
                      </div>
                    </div>
                    <p className="mt-3.5 text-xs leading-6 text-slate-600 dark:text-slate-300">
                      <CourseText
                        text={
                          trafficSpike
                            ? 'Because the HTTP handler waits for heavy work to finish, all worker threads fill up and new users hit timeouts.'
                            : 'Under steady low traffic, synchronous handling is simple and fast.'
                        }
                      />
                    </p>
                  </div>

                  {/* Queue Buffered */}
                  <div
                    className={`rounded-md border p-4 transition sm:p-5 ${
                      trafficSpike
                        ? 'border-emerald-500/40 bg-emerald-500/10'
                        : 'border-stone-200 bg-stone-50 dark:border-slate-700/80 dark:bg-[#0f172a]/70'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        2. Queue-Buffered Async Workers
                      </span>
                      <span className="rounded-sm bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        {trafficSpike ? 'Absorbing Spike Smoothly' : 'Healthy'}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2.5 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-600 dark:text-slate-400">
                          Queue Buffer Depth
                        </span>
                        <span className="text-right font-mono font-bold text-slate-900 dark:text-white">
                          {trafficSpike ? '160 jobs queued' : '0 jobs queued'}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-xs bg-stone-200 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-xs transition-all duration-500 ${
                            trafficSpike ? 'w-3/4 bg-amber-400' : 'w-[8%] bg-emerald-500'
                          }`}
                        />
                      </div>
                      <div className="flex justify-between gap-2 pt-1">
                        <span className="text-slate-600 dark:text-slate-400">Dropped Requests</span>
                        <span className="text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          0 (all replied 202 Accepted)
                        </span>
                      </div>
                    </div>
                    <p className="mt-3.5 text-xs leading-6 text-slate-600 dark:text-slate-300">
                      <CourseText
                        text={
                          trafficSpike
                            ? 'The API replies 202 in milliseconds and puts jobs in the queue. Workers process the backlog steadily without crashing.'
                            : 'Workers process incoming jobs immediately while keeping latency predictable.'
                        }
                      />
                    </p>
                  </div>
                </div>
              </>
            )}

            {activeLab === 'breaker' && <CircuitBreakerLab />}
            {activeLab === 'reliability' && <AvailabilityAndOutboxLab />}
          </SurfaceCard>
        </div>
      )}
    </div>
  );
}
