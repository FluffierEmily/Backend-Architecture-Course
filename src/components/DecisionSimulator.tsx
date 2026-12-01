import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Cpu,
  DollarSign,
  Gauge,
  Play,
  Users,
  Wrench,
} from 'lucide-react';
import { ARCHITECTURE_META, ARCHITECTURE_META_BY_ID } from '../data/courseMeta';
import { SIMULATOR_SCENARIOS } from '../data/simulatorScenarios';
import type { ArchitectureId, SimulatorOutcome } from '../types/course';
import { readUiState, usePersistedState, writeUiState } from '../hooks/usePersistedState';
import { useSwipeNavigation } from '../hooks/useSwipeNavigation';
import {
  ArchitectureIcon,
  ArchitectureIconBadge,
  ARCHITECTURE_VISUALS,
} from './ArchitectureIcon';
import { CalloutBox } from './CalloutBox';
import { CourseText } from './CourseText';
import { SubPanel, SurfaceCard } from './SurfaceCard';

interface DecisionSimulatorProps {
  completedChoices: Record<string, ArchitectureId>;
  onRecordChoice: (scenarioId: string, chosen: ArchitectureId) => void;
  initialScenarioId?: string | null;
  onScenarioChange?: (scenarioId: string) => void;
}

const VERDICT_STYLES: Record<
  SimulatorOutcome['verdict'],
  { label: string; badge: string; accent: string }
> = {
  'best-fit': {
    label: 'Best Fit',
    badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    accent: 'border-l-emerald-500',
  },
  viable: {
    label: 'Viable with Trade-offs',
    badge: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    accent: 'border-l-sky-500',
  },
  'over-engineered': {
    label: 'Over-Engineered',
    badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    accent: 'border-l-amber-500',
  },
  risky: {
    label: 'Risky Bottleneck',
    badge: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
    accent: 'border-l-rose-500',
  },
};

const SCORE_AXES: { key: keyof SimulatorOutcome['scores']; label: string }[] = [
  { key: 'devSpeed', label: 'Development Speed' },
  { key: 'opsSimplicity', label: 'Ops Simplicity' },
  { key: 'scaling', label: 'Scaling Fit' },
  { key: 'costEfficiency', label: 'Cost Efficiency' },
  { key: 'faultIsolation', label: 'Fault Isolation' },
];

const VALID_ARCH_IDS = new Set<string>(ARCHITECTURE_META.map((m) => m.id));
const isScenarioIdx = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < SIMULATOR_SCENARIOS.length;
const isBoolean = (v: unknown): v is boolean => typeof v === 'boolean';
const isArchIdOrNull = (v: unknown): v is ArchitectureId | null =>
  v === null || (typeof v === 'string' && VALID_ARCH_IDS.has(v));

export function DecisionSimulator({
  completedChoices,
  onRecordChoice,
  initialScenarioId = null,
  onScenarioChange,
}: DecisionSimulatorProps) {
  const [scenarioIdx, setScenarioIdx] = usePersistedState<number>(
    'simulator.scenarioIdx',
    0,
    isScenarioIdx
  );
  const [jumpOpen, setJumpOpen] = useState(false);
  const jumpRef = useRef<HTMLDivElement | null>(null);
  const scenario = SIMULATOR_SCENARIOS[scenarioIdx] ?? SIMULATOR_SCENARIOS[0];

  const [selectedArch, setSelectedArchState] = useState<ArchitectureId | null>(
    () =>
      readUiState<ArchitectureId | null>(
        `simulator.draft.${scenario.id}`,
        completedChoices[scenario.id] ?? null,
        isArchIdOrNull
      ) ??
      completedChoices[scenario.id] ??
      null
  );
  const [simulatedArch, setSimulatedArch] = useState<ArchitectureId | null>(
    completedChoices[scenario.id] ?? null
  );
  const [showCompareAll, setShowCompareAll] = usePersistedState<boolean>(
    'simulator.showCompareAll',
    false,
    isBoolean
  );
  const [showMitigations, setShowMitigations] = useState(false);

  const setSelectedArch = (arch: ArchitectureId | null) => {
    setSelectedArchState(arch);
    writeUiState(`simulator.draft.${scenario.id}`, arch);
  };

  const handleSelectScenario = (index: number) => {
    const nextScenario = SIMULATOR_SCENARIOS[index];
    setScenarioIdx(index);
    onScenarioChange?.(nextScenario.id);
    const savedCompleted = completedChoices[nextScenario.id] ?? null;
    const savedDraft = readUiState<ArchitectureId | null>(
      `simulator.draft.${nextScenario.id}`,
      savedCompleted,
      isArchIdOrNull
    );
    setSelectedArchState(savedDraft ?? savedCompleted);
    setSimulatedArch(savedCompleted);
    setShowCompareAll(false);
    setShowMitigations(false);
    setJumpOpen(false);
  };

  useEffect(() => {
    if (!initialScenarioId) return;
    const matchIdx = SIMULATOR_SCENARIOS.findIndex((s) => s.id === initialScenarioId);
    if (matchIdx >= 0 && matchIdx !== scenarioIdx) {
      const nextScenario = SIMULATOR_SCENARIOS[matchIdx];
      setScenarioIdx(matchIdx);
      const savedCompleted = completedChoices[nextScenario.id] ?? null;
      const savedDraft = readUiState<ArchitectureId | null>(
        `simulator.draft.${nextScenario.id}`,
        savedCompleted,
        isArchIdOrNull
      );
      setSelectedArchState(savedDraft ?? savedCompleted);
      setSimulatedArch(savedCompleted);
      setShowCompareAll(false);
      setShowMitigations(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialScenarioId]);

  const handleRunSimulation = () => {
    if (!selectedArch) return;
    setSimulatedArch(selectedArch);
    setShowMitigations(false);
    onRecordChoice(scenario.id, selectedArch);
  };

  const outcome = simulatedArch ? scenario.outcomes[simulatedArch] : null;
  const bestFitOutcome = scenario.outcomes[scenario.bestFit];
  const bestFitModule = ARCHITECTURE_META_BY_ID[scenario.bestFit];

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

  const scenarioSwipeHandlers = useSwipeNavigation({
    onSwipeLeft:
      scenarioIdx < SIMULATOR_SCENARIOS.length - 1
        ? () => handleSelectScenario(scenarioIdx + 1)
        : undefined,
    onSwipeRight:
      scenarioIdx > 0 ? () => handleSelectScenario(scenarioIdx - 1) : undefined,
  });

  return (
    <div className="space-y-6">
      {/* Unified Calm Case Card (Matches FoundationsPlayground layout) */}
      <SurfaceCard {...scenarioSwipeHandlers}>
        {/* Slim Progress Track + Jump Dropdown inside the card */}
        <div className="mb-5 space-y-3 sm:mb-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div ref={jumpRef} className="relative min-w-0">
              <button
                type="button"
                onClick={() => setJumpOpen((o) => !o)}
                aria-expanded={jumpOpen}
                className="inline-flex max-w-full items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-stone-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <span className="truncate">
                  Case {scenarioIdx + 1} of {SIMULATOR_SCENARIOS.length} · {scenario.company}
                </span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-70" />
              </button>

              {jumpOpen && (
                <div className="absolute left-0 z-20 mt-1.5 max-h-80 w-[min(20rem,calc(100vw-3rem))] overflow-y-auto rounded-md border border-stone-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-[#0f172a]">
                  {SIMULATOR_SCENARIOS.map((s, idx) => {
                    const savedChoice = completedChoices[s.id];
                    const hitBestFit = savedChoice === s.bestFit;
                    const isCurrent = idx === scenarioIdx;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleSelectScenario(idx)}
                        className={`flex w-full items-center justify-between gap-2 rounded-sm px-3 py-2.5 text-left text-xs font-medium transition ${
                          isCurrent
                            ? 'bg-indigo-500/15 font-semibold text-indigo-700 dark:text-indigo-300'
                            : 'text-slate-700 hover:bg-stone-100 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="truncate">
                          {idx + 1}. {s.company}: {s.title}
                        </span>
                        {savedChoice && (
                          <Check
                            className={`h-3.5 w-3.5 shrink-0 ${
                              hitBestFit ? 'text-emerald-500' : 'text-amber-400'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                disabled={scenarioIdx === 0}
                onClick={() => handleSelectScenario(scenarioIdx - 1)}
                aria-label="Previous case"
                className="rounded-sm p-2 text-slate-500 transition hover:bg-stone-100 hover:text-slate-900 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={scenarioIdx === SIMULATOR_SCENARIOS.length - 1}
                onClick={() => handleSelectScenario(scenarioIdx + 1)}
                aria-label="Next case"
                className="rounded-sm p-2 text-slate-500 transition hover:bg-stone-100 hover:text-slate-900 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Quiet Segmented Progress Track */}
          <div className="flex gap-1.5" aria-hidden="true">
            {SIMULATOR_SCENARIOS.map((s, idx) => {
              const saved = completedChoices[s.id];
              const isCurrent = idx === scenarioIdx;
              const isBest = saved === s.bestFit;
              return (
                <button
                  key={s.id}
                  type="button"
                  tabIndex={-1}
                  title={`Case ${idx + 1}: ${s.company}`}
                  onClick={() => handleSelectScenario(idx)}
                  className={`h-1.5 flex-1 rounded-xs transition-colors ${
                    isCurrent
                      ? 'bg-indigo-500'
                      : isBest
                      ? 'bg-emerald-500/70'
                      : saved
                      ? 'bg-amber-400/70'
                      : 'bg-stone-200 hover:bg-stone-300 dark:bg-slate-700/80 dark:hover:bg-slate-600'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Brief Heading & Story */}
        <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-white">
          <CourseText text={scenario.title} />
        </h2>
        <p className="mt-3 text-sm leading-7 text-slate-700 dark:text-slate-200">
          <CourseText text={scenario.brief} />
        </p>

        {/* Constraints Grid */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Users, label: 'Team Size', value: scenario.constraints.teamSize },
            { icon: Gauge, label: 'Traffic Profile', value: scenario.constraints.trafficPattern },
            { icon: DollarSign, label: 'Budget & Ops', value: scenario.constraints.budgetOps },
            {
              icon: Cpu,
              label: 'Consistency / SLA',
              value: scenario.constraints.latencyConsistency,
            },
            { icon: Clock, label: 'Time to Market', value: scenario.constraints.timeToMarket },
          ].map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="rounded-md border border-stone-200 bg-stone-50 p-3.5 dark:border-slate-700/80 dark:bg-[#0f172a]/70"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Icon className="h-3.5 w-3.5 text-indigo-500" />
                <CourseText text={label} />
              </div>
              <p className="mt-1 text-sm font-medium leading-snug text-slate-800 dark:text-slate-200">
                <CourseText text={value} />
              </p>
            </div>
          ))}
        </div>

        {/* Architecture Picker */}
        <div className="mt-7 border-t border-stone-200 pt-6 dark:border-slate-700/80">
          <p className="mb-3.5 text-sm font-bold text-slate-900 dark:text-white">
            Which architecture do you recommend for {scenario.company}?
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {ARCHITECTURE_META.map((arch) => {
              const isPicked = selectedArch === arch.id;
              const visual = ARCHITECTURE_VISUALS[arch.id];
              return (
                <button
                  key={arch.id}
                  type="button"
                  onClick={() => setSelectedArch(arch.id)}
                  className={`flex items-start gap-3 rounded-md border p-4 text-left transition ${
                    isPicked
                      ? `${visual.activeBorder} ${visual.activeBg} ring-1 ring-indigo-500/30`
                      : `border-stone-200 bg-stone-50 dark:border-slate-700/80 dark:bg-[#0f172a]/70 ${visual.hoverBorder}`
                  }`}
                >
                  <ArchitectureIconBadge architectureId={arch.id} size="sm" className="mt-0.5" />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {arch.shortName}
                    </span>
                    <span className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
                      {arch.tagline}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <button
              type="button"
              disabled={!selectedArch}
              onClick={handleRunSimulation}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
            >
              <Play className="h-4 w-4" />
              Run Architecture Simulation
            </button>

            {simulatedArch && scenarioIdx < SIMULATOR_SCENARIOS.length - 1 && (
              <button
                type="button"
                onClick={() => handleSelectScenario(scenarioIdx + 1)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-stone-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-stone-50 sm:w-auto dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Next Scenario
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </SurfaceCard>

      {/* Calm Simulation Outcome Card (Clean left accent instead of loud full-card tint) */}
      {outcome && simulatedArch && (
        <SurfaceCard className={`border-l-4 ${VERDICT_STYLES[outcome.verdict].accent}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <ArchitectureIcon architectureId={simulatedArch} className="h-4 w-4" colored />
              <span>6-Month Outcome · {ARCHITECTURE_META_BY_ID[simulatedArch].name}</span>
            </span>
            <span
              className={`rounded-sm px-2.5 py-1 text-xs font-bold ${VERDICT_STYLES[outcome.verdict].badge}`}
            >
              {VERDICT_STYLES[outcome.verdict].label}
            </span>
          </div>

          <h3 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
            <CourseText text={outcome.headline} />
          </h3>

          <p className="mt-3 text-sm leading-7 text-slate-700 dark:text-slate-200">
            <CourseText text={outcome.sixMonthsLater} />
          </p>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            {/* What Worked & Pain Points */}
            <SubPanel className="space-y-4">
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" /> What Worked
                </p>
                <ul className="space-y-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                  {outcome.whatWorked.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="text-emerald-500">•</span>
                      <span>
                        <CourseText text={item} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border-t border-stone-200 pt-4 dark:border-slate-700/80">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="h-4 w-4" /> Trade-offs &amp; Pain Points
                </p>
                <ul className="space-y-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                  {outcome.whatHurt.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="text-amber-500">•</span>
                      <span>
                        <CourseText text={item} />
                      </span>
                    </li>
                  ))}
                </ul>

                {outcome.howToMitigate && outcome.howToMitigate.length > 0 && (
                  <div className="mt-3.5 pt-3 border-t border-stone-200/80 dark:border-slate-700/70">
                    <button
                      type="button"
                      onClick={() => setShowMitigations((prev) => !prev)}
                      aria-expanded={showMitigations}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 transition hover:text-indigo-500 dark:text-indigo-300"
                    >
                      <Wrench className="h-3.5 w-3.5" />
                      {showMitigations
                        ? 'Hide how teams solve these'
                        : `How teams solve these (${outcome.howToMitigate.length})`}
                      {showMitigations ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>

                    {showMitigations && (
                      <CalloutBox type="insight" compact className="mt-2.5">
                        <ul className="space-y-2 text-xs leading-6 text-slate-700 dark:text-slate-200">
                          {outcome.howToMitigate.map((fix) => (
                            <li key={fix} className="flex gap-2">
                              <span className="font-bold text-indigo-500">→</span>
                              <span>
                                <CourseText text={fix} />
                              </span>
                            </li>
                          ))}
                        </ul>
                      </CalloutBox>
                    )}
                  </div>
                )}
              </div>
            </SubPanel>

            {/* 5-Axis Trade-Off Scorecard */}
            <SubPanel>
              <div className="mb-4 flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Trade-Off Scorecard (1-5)
                </p>
                {simulatedArch !== scenario.bestFit && (
                  <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    Marker = {bestFitModule.shortName}
                  </span>
                )}
              </div>

              <div className="space-y-3.5">
                {SCORE_AXES.map(({ key, label }) => {
                  const score = outcome.scores[key];
                  const bestScore = bestFitOutcome.scores[key];
                  return (
                    <div key={key}>
                      <div className="mb-1.5 flex justify-between text-xs font-medium">
                        <span className="text-slate-700 dark:text-slate-300">{label}</span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white">
                          {score}/5
                        </span>
                      </div>
                      <div className="relative h-2 overflow-hidden rounded-xs bg-stone-200 dark:bg-slate-800">
                        <div
                          className="h-full rounded-xs bg-indigo-500 transition-all duration-500"
                          style={{ width: `${(score / 5) * 100}%` }}
                        />
                        {simulatedArch !== scenario.bestFit && (
                          <div
                            title={`${bestFitModule.shortName}: ${bestScore}/5`}
                            className="absolute top-0 bottom-0 w-1 bg-emerald-400"
                            style={{ left: `calc(${(bestScore / 5) * 100}% - 2px)` }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {simulatedArch !== scenario.bestFit && (
                <CalloutBox
                  type="success"
                  title="Recommended Best Fit:"
                  inlineTitle
                  compact
                  icon={
                    <ArchitectureIcon
                      architectureId={scenario.bestFit}
                      className="h-4 w-4"
                      colored
                    />
                  }
                  className="mt-5"
                >
                  {bestFitModule.name}. {bestFitOutcome.headline}
                </CalloutBox>
              )}

              {scenario.hybridNote && (
                <CalloutBox
                  type="insight"
                  title="Pragmatic Hybrid Pairing:"
                  inlineTitle
                  compact
                  className="mt-3"
                >
                  <CourseText text={scenario.hybridNote} />
                </CalloutBox>
              )}
            </SubPanel>
          </div>

          {/* Compare All 4 Options Disclosure */}
          <div className="mt-6 border-t border-stone-200 pt-5 dark:border-slate-700/80">
            <button
              type="button"
              onClick={() => setShowCompareAll((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 transition hover:text-indigo-500 dark:text-indigo-300"
            >
              {showCompareAll ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
              {showCompareAll
                ? 'Hide All 4 Comparisons'
                : 'Compare All 4 Architectures on This Brief'}
            </button>

            {showCompareAll && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {ARCHITECTURE_META.map((arch) => {
                  const o = scenario.outcomes[arch.id];
                  const style = VERDICT_STYLES[o.verdict];
                  return (
                    <div
                      key={arch.id}
                      className="rounded-md border border-stone-200 bg-stone-50 p-4 dark:border-slate-700/80 dark:bg-[#0f172a]/70"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                          <ArchitectureIcon architectureId={arch.id} className="h-4 w-4" colored />
                          {arch.shortName}
                        </span>
                        <span
                          className={`rounded-sm px-2 py-0.5 text-[10px] font-bold ${style.badge}`}
                        >
                          {style.label}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-300">
                        <CourseText text={o.headline} />
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </SurfaceCard>
      )}
    </div>
  );
}
