import {
  lazy,
  startTransition,
  Suspense,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
} from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertOctagon,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Code2,
  FolderGit2,
  GitBranch,
  HelpCircle,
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
import { CodeComparisonPlaceholder, ModulePlaceholder } from '../components/RoutePlaceholder';
import { SegmentedControl } from '../components/SegmentedControl';
import { StepProgressNav } from '../components/StepProgressNav';
import type { CourseProgressState } from '../hooks/useCourseProgress';
import { usePersistedState } from '../hooks/usePersistedState';
import { useSwipeNavigation } from '../hooks/useSwipeNavigation';
import { loadCodeComparison, prefetchCodeComparison } from '../routes/prefetch';

const CodeComparison = lazy(() =>
  loadCodeComparison().then((m) => ({ default: m.CodeComparison }))
);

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
  {
    id: 'story',
    shortLabel: '1. Story',
    fullLabel: 'Overview & Real-World Story',
  },
  {
    id: 'diagram',
    shortLabel: '2. Visual Flow',
    fullLabel: 'Interactive Flow & Mental Models',
  },
  {
    id: 'code',
    shortLabel: '3. Code',
    fullLabel: 'Problematic vs. Refactored Examples',
  },
  {
    id: 'practices',
    shortLabel: "4. Dos & Don'ts",
    fullLabel: 'Best Practices & Pitfalls',
  },
  {
    id: 'checks',
    shortLabel: '5. Quick Check',
    fullLabel: 'Test Your Intuition',
  },
  {
    id: 'projects',
    shortLabel: '6. Projects',
    fullLabel: 'Self-Paced Practice Projects',
  },
] as const;

type ModuleStepId = (typeof MODULE_STEPS)[number]['id'];

function getStepHeaderContent(stepId: ModuleStepId, mod: ArchitectureModule) {
  switch (stepId) {
    case 'story':
      return {
        icon: BookOpen,
        title: 'Overview & Real-World Story',
        subtitle: `The core idea in plain English, a real-world company using ${mod.shortName}, and when to choose or skip it.`,
      };
    case 'diagram':
      return {
        icon: GitBranch,
        title: 'Interactive Flow & Mental Models',
        subtitle: `Inspect how requests flow, simulate failures, and step through core ${mod.shortName} patterns.`,
      };
    case 'code':
      return {
        icon: Code2,
        title: 'Problematic vs. Refactored Examples',
        subtitle:
          'Step through one TypeScript example at a time and click highlighted lines to compare what breaks against how the refactor fixes it.',
      };
    case 'practices':
      return {
        icon: ShieldCheck,
        title: 'Best Practices & Pitfalls',
        subtitle: `Habits that keep ${mod.shortName} healthy in production and early warning signs to catch.`,
      };
    case 'checks':
      return {
        icon: HelpCircle,
        title: 'Test Your Intuition',
        subtitle: `Quick 30-second checks. Spot when ${mod.shortName} fits and when another architecture works better.`,
      };
    case 'projects':
      return {
        icon: FolderGit2,
        title: `Self-Paced ${mod.shortName} Projects`,
        subtitle:
          'Optional weekend blueprints. Copy a Markdown brief into a local repo and check off milestones when you are ready.',
      };
  }
}

function StepHeading({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: typeof BookOpen;
  title: string;
  subtitle: string;
}) {
  return (
    <div>
      <div className="flex items-start gap-3 sm:items-center">
        <div className="shrink-0 rounded-md bg-indigo-500/15 p-2.5 text-indigo-600 dark:text-indigo-300">
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-white">
            {title}
          </h2>
        </div>
      </div>
      <p className="mt-2.5 text-sm leading-6 text-slate-600 dark:text-slate-300">{subtitle}</p>
    </div>
  );
}

const isViewMode = (v: unknown): v is 'guided' | 'all' => v === 'guided' || v === 'all';
const isPracticeTab = (v: unknown): v is 'do' | 'avoid' => v === 'do' || v === 'avoid';
const isNumberArray = (v: unknown): v is number[] =>
  Array.isArray(v) && v.every((item) => typeof item === 'number' && Number.isInteger(item));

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
      <CalloutBox type="danger">
        <p className="text-sm">
          Failed to load the {meta.name} module. Reload the page to try again.
        </p>
      </CalloutBox>
    );
  }
  if (!activeMod) {
    return <ModulePlaceholder label={`Loading ${meta.name} module`} architectureId={archId} />;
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
  const [visitedSteps, setVisitedSteps] = usePersistedState<number[]>(
    `${keyPrefix}.visitedSteps`,
    [0],
    isNumberArray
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
      setVisitedSteps((prev) => (prev.includes(requestedStepIdx) ? prev : [...prev, requestedStepIdx]));
    }
  }, [requestedStepIdx, setStepIdx, setViewMode, setVisitedSteps]);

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
    setVisitedSteps((prev) => (prev.includes(nextIndex) ? prev : [...prev, nextIndex]));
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
  const [visitedCodes, setVisitedCodes] = usePersistedState<number[]>(
    `${keyPrefix}.visitedCodes`,
    [0],
    isNumberArray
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
    setVisitedConcepts((prev) => (prev.includes(index) ? prev : [...prev, index]));
  };

  const selectCode = (index: number) => {
    setCodeIdx(index);
    setVisitedCodes((prev) => (prev.includes(index) ? prev : [...prev, index]));
  };

  const toggleViewMode = () =>
    startTransition(() => {
      const next = effectiveViewMode === 'guided' ? 'all' : 'guided';
      setViewMode(next);
      if (next === 'all') syncStepParam(null);
    });

  const activeConcept = mod.deepDiveConcepts[conceptIdx] ?? mod.deepDiveConcepts[0];
  const activeCodeItem = mod.codeComparisons[codeIdx] ?? mod.codeComparisons[0];
  const activeStepHeader = getStepHeaderContent(activeStep, mod);
  const visual = ARCHITECTURE_VISUALS[mod.id];
  const completedMilestonesSet = useMemo(
    () => new Set(progress.completedMilestones),
    [progress.completedMilestones]
  );

  const stepNavItems = useMemo(
    () =>
      MODULE_STEPS.map((step, idx) => ({
        id: step.id,
        label: step.fullLabel,
        visited: visitedSteps.includes(idx) || idx === effectiveStepIdx,
      })),
    [visitedSteps, effectiveStepIdx]
  );

  const conceptNavItems = useMemo(
    () =>
      mod.deepDiveConcepts.map((c, idx) => ({
        id: c.id,
        label: c.title,
        visited: visitedConcepts.includes(idx) || idx === conceptIdx,
      })),
    [mod.deepDiveConcepts, visitedConcepts, conceptIdx]
  );

  const codeNavItems = useMemo(
    () =>
      mod.codeComparisons.map((item, idx) => ({
        id: item.id,
        label: item.title,
        visited: visitedCodes.includes(idx) || idx === codeIdx,
      })),
    [mod.codeComparisons, visitedCodes, codeIdx]
  );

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
        ? () => selectCode(Math.min(mod.codeComparisons.length - 1, codeIdx + 1))
        : undefined,
    onSwipeRight: codeIdx > 0 ? () => selectCode(Math.max(0, codeIdx - 1)) : undefined,
  });

  const practiceSwipeHandlers = useSwipeNavigation({
    enabled: viewMode === 'guided',
    onSwipeLeft: practiceTab === 'do' ? () => setPracticeTab('avoid') : undefined,
    onSwipeRight: practiceTab === 'avoid' ? () => setPracticeTab('do') : undefined,
  });

  const allSectionsDivider =
    effectiveViewMode === 'all' ? 'border-t border-stone-200 pt-8 dark:border-slate-700/80' : '';

  return (
    <div {...stepSwipeHandlers}>
      {/* Calm Header matching Foundations */}
      <header className="border-b border-stone-200 pb-5 dark:border-slate-700/80">
        <div className="flex items-start gap-3 sm:gap-4">
          <ArchitectureIconBadge architectureId={mod.id} size="lg" className="mt-0.5" />
          <div className="min-w-0 flex-1">
            <div
              className={`flex flex-wrap items-center gap-2 text-xs font-semibold ${visual.eyebrowColor}`}
            >
              <span>
                Module {mod.order} of {ARCHITECTURE_META.length}
              </span>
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
      </header>

      {/* Foundations-style Step Navigator + Active Item Heading */}
      <div className="pt-4 sm:pt-5">
        {effectiveViewMode === 'guided' ? (
          <>
            <StepProgressNav
              items={stepNavItems}
              activeIndex={effectiveStepIdx}
              onSelect={selectStep}
              onHoverItem={(idx) => {
                if (MODULE_STEPS[idx]?.id === 'code') prefetchCodeComparison();
              }}
              noun="Step"
              prevLabel="Previous step"
              nextLabel="Next step"
              rightSlot={
                <button
                  type="button"
                  onMouseEnter={prefetchCodeComparison}
                  onFocus={prefetchCodeComparison}
                  onClick={toggleViewMode}
                  className="py-1 text-xs font-medium text-slate-500 underline decoration-slate-400/50 underline-offset-4 transition hover:text-indigo-600 sm:py-0 dark:text-slate-400 dark:hover:text-indigo-300"
                >
                  All Sections
                </button>
              }
            />

            <StepHeading
              icon={activeStepHeader.icon}
              title={activeStepHeader.title}
              subtitle={activeStepHeader.subtitle}
            />
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Showing all {MODULE_STEPS.length} sections on one page
            </span>
            <button
              type="button"
              onClick={toggleViewMode}
              className="py-1 text-xs font-medium text-slate-500 underline decoration-slate-400/50 underline-offset-4 transition hover:text-indigo-600 sm:py-0 dark:text-slate-400 dark:hover:text-indigo-300"
            >
              Back to Guided Steps
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 space-y-6 sm:space-y-7">
      {/* STEP 1: Story & Overview */}
      {isVisible('story') && (
        <div className="space-y-6 sm:space-y-7">
          {effectiveViewMode === 'all' && (
            <StepHeading {...getStepHeaderContent('story', mod)} />
          )}

          {/* Open Core Idea + Real-World Scenario (Cardless, Foundations-style) */}
          <section id="scenario" className="space-y-6">
            <CalloutBox type="info" title={<CourseText text="TL;DR: The Core Idea" />}>
              <p className="text-sm leading-7 text-slate-800 dark:text-slate-100">
                <CourseText text={mod.beginnerSummary} />
              </p>
            </CalloutBox>

            <div>
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                Real-World Example · {mod.scenario.company}
              </p>
              <h3 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                <CourseText text={mod.scenario.domain} />
              </h3>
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
          </section>

          {/* When to Use / Avoid */}
          <section className="grid gap-4 md:grid-cols-2 md:gap-5">
            <CalloutBox
              type="success"
              title={`Use ${mod.shortName} When`}
              icon={<ThumbsUp className="h-4 w-4" />}
            >
              <ul className="mt-2.5 space-y-2 text-sm leading-6 text-slate-700 dark:text-slate-200">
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
            >
              <ul className="mt-2.5 space-y-2 text-sm leading-6 text-slate-700 dark:text-slate-200">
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
        <div className={`space-y-8 ${allSectionsDivider}`.trim()}>
          {effectiveViewMode === 'all' && (
            <StepHeading {...getStepHeaderContent('diagram', mod)} />
          )}

          <section id="diagram">
            <ArchitectureDiagram
              key={mod.id}
              storageKey={mod.id}
              data={mod.diagram}
              hideHeading
            />
          </section>

          <section
            id="concepts"
            className="space-y-5 border-t border-stone-200 pt-7 dark:border-slate-700/80"
          >
            <div>
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                Essential Mental Models
              </p>
              <h3 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                Key {mod.shortName} Patterns &amp; Trade-Offs
              </h3>
            </div>

            {effectiveViewMode === 'guided' && activeConcept ? (
              /* Open Pattern Lesson Panel (Cardless Foundations-style stepper) */
              <div {...conceptSwipeHandlers}>
                <StepProgressNav
                  items={conceptNavItems}
                  activeIndex={conceptIdx}
                  onSelect={selectConcept}
                  noun="Pattern"
                  prevLabel="Previous pattern"
                  nextLabel="Next pattern"
                  menuWidthClass="w-[min(18rem,calc(100vw-3rem))]"
                />

                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {activeConcept.badge}
                </p>
                <h4 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                  <CourseText text={activeConcept.title} />
                </h4>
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
                  <div className="mt-6 flex justify-end">
                    <button
                      type="button"
                      onClick={() => selectConcept(conceptIdx + 1)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-stone-200/75 px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-stone-200 sm:w-auto sm:py-2 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <span className="truncate">
                        Next Pattern: {mod.deepDiveConcepts[conceptIdx + 1].title}
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="divide-y divide-stone-200 dark:divide-slate-800">
                {mod.deepDiveConcepts.map((concept) => (
                  <article key={concept.id} className="py-6 first:pt-0 last:pb-0">
                    <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      {concept.badge}
                    </p>
                    <h4 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
                      <CourseText text={concept.title} />
                    </h4>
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
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* STEP 3: Problematic vs. Refactored Code Comparisons */}
      {isVisible('code') && (
        <section id="code" className={`space-y-5 ${allSectionsDivider}`.trim()} {...codeSwipeHandlers}>
          {effectiveViewMode === 'all' && (
            <StepHeading {...getStepHeaderContent('code', mod)} />
          )}

          {/* Quiet Foundations-style Example Stepper in Guided Mode */}
          {effectiveViewMode === 'guided' && mod.codeComparisons.length > 1 && (
            <StepProgressNav
              items={codeNavItems}
              activeIndex={codeIdx}
              onSelect={selectCode}
              noun="Example"
              prevLabel="Previous code example"
              nextLabel="Next code example"
              className="mb-0 sm:mb-0"
            />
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
                <div className="divide-y divide-stone-200 dark:divide-slate-800">
                  {mod.codeComparisons.map((item) => (
                    <div key={item.id} className="py-8 first:pt-0 last:pb-0">
                      <CodeComp item={item} onInspect={onInspectComparison} />
                    </div>
                  ))}
                </div>
              );
            return codeComparisonComponent ? (
              content
            ) : (
              <Suspense fallback={<CodeComparisonPlaceholder />}>{content}</Suspense>
            );
          })()}
        </section>
      )}

      {/* STEP 4: Best Practices & Common Pitfalls (One focused list at a time in Guided mode) */}
      {isVisible('practices') && (
        <section
          id="practices"
          className={`space-y-5 ${allSectionsDivider}`.trim()}
          {...practiceSwipeHandlers}
        >
          {effectiveViewMode === 'all' && (
            <StepHeading {...getStepHeaderContent('practices', mod)} />
          )}

          {effectiveViewMode === 'guided' && (
            <SegmentedControl
              value={practiceTab}
              onChange={setPracticeTab}
              className="grid grid-cols-2 sm:inline-flex"
              options={[
                {
                  value: 'do',
                  label: `Best Practices (${mod.bestPractices.length})`,
                  icon: <ShieldCheck className="h-3.5 w-3.5 shrink-0" />,
                  activeClassName: 'bg-emerald-600 text-white shadow-xs',
                },
                {
                  value: 'avoid',
                  label: `Common Pitfalls (${mod.pitfalls.length})`,
                  icon: <AlertOctagon className="h-3.5 w-3.5 shrink-0" />,
                  activeClassName: 'bg-rose-600 text-white shadow-xs',
                },
              ]}
            />
          )}

          <div className={effectiveViewMode === 'all' ? 'grid gap-8 lg:grid-cols-2' : ''}>
            {(effectiveViewMode === 'all' || practiceTab === 'do') && (
              <div className="space-y-4">
                <h3
                  className={
                    effectiveViewMode === 'all'
                      ? 'flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white'
                      : 'sr-only'
                  }
                >
                  <ShieldCheck className="h-5 w-5 text-emerald-500" />
                  Best Practices (Do This)
                </h3>
                <ul className="divide-y divide-stone-200/80 dark:divide-slate-800">
                  {mod.bestPractices.map((bp) => (
                    <li key={bp.title} className="py-4 first:pt-0 last:pb-0">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        <CourseText text={bp.title} />
                      </h4>
                      <p className="mt-1 text-sm leading-7 text-slate-600 dark:text-slate-300">
                        <CourseText text={bp.detail} />
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(effectiveViewMode === 'all' || practiceTab === 'avoid') && (
              <div className="space-y-4">
                <h3
                  className={
                    effectiveViewMode === 'all'
                      ? 'flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white'
                      : 'sr-only'
                  }
                >
                  <AlertOctagon className="h-5 w-5 text-rose-500" />
                  Common Beginner Pitfalls (Watch Out)
                </h3>
                <ul className="divide-y divide-stone-200/80 dark:divide-slate-800">
                  {mod.pitfalls.map((pf) => (
                    <li key={pf.title} className="py-5 first:pt-0 last:pb-0">
                      <h4 className="text-sm font-bold text-rose-700 dark:text-rose-300">
                        <CourseText text={pf.title} />
                      </h4>
                      <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-300">
                        <strong>Red flag: </strong>
                        <CourseText text={pf.symptom} />
                      </p>
                      <CalloutBox
                        type="success"
                        title="Fix:"
                        inlineTitle
                        compact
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
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* STEP 5: Mini Decision Checks (Cardless 1-at-a-time flow) */}
      {isVisible('checks') && (
        <section id="checks" className={`space-y-4 ${allSectionsDivider}`.trim()}>
          {effectiveViewMode === 'all' && (
            <StepHeading {...getStepHeaderContent('checks', mod)} />
          )}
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
        <section id="projects" className={`space-y-5 ${allSectionsDivider}`.trim()}>
          {effectiveViewMode === 'all' && (
            <StepHeading {...getStepHeaderContent('projects', mod)} />
          )}

          <div className="divide-y divide-stone-200 dark:divide-slate-800">
            {mod.practiceProjects.map((project) => (
              <PracticeProjectCard
                key={project.id}
                project={project}
                completedMilestones={completedMilestonesSet}
                onToggleMilestone={onToggleMilestone}
                cardless
                className="py-7 first:pt-0 last:pb-0"
              />
            ))}
          </div>
        </section>
      )}

      {/* Quiet Step Footer for Intermediate Steps (Matches Foundations) */}
      {effectiveViewMode === 'guided' && effectiveStepIdx < MODULE_STEPS.length - 1 && (
        <footer className="flex flex-col-reverse gap-3 border-t border-stone-200 pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700/80">
          <button
            type="button"
            disabled={effectiveStepIdx === 0}
            onClick={() => goToStep(effectiveStepIdx - 1)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-stone-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-stone-50 disabled:opacity-35 sm:w-auto dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous Step
          </button>

          <button
            type="button"
            onClick={() => goToStep(effectiveStepIdx + 1)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-500 sm:w-auto"
          >
            Continue: {MODULE_STEPS[effectiveStepIdx + 1].shortLabel}
            <ArrowRight className="h-4 w-4" />
          </button>
        </footer>
      )}

      {/* Final Completion Footer (Cardless, Last Guided Step or All Sections) */}
      {(effectiveViewMode === 'all' || effectiveStepIdx === MODULE_STEPS.length - 1) && (
        <footer className="flex flex-col gap-4 border-t border-stone-200 pt-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between dark:border-slate-700/80">
          <div>
            {effectiveViewMode === 'guided' ? (
              <button
                type="button"
                onClick={() => goToStep(effectiveStepIdx - 1)}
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
        </footer>
      )}
      </div>
    </div>
  );
}
