import {
  lazy,
  startTransition,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertOctagon,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { ARCHITECTURE_META, ARCHITECTURE_META_BY_ID } from '../data/courseMeta';
import { getLoadedArchitectureModule, loadArchitectureModule } from '../data/architectures/loaders';
import type { ArchitectureId, ArchitectureModule, CodeComparisonItem } from '../types/course';
import { ArchitectureDiagram } from '../components/ArchitectureDiagram';
import {
  ArchitectureIcon,
  ArchitectureIconBadge,
  ARCHITECTURE_VISUALS,
} from '../components/ArchitectureIcon';
import { MiniDecisionCheck } from '../components/MiniDecisionCheck';
import { PatternDiagram, hasPatternDiagram } from '../components/PatternDiagram';
import { ImplementationDrawer } from '../components/ImplementationDrawer';
import { CalloutBox } from '../components/CalloutBox';
import { CourseText } from '../components/CourseText';
import { PracticeProjectCard } from '../components/PracticeProjectCard';
import { SurfaceCard } from '../components/SurfaceCard';
import type { CourseProgressState } from '../hooks/useCourseProgress';
import { usePersistedState } from '../hooks/usePersistedState';
import { useSwipeNavigation } from '../hooks/useSwipeNavigation';
import { loadCodeComparison, prefetchCodeComparison } from '../routes/prefetch';

const CodeComparison = lazy(() =>
  loadCodeComparison().then((m) => ({ default: m.CodeComparison }))
);

function CodeComparisonFallback() {
  return (
    <div
      className="h-80 animate-pulse rounded-lg border border-stone-200 bg-white p-6 dark:border-slate-700/80 dark:bg-[#162033]"
      role="status"
      aria-label="Loading code comparison"
    />
  );
}

interface ModulePageProps {
  progress: CourseProgressState;
  onMarkSectionComplete: (sectionId: string) => void;
  onInspectComparison: (comparisonId: string) => void;
  onCompleteMiniCheck: (checkId: string) => void;
  onToggleMilestone: (milestoneId: string) => void;
  isPrerender?: boolean;
  codeComparisonComponent?: ComponentType<{
    item: CodeComparisonItem;
    onInspect?: (id: string) => void;
  }>;
}

const MODULE_STEPS = [
  { id: 'story', shortLabel: '1. Story', fullLabel: 'Overview & Real-World Story' },
  { id: 'diagram', shortLabel: '2. Visual Flow', fullLabel: 'Interactive Flow & Mental Models' },
  { id: 'code', shortLabel: '3. Code', fullLabel: 'Problematic vs. Refactored Code' },
  { id: 'practices', shortLabel: "4. Dos & Don'ts", fullLabel: 'Best Practices & Pitfalls' },
  { id: 'checks', shortLabel: '5. Quick Check', fullLabel: 'Test Your Intuition' },
  { id: 'projects', shortLabel: '6. Projects', fullLabel: 'Self-Paced Practice Projects' },
] as const;

type ModuleStepId = (typeof MODULE_STEPS)[number]['id'];

const isViewMode = (v: unknown): v is 'guided' | 'all' => v === 'guided' || v === 'all';
const isPracticeTab = (v: unknown): v is 'do' | 'avoid' => v === 'do' || v === 'avoid';
const isNumberArray = (v: unknown): v is number[] =>
  Array.isArray(v) && v.every((item) => typeof item === 'number' && Number.isInteger(item));

function ModuleLoadingSkeleton({ name }: { name: string }) {
  return (
    <div
      className="space-y-6 py-4"
      role="status"
      aria-live="polite"
      aria-label={`Loading ${name} module`}
    >
      <div className="h-8 w-64 animate-pulse rounded-md bg-stone-200 dark:bg-slate-800" />
      <div className="h-4 w-96 max-w-full animate-pulse rounded-sm bg-stone-200/80 dark:bg-slate-800/80" />
      <div className="h-56 w-full animate-pulse rounded-lg border border-stone-200 bg-white dark:border-slate-700/80 dark:bg-[#162033]" />
    </div>
  );
}

export function ModulePage(props: ModulePageProps) {
  const { slug } = useParams<{ slug: string }>();
  const archId =
    slug && Object.hasOwn(ARCHITECTURE_META_BY_ID, slug) ? (slug as ArchitectureId) : null;
  const meta = archId ? ARCHITECTURE_META_BY_ID[archId] : undefined;

  const [loadedMod, setLoadedMod] = useState<ArchitectureModule | null>(() =>
    archId ? (getLoadedArchitectureModule(archId) ?? null) : null
  );
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (!archId) return;
    setLoadFailed(false);
    const cached = getLoadedArchitectureModule(archId);
    if (cached) {
      setLoadedMod(cached);
      return;
    }
    let cancelled = false;
    setLoadedMod(null);
    void loadArchitectureModule(archId)
      .then((mod) => {
        if (!cancelled) {
          setLoadedMod(mod);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadFailed(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [archId]);

  if (!archId || !meta) {
    return <Navigate to="/" replace />;
  }

  const activeMod = loadedMod && loadedMod.id === archId ? loadedMod : getLoadedArchitectureModule(archId);
  if (loadFailed) {
    return (
      <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-700 dark:text-rose-200">
        Failed to load the {meta.name} module. Reload the page to try again.
      </div>
    );
  }
  if (!activeMod) {
    return <ModuleLoadingSkeleton name={meta.name} />;
  }

  return <ModulePageContent key={activeMod.id} mod={activeMod} {...props} />;
}

interface ModulePageContentProps extends ModulePageProps {
  mod: ArchitectureModule;
}

function ModulePageContent({
  mod,
  progress,
  onMarkSectionComplete,
  onInspectComparison,
  onCompleteMiniCheck,
  onToggleMilestone,
  isPrerender = false,
  codeComparisonComponent,
}: ModulePageContentProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const keyPrefix = `module.${mod.id}`;
  const [viewMode, setViewMode] = usePersistedState<'guided' | 'all'>(
    `${keyPrefix}.viewMode`,
    'guided',
    isViewMode
  );
  const [stepIdx, setStepIdx] = usePersistedState<number>(
    `${keyPrefix}.stepIdx`,
    0,
    (v): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < MODULE_STEPS.length
  );

  // Support deep linking via ?step=<story|diagram|code|practices|checks|projects>
  const requestedStepParam = searchParams.get('step');
  const requestedStepIdx = requestedStepParam
    ? MODULE_STEPS.findIndex((s) => s.id === requestedStepParam)
    : -1;
  useEffect(() => {
    if (requestedStepIdx >= 0) {
      setStepIdx(requestedStepIdx);
      setViewMode('guided');
    }
  }, [requestedStepIdx, setStepIdx, setViewMode]);

  const syncStepParam = (nextStepId: ModuleStepId | null) => {
    if (!searchParams.has('step')) return;
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (nextStepId) {
          next.set('step', nextStepId);
        } else {
          next.delete('step');
        }
        return next;
      },
      { replace: true }
    );
  };

  const selectStep = (nextIndex: number) => {
    setStepIdx(nextIndex);
    const target = MODULE_STEPS[nextIndex];
    if (target) {
      syncStepParam(target.id);
    }
  };
  const [conceptIdx, setConceptIdx] = usePersistedState<number>(
    `${keyPrefix}.conceptIdx`,
    0,
    (v): v is number =>
      typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < mod.deepDiveConcepts.length
  );
  const [conceptJumpOpen, setConceptJumpOpen] = useState(false);
  const conceptJumpRef = useRef<HTMLDivElement | null>(null);
  const [visitedConcepts, setVisitedConcepts] = usePersistedState<number[]>(
    `${keyPrefix}.visitedConcepts`,
    [0],
    isNumberArray
  );
  const [codeIdx, setCodeIdx] = usePersistedState<number>(
    `${keyPrefix}.codeIdx`,
    0,
    (v): v is number =>
      typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < mod.codeComparisons.length
  );
  const [practiceTab, setPracticeTab] = usePersistedState<'do' | 'avoid'>(
    `${keyPrefix}.practiceTab`,
    'do',
    isPracticeTab
  );

  const currentIdx = ARCHITECTURE_META.findIndex((m) => m.id === mod.id);
  const prevMod = currentIdx > 0 ? ARCHITECTURE_META[currentIdx - 1] : null;
  const nextMod =
    currentIdx < ARCHITECTURE_META.length - 1
      ? ARCHITECTURE_META[currentIdx + 1]
      : null;
  const isCompleted = progress.completedSections.includes(mod.id);

  const effectiveViewMode: 'guided' | 'all' = isPrerender
    ? 'all'
    : requestedStepIdx >= 0
      ? 'guided'
      : viewMode;
  const effectiveStepIdx = requestedStepIdx >= 0 ? requestedStepIdx : stepIdx;
  const activeStep: ModuleStepId = MODULE_STEPS[effectiveStepIdx].id;
  const isVisible = (id: ModuleStepId) => effectiveViewMode === 'all' || activeStep === id;

  const goToStep = (nextIndex: number) => {
    selectStep(nextIndex);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectConcept = (index: number) => {
    setConceptIdx(index);
    setConceptJumpOpen(false);
    setVisitedConcepts((prev) => (prev.includes(index) ? prev : [...prev, index]));
  };

  const activeConcept = mod.deepDiveConcepts[conceptIdx] ?? mod.deepDiveConcepts[0];
  const activeCodeItem = mod.codeComparisons[codeIdx] ?? mod.codeComparisons[0];
  const visual = ARCHITECTURE_VISUALS[mod.id];
  const completedMilestonesSet = useMemo(
    () => new Set(progress.completedMilestones),
    [progress.completedMilestones]
  );

  useEffect(() => {
    if (!conceptJumpOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (conceptJumpRef.current && !conceptJumpRef.current.contains(e.target as Node)) {
        setConceptJumpOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConceptJumpOpen(false);
    };
    window.addEventListener('pointerdown', handlePointerDown, true);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [conceptJumpOpen]);

  const stepSwipeHandlers = useSwipeNavigation({
    enabled: viewMode === 'guided',
    onSwipeLeft:
      stepIdx < MODULE_STEPS.length - 1 ? () => goToStep(stepIdx + 1) : undefined,
    onSwipeRight: stepIdx > 0 ? () => goToStep(stepIdx - 1) : undefined,
  });

  const conceptSwipeHandlers = useSwipeNavigation({
    enabled: viewMode === 'guided' && mod.deepDiveConcepts.length > 1,
    onSwipeLeft:
      conceptIdx < mod.deepDiveConcepts.length - 1
        ? () => selectConcept(conceptIdx + 1)
        : undefined,
    onSwipeRight: conceptIdx > 0 ? () => selectConcept(conceptIdx - 1) : undefined,
  });

  const codeSwipeHandlers = useSwipeNavigation({
    enabled: viewMode === 'guided' && mod.codeComparisons.length > 1,
    onSwipeLeft:
      codeIdx < mod.codeComparisons.length - 1
        ? () => setCodeIdx((i) => Math.min(mod.codeComparisons.length - 1, i + 1))
        : undefined,
    onSwipeRight: codeIdx > 0 ? () => setCodeIdx((i) => Math.max(0, i - 1)) : undefined,
  });

  const practiceSwipeHandlers = useSwipeNavigation({
    enabled: viewMode === 'guided',
    onSwipeLeft: practiceTab === 'do' ? () => setPracticeTab('avoid') : undefined,
    onSwipeRight: practiceTab === 'avoid' ? () => setPracticeTab('do') : undefined,
  });

  return (
    <div className="space-y-6 sm:space-y-8" {...stepSwipeHandlers}>
      {/* Calm Header matching Foundations */}
      <header className="space-y-4 sm:space-y-5">
        <div className="flex items-start gap-3 sm:gap-4">
          <ArchitectureIconBadge architectureId={mod.id} size="lg" className="mt-0.5" />
          <div className="min-w-0 flex-1">
            <div
              className={`flex flex-wrap items-center gap-2 text-xs font-semibold ${visual.eyebrowColor}`}
            >
              <span>
                Module {mod.order} of {ARCHITECTURE_META.length}
              </span>
              {effectiveViewMode === 'guided' && (
                <span className="text-slate-400 dark:text-slate-500">
                  · Step {effectiveStepIdx + 1} of {MODULE_STEPS.length}
                </span>
              )}
              {isCompleted && (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  · <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                </span>
              )}
            </div>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              <CourseText text={mod.name} interactive={false} />
            </h1>
            <p className="mt-2 text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-300">
              <CourseText text={mod.tagline} />
            </p>
          </div>
        </div>

        {/* Single Quiet Underline Tab Bar + Subtle View Toggle */}
        <div className="flex flex-col gap-2 border-b border-stone-200 sm:flex-row sm:items-center sm:justify-between sm:gap-4 dark:border-slate-700/80">
          {effectiveViewMode === 'guided' ? (
            <div
              className="no-scrollbar -mb-px flex w-full flex-nowrap gap-5 overflow-x-auto sm:w-auto sm:flex-wrap sm:gap-x-5 sm:gap-y-2"
              role="tablist"
            >
              {MODULE_STEPS.map((step, i) => {
                const isActive = i === stepIdx;
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => selectStep(i)}
                    onMouseEnter={step.id === 'code' ? prefetchCodeComparison : undefined}
                    onFocus={step.id === 'code' ? prefetchCodeComparison : undefined}
                    className={`shrink-0 whitespace-nowrap border-b-2 py-2.5 text-sm font-semibold transition sm:pt-0 sm:pb-3 ${
                      isActive
                        ? 'border-indigo-500 text-slate-900 dark:text-white'
                        : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {step.shortLabel}
                  </button>
                );
              })}
            </div>
          ) : (
            <span className="pb-2 text-xs font-medium text-slate-500 sm:pb-3 dark:text-slate-400">
              Showing all {MODULE_STEPS.length} sections on one page
            </span>
          )}

          <button
            type="button"
            onMouseEnter={prefetchCodeComparison}
            onFocus={prefetchCodeComparison}
            onClick={() =>
              startTransition(() => {
                const next = effectiveViewMode === 'guided' ? 'all' : 'guided';
                setViewMode(next);
                if (next === 'all') syncStepParam(null);
              })
            }
            className="self-start pb-2.5 text-xs font-medium text-slate-500 underline decoration-slate-400/50 underline-offset-4 transition hover:text-indigo-600 sm:self-auto sm:pb-3 dark:text-slate-400 dark:hover:text-indigo-300"
          >
            {effectiveViewMode === 'guided' ? 'All Sections' : 'Back to Guided Steps'}
          </button>
        </div>
      </header>

      {/* STEP 1: Story & Overview */}
      {isVisible('story') && (
        <div className="space-y-5 sm:space-y-6">
          {/* Unified Core Idea + Real-World Scenario Card */}
          <SurfaceCard as="section" id="scenario">
            <CalloutBox type="info" title={<CourseText text="TL;DR: The Core Idea" />}>
              <p className="text-sm leading-7 text-slate-800 dark:text-slate-100">
                <CourseText text={mod.beginnerSummary} />
              </p>
            </CalloutBox>

            <div className="mt-6">
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                Real-World Example · {mod.scenario.company}
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                <CourseText text={mod.scenario.domain} />
              </h2>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                <strong>Team:</strong> <CourseText text={mod.scenario.teamSize} /> &nbsp;·&nbsp;{' '}
                <strong>Traffic:</strong> <CourseText text={mod.scenario.trafficProfile} />
              </p>

              <p className="mt-4 text-sm leading-7 text-slate-700 dark:text-slate-200">
                <CourseText text={mod.scenario.story} />
              </p>

              <CalloutBox
                type="insight"
                title="Why this fits:"
                inlineTitle
                className="mt-5 leading-7"
              >
                <CourseText text={mod.scenario.whyThisArchitecture} />
              </CalloutBox>
            </div>
          </SurfaceCard>

          {/* When to Use / Avoid */}
          <section className="grid gap-4 md:grid-cols-2 md:gap-5">
            <CalloutBox
              type="success"
              title={`Use ${mod.shortName} When`}
              icon={<ThumbsUp className="h-4 w-4" />}
              className="p-4 sm:p-6"
            >
              <ul className="mt-3 space-y-2.5 text-sm leading-6 text-slate-700 dark:text-slate-200">
                {mod.whenToUse.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span className="font-bold text-emerald-500">✓</span>
                    <span>
                      <CourseText text={item} />
                    </span>
                  </li>
                ))}
              </ul>
            </CalloutBox>

            <CalloutBox
              type="danger"
              title="Avoid It When"
              icon={<ThumbsDown className="h-4 w-4" />}
              className="p-4 sm:p-6"
            >
              <ul className="mt-3 space-y-2.5 text-sm leading-6 text-slate-700 dark:text-slate-200">
                {mod.whenToAvoid.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span className="font-bold text-rose-500">✕</span>
                    <span>
                      <CourseText text={item} />
                    </span>
                  </li>
                ))}
              </ul>
            </CalloutBox>
          </section>
        </div>
      )}

      {/* STEP 2: Interactive Diagram & Mental Models */}
      {isVisible('diagram') && (
        <div className="space-y-8">
          <section id="diagram">
            <ArchitectureDiagram
              key={mod.id}
              storageKey={mod.id}
              architectureId={mod.id}
              data={mod.diagram}
            />
          </section>

          <section id="concepts" className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                Essential Mental Models
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                Key {mod.shortName} Patterns &amp; Trade-Offs
              </h2>
            </div>

            {effectiveViewMode === 'guided' && activeConcept ? (
              /* Single Calm Pattern Card (Foundations-style stepper) */
              <SurfaceCard {...conceptSwipeHandlers}>
                <div className="mb-5 space-y-3 sm:mb-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div ref={conceptJumpRef} className="relative">
                      <button
                        type="button"
                        onClick={() => setConceptJumpOpen((o) => !o)}
                        aria-expanded={conceptJumpOpen}
                        className="inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-stone-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                      >
                        <span>
                          Pattern {conceptIdx + 1} of {mod.deepDiveConcepts.length}
                        </span>
                        <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                      </button>

                      {conceptJumpOpen && (
                        <div className="absolute left-0 z-20 mt-1.5 max-h-72 w-[min(18rem,calc(100vw-3rem))] overflow-y-auto rounded-md border border-stone-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-[#0f172a]">
                          {mod.deepDiveConcepts.map((c, idx) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => selectConcept(idx)}
                              className={`flex w-full items-center justify-between gap-2 rounded-sm px-3 py-2.5 text-left text-xs font-medium transition ${
                                idx === conceptIdx
                                  ? 'bg-indigo-500/15 font-semibold text-indigo-700 dark:text-indigo-300'
                                  : 'text-slate-700 hover:bg-stone-100 dark:text-slate-300 dark:hover:bg-slate-800'
                              }`}
                            >
                              <span className="truncate">
                                {idx + 1}. {c.title}
                              </span>
                              {visitedConcepts.includes(idx) && (
                                <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={conceptIdx === 0}
                        onClick={() => selectConcept(Math.max(0, conceptIdx - 1))}
                        aria-label="Previous pattern"
                        className="rounded-sm p-2 text-slate-500 transition hover:bg-stone-100 hover:text-slate-900 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={conceptIdx === mod.deepDiveConcepts.length - 1}
                        onClick={() =>
                          selectConcept(Math.min(mod.deepDiveConcepts.length - 1, conceptIdx + 1))
                        }
                        aria-label="Next pattern"
                        className="rounded-sm p-2 text-slate-500 transition hover:bg-stone-100 hover:text-slate-900 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Quiet Segmented Progress Track */}
                  <div className="flex gap-1.5" aria-hidden="true">
                    {mod.deepDiveConcepts.map((c, idx) => (
                      <button
                        key={c.id}
                        type="button"
                        tabIndex={-1}
                        title={`${idx + 1}. ${c.title}`}
                        onClick={() => selectConcept(idx)}
                        className={`h-1.5 flex-1 rounded-xs transition-colors ${
                          idx === conceptIdx
                            ? 'bg-indigo-500'
                            : visitedConcepts.includes(idx)
                            ? 'bg-indigo-400/40 hover:bg-indigo-400/70'
                            : 'bg-stone-200 hover:bg-stone-300 dark:bg-slate-700/80 dark:hover:bg-slate-600'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {activeConcept.badge}
                </p>
                <h3 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                  <CourseText text={activeConcept.title} />
                </h3>
                <p className="mt-2.5 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  <CourseText text={activeConcept.summary} />
                </p>

                {activeConcept.bulletPoints && activeConcept.bulletPoints.length > 0 && (
                  <ul className="mt-4 space-y-2.5 text-sm leading-6 text-slate-700 dark:text-slate-200">
                    {activeConcept.bulletPoints.map((bp) => (
                      <li key={bp} className="flex gap-2.5">
                        <span className="font-bold text-indigo-500">→</span>
                        <span>
                          <CourseText text={bp} />
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {hasPatternDiagram(activeConcept.id) && (
                  <PatternDiagram conceptId={activeConcept.id} />
                )}

                <CalloutBox type="insight" title="Key Takeaway:" inlineTitle className="mt-5">
                  <CourseText text={activeConcept.keyTakeaway} />
                </CalloutBox>

                {activeConcept.howToImplement && activeConcept.howToImplement.length > 0 && (
                  <ImplementationDrawer
                    recipes={activeConcept.howToImplement}
                    triggerLabel="How to Implement"
                    className="mt-4"
                  />
                )}

                {conceptIdx < mod.deepDiveConcepts.length - 1 && (
                  <div className="mt-6 flex justify-end border-t border-stone-200 pt-4 dark:border-slate-700/80">
                    <button
                      type="button"
                      onClick={() => selectConcept(conceptIdx + 1)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-stone-100 px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-stone-200 sm:w-auto sm:py-2 dark:bg-[#0f172a] dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <span className="truncate">
                        Next Pattern: {mod.deepDiveConcepts[conceptIdx + 1].title}
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0" />
                    </button>
                  </div>
                )}
              </SurfaceCard>
            ) : (
              <div className="grid gap-5 lg:grid-cols-2">
                {mod.deepDiveConcepts.map((concept) => (
                  <SurfaceCard
                    key={concept.id}
                    padding="md"
                    className="flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        {concept.badge}
                      </p>
                      <h3 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
                        <CourseText text={concept.title} />
                      </h3>
                      <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                        <CourseText text={concept.summary} />
                      </p>

                      {concept.bulletPoints && concept.bulletPoints.length > 0 && (
                        <ul className="mt-4 space-y-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                          {concept.bulletPoints.map((bp) => (
                            <li key={bp} className="flex gap-2.5">
                              <span className="font-bold text-indigo-500">→</span>
                              <span>
                                <CourseText text={bp} />
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {hasPatternDiagram(concept.id) && (
                        <PatternDiagram conceptId={concept.id} />
                      )}
                    </div>

                    <CalloutBox type="insight" title="Key Takeaway:" inlineTitle className="mt-5">
                      <CourseText text={concept.keyTakeaway} />
                    </CalloutBox>

                    {concept.howToImplement && concept.howToImplement.length > 0 && (
                      <ImplementationDrawer
                        recipes={concept.howToImplement}
                        triggerLabel="How to Implement"
                        className="mt-4"
                      />
                    )}
                  </SurfaceCard>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* STEP 3: Problematic vs. Refactored Code Comparisons */}
      {isVisible('code') && (
        <section id="code" className="space-y-5" {...codeSwipeHandlers}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                Interactive Code Breakdowns · TypeScript
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                Problematic vs. Refactored Examples
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
                Step through one example at a time and click highlighted lines to compare what
                breaks against how the refactor fixes it.
              </p>
            </div>

            {/* Quiet 1-at-a-time Example Stepper */}
            {effectiveViewMode === 'guided' && mod.codeComparisons.length > 1 && (
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  disabled={codeIdx === 0}
                  onClick={() => setCodeIdx((i) => Math.max(0, i - 1))}
                  aria-label="Previous code example"
                  className="rounded-sm p-1.5 text-slate-500 transition hover:bg-stone-100 hover:text-slate-900 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Example {codeIdx + 1} of {mod.codeComparisons.length}
                </span>
                <button
                  type="button"
                  disabled={codeIdx === mod.codeComparisons.length - 1}
                  onClick={() =>
                    setCodeIdx((i) => Math.min(mod.codeComparisons.length - 1, i + 1))
                  }
                  aria-label="Next code example"
                  className="rounded-sm p-1.5 text-slate-500 transition hover:bg-stone-100 hover:text-slate-900 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Slim example progress bar in Guided Mode */}
          {effectiveViewMode === 'guided' && mod.codeComparisons.length > 1 && (
            <div className="flex gap-1.5" aria-hidden="true">
              {mod.codeComparisons.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  tabIndex={-1}
                  title={`Example ${idx + 1}: ${item.title}`}
                  onClick={() => setCodeIdx(idx)}
                  className={`h-1.5 flex-1 rounded-xs transition-colors ${
                    idx === codeIdx
                      ? 'bg-indigo-500'
                      : 'bg-stone-200 hover:bg-stone-300 dark:bg-slate-700/80 dark:hover:bg-slate-600'
                  }`}
                />
              ))}
            </div>
          )}

          {(() => {
            const CodeComp = codeComparisonComponent ?? CodeComparison;
            const content =
              effectiveViewMode === 'guided' ? (
                <CodeComp
                  key={activeCodeItem.id}
                  item={activeCodeItem}
                  onInspect={onInspectComparison}
                />
              ) : (
                <div className="space-y-8">
                  {mod.codeComparisons.map((item) => (
                    <CodeComp key={item.id} item={item} onInspect={onInspectComparison} />
                  ))}
                </div>
              );
            return codeComparisonComponent ? (
              content
            ) : (
              <Suspense fallback={<CodeComparisonFallback />}>{content}</Suspense>
            );
          })()}
        </section>
      )}

      {/* STEP 4: Best Practices & Common Pitfalls (One focused list at a time in Guided mode) */}
      {isVisible('practices') && (
        <section id="practices" className="space-y-5" {...practiceSwipeHandlers}>
          {effectiveViewMode === 'guided' && (
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={() => setPracticeTab('do')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2.5 text-xs font-bold transition sm:px-4 sm:py-2 ${
                  practiceTab === 'do'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-stone-100 text-slate-600 hover:bg-stone-200 dark:bg-[#162033] dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Best Practices ({mod.bestPractices.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setPracticeTab('avoid')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2.5 text-xs font-bold transition sm:px-4 sm:py-2 ${
                  practiceTab === 'avoid'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-stone-100 text-slate-600 hover:bg-stone-200 dark:bg-[#162033] dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <AlertOctagon className="h-4 w-4 shrink-0" />
                <span>Common Pitfalls ({mod.pitfalls.length})</span>
              </button>
            </div>
          )}

          <div className={effectiveViewMode === 'all' ? 'grid gap-8 lg:grid-cols-2' : ''}>
            {(effectiveViewMode === 'all' || practiceTab === 'do') && (
              <div className="space-y-4">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
                  <ShieldCheck className="h-5 w-5 text-emerald-500" />
                  Best Practices (Do This)
                </h2>
                <div className="space-y-3.5">
                  {mod.bestPractices.map((bp) => (
                    <SurfaceCard key={bp.title} padding="sm">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        <CourseText text={bp.title} />
                      </h3>
                      <p className="mt-1.5 text-sm leading-7 text-slate-600 dark:text-slate-300">
                        <CourseText text={bp.detail} />
                      </p>
                    </SurfaceCard>
                  ))}
                </div>
              </div>
            )}

            {(effectiveViewMode === 'all' || practiceTab === 'avoid') && (
              <div className="space-y-4">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
                  <AlertOctagon className="h-5 w-5 text-rose-500" />
                  Common Beginner Pitfalls (Watch Out)
                </h2>
                <div className="space-y-3.5">
                  {mod.pitfalls.map((pf) => (
                    <SurfaceCard key={pf.title} padding="sm">
                      <h3 className="text-sm font-bold text-rose-700 dark:text-rose-300">
                        <CourseText text={pf.title} />
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                        <strong>Red flag: </strong>
                        <CourseText text={pf.symptom} />
                      </p>
                      <CalloutBox
                        type="success"
                        title="Fix:"
                        inlineTitle
                        className="mt-2.5"
                      >
                        <CourseText text={pf.fix} />
                      </CalloutBox>
                      {pf.howToImplement && (
                        <ImplementationDrawer
                          recipes={[pf.howToImplement]}
                          triggerLabel="How to implement"
                          variant="compact"
                          className="mt-3"
                        />
                      )}
                    </SurfaceCard>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* STEP 5: Mini Decision Checks (1-at-a-time card) */}
      {isVisible('checks') && (
        <section id="checks" className="space-y-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Test Your Intuition
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
              Quick 30-second checks. Spot when {mod.shortName} fits and when another architecture
              works better.
            </p>
          </div>
          <MiniDecisionCheck
            key={mod.id}
            storageKey={mod.id}
            architectureId={mod.id}
            architectureName={mod.shortName}
            checks={mod.miniChecks}
            onCompleteCheck={onCompleteMiniCheck}
          />
        </section>
      )}

      {/* STEP 6: Self-Paced Practice Projects */}
      {isVisible('projects') && (
        <section id="projects" className="space-y-4">
          <div>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Build It On Your Own Time
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
              Self-Paced {mod.shortName} Projects
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
              Optional weekend blueprints. Copy a Markdown brief into a local repo and check off
              milestones when you are ready.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {mod.practiceProjects.map((project) => (
              <PracticeProjectCard
                key={project.id}
                project={project}
                completedMilestones={completedMilestonesSet}
                onToggleMilestone={onToggleMilestone}
              />
            ))}
          </div>
        </section>
      )}

      {/* Quiet Step Footer for Intermediate Steps (Matches Foundations) */}
      {effectiveViewMode === 'guided' && stepIdx < MODULE_STEPS.length - 1 && (
        <footer className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => goToStep(stepIdx - 1)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-stone-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-stone-50 disabled:opacity-35 sm:w-auto dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous Step
          </button>

          <button
            type="button"
            onClick={() => goToStep(stepIdx + 1)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-500 sm:w-auto"
          >
            Continue: {MODULE_STEPS[stepIdx + 1].shortLabel}
            <ArrowRight className="h-4 w-4" />
          </button>
        </footer>
      )}

      {/* Final Completion Card (Last Guided Step or All Sections) */}
      {(effectiveViewMode === 'all' || stepIdx === MODULE_STEPS.length - 1) && (
        <SurfaceCard
          as="footer"
          padding="sm"
          className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
        >
          <div>
            {effectiveViewMode === 'guided' ? (
              <button
                type="button"
                onClick={() => goToStep(stepIdx - 1)}
                className="inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-300"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Quick Check
              </button>
            ) : prevMod ? (
              <Link
                to={`/modules/${prevMod.id}`}
                className="inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-300"
              >
                <ArrowLeft className="h-4 w-4" />
                <ArchitectureIcon architectureId={prevMod.id} className="h-4 w-4" colored />
                {prevMod.order}. {prevMod.shortName}
              </Link>
            ) : (
              <Link
                to="/foundations"
                className="inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-300"
              >
                <ArrowLeft className="h-4 w-4" />
                0. Foundations
              </Link>
            )}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <button
              type="button"
              onClick={() => onMarkSectionComplete(mod.id)}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-bold transition sm:w-auto ${
                isCompleted
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {isCompleted ? 'Module Completed' : 'Mark Module Complete'}
            </button>

            {nextMod ? (
              <Link
                to={`/modules/${nextMod.id}`}
                onClick={() => onMarkSectionComplete(mod.id)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-500 sm:w-auto"
              >
                <ArchitectureIcon architectureId={nextMod.id} className="h-4 w-4" />
                Next: {nextMod.order}. {nextMod.shortName}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                to="/simulator"
                onClick={() => onMarkSectionComplete(mod.id)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-500 sm:w-auto"
              >
                Launch Decision Simulator
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </SurfaceCard>
      )}
    </div>
  );
}
