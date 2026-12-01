import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import {
  FOUNDATION_LAB_ORDER,
  FoundationsPlayground,
  isFoundationLabId,
  type FoundationLabId,
} from '../components/FoundationsPlayground';
import { StackComparisonSection } from '../components/StackComparisonSection';
import { ArchitectureIcon } from '../components/ArchitectureIcon';
import { CourseText } from '../components/CourseText';
import { SurfaceCard } from '../components/SurfaceCard';
import {
  FOUNDATION_SECTIONS,
  FOUNDATION_SECTION_BY_ID,
  type FoundationSectionId,
} from '../data/courseMeta';
import { BEGINNER_GLOSSARY } from '../data/foundations';
import { usePersistedState } from '../hooks/usePersistedState';
import { useSwipeNavigation } from '../hooks/useSwipeNavigation';
import type { StackCategoryId } from '../types/course';

const isStackCategory = (v: unknown): v is StackCategoryId =>
  v === 'languages' || v === 'databases';

interface FoundationsPageProps {
  isCompleted: boolean;
  onMarkComplete: () => void;
}

export function FoundationsPage({ isCompleted, onMarkComplete }: FoundationsPageProps) {
  const { section } = useParams<{ section: string }>();
  const navigate = useNavigate();
  const [activeLab, setActiveLab] = usePersistedState<FoundationLabId>(
    'foundations.activeLab',
    'spike',
    isFoundationLabId
  );
  const [stackCategory, setStackCategory] = usePersistedState<StackCategoryId>(
    'foundations.stackCategory',
    'languages',
    isStackCategory
  );

  const activeSection: FoundationSectionId | null =
    section && section in FOUNDATION_SECTION_BY_ID ? (section as FoundationSectionId) : null;

  const stepIdx = activeSection
    ? FOUNDATION_SECTIONS.findIndex((s) => s.id === activeSection)
    : 0;

  const goToStep = (next: number) => {
    const target = FOUNDATION_SECTIONS[next];
    if (!target) return;
    navigate(target.path);
  };

  const handleLabsNext = () => {
    const activeLabIdx = FOUNDATION_LAB_ORDER.indexOf(activeLab);
    if (activeLabIdx < FOUNDATION_LAB_ORDER.length - 1) {
      setActiveLab(FOUNDATION_LAB_ORDER[activeLabIdx + 1]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    goToStep(2);
  };

  const handleStackNext = () => {
    if (stackCategory === 'languages') {
      setStackCategory('databases');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    goToStep(3);
  };

  const stepSwipeHandlers = useSwipeNavigation({
    enabled: activeSection !== null,
    onSwipeLeft:
      stepIdx < FOUNDATION_SECTIONS.length - 1 ? () => goToStep(stepIdx + 1) : undefined,
    onSwipeRight: stepIdx > 0 ? () => goToStep(stepIdx - 1) : undefined,
  });

  if (!activeSection) {
    return <Navigate to="/foundations/blocks" replace />;
  }

  const activeSectionMeta = FOUNDATION_SECTION_BY_ID[activeSection];

  return (
    <div {...stepSwipeHandlers}>
      <header className="border-b border-stone-200 pb-5 dark:border-slate-700/80">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
          <span>Module 0 · Beginner On-Ramp</span>
          <span className="text-slate-400 dark:text-slate-500">
            · {activeSectionMeta.numberedLabel}
          </span>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              · <CheckCircle2 className="h-3.5 w-3.5" /> Completed
            </span>
          )}
        </div>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Backend Architecture Foundations
        </h1>
        <p className="mt-2 text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-300">
          Every backend combines the same core building blocks. Work through them one at a time
          before comparing the 4 architectures.
        </p>
      </header>

      {/* Section 1: Building Blocks */}
      {activeSection === 'blocks' && (
        <FoundationsPlayground section="blocks" onFinishBlocks={() => goToStep(1)} />
      )}

      {/* Section 2: Interactive Labs */}
      {activeSection === 'labs' && (
        <FoundationsPlayground section="lab" activeLab={activeLab} onSelectLab={setActiveLab} />
      )}

      {/* Section 3: Languages & Databases */}
      {activeSection === 'languages-databases' && (
        <StackComparisonSection category={stackCategory} onCategoryChange={setStackCategory} />
      )}

      {/* Section 4: Beginner Glossary */}
      {activeSection === 'glossary' && (
        <section className="space-y-4 pt-6 sm:pt-7">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {BEGINNER_GLOSSARY.length} Architecture Terms You'll Hear Everywhere
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Plain-English definitions without textbook jargon.
            </p>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4">
            {BEGINNER_GLOSSARY.map((item) => (
              <SurfaceCard key={item.term} padding="sm">
                <h3 className="text-sm font-bold text-indigo-600 dark:text-indigo-300">
                  <CourseText text={item.term} />
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  <CourseText text={item.meaning} />
                </p>
              </SurfaceCard>
            ))}
          </div>
        </section>
      )}

      {/* Quiet Step Footer (Only shown when needed — Step 1 already has Next Block inside panel) */}
      {activeSection === 'labs' && (
        <footer className="mt-6 flex flex-col-reverse gap-3 sm:mt-8 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => goToStep(0)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-stone-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-stone-50 sm:w-auto dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Building Blocks
          </button>

          <button
            type="button"
            onClick={handleLabsNext}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-500 sm:w-auto"
          >
            Next
            <ArrowRight className="h-4 w-4" />
          </button>
        </footer>
      )}

      {activeSection === 'languages-databases' && (
        <footer className="mt-6 flex flex-col-reverse gap-3 sm:mt-8 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => goToStep(1)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-stone-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-stone-50 sm:w-auto dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Interactive Labs
          </button>

          <button
            type="button"
            onClick={handleStackNext}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-500 sm:w-auto"
          >
            Next
            <ArrowRight className="h-4 w-4" />
          </button>
        </footer>
      )}

      {activeSection === 'glossary' && (
        <SurfaceCard
          as="footer"
          padding="sm"
          className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4"
        >
          <button
            type="button"
            onClick={onMarkComplete}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-bold transition sm:w-auto ${
              isCompleted
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {isCompleted ? 'Foundations Marked Complete' : 'Mark Foundations Complete'}
          </button>

          <Link
            to="/modules/modular-monolith"
            onClick={onMarkComplete}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-500 sm:w-auto"
          >
            <ArchitectureIcon architectureId="modular-monolith" className="h-4 w-4" />
            Next: 1. Modular Monolith
            <ArrowRight className="h-4 w-4" />
          </Link>
        </SurfaceCard>
      )}
    </div>
  );
}
