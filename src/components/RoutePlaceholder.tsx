import { useLocation } from 'react-router-dom';
import {
  ARCHITECTURE_META_BY_ID,
  FOUNDATION_SECTION_BY_ID,
  type FoundationSectionId,
} from '../data/courseMeta';
import type { ArchitectureId } from '../types/course';
import { ArchitectureIconBadge } from './ArchitectureIcon';

const BAR = 'rounded-sm bg-stone-200/90 dark:bg-slate-800/90 motion-safe:animate-pulse';
const BAR_SOFT = 'rounded-sm bg-stone-200/65 dark:bg-slate-800/65 motion-safe:animate-pulse';
const CARD =
  'rounded-lg border border-stone-200 bg-white shadow-xs dark:border-slate-700/80 dark:bg-[#162033]';

function HomePlaceholder() {
  return (
    <div
      className="space-y-8 sm:space-y-10"
      role="status"
      aria-live="polite"
      aria-label="Loading Home"
      data-route-placeholder="home"
    >
      {/* Hero CTA Card */}
      <div className={`${CARD} p-5 sm:p-8 lg:p-9`} aria-hidden="true">
        <div className={`h-3.5 w-64 max-w-full ${BAR_SOFT}`} />
        <div className={`mt-3 h-8 w-4/5 max-w-xl rounded-md ${BAR}`} />
        <div className={`mt-2 h-8 w-3/5 max-w-md rounded-md ${BAR}`} />
        <div className="mt-4 space-y-2">
          <div className={`h-4 w-full max-w-2xl ${BAR_SOFT}`} />
          <div className={`h-4 w-5/6 max-w-xl ${BAR_SOFT}`} />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4 sm:mt-7">
          <div className={`h-11 w-full rounded-md sm:w-52 ${BAR}`} />
          <div className={`h-5 w-40 ${BAR_SOFT}`} />
          <div className={`h-5 w-44 ${BAR_SOFT}`} />
        </div>
        <div className={`mt-4 h-3.5 w-56 ${BAR_SOFT}`} />
      </div>

      {/* Course Roadmap */}
      <div className="space-y-3" aria-hidden="true">
        <div className="flex items-baseline justify-between gap-2 pb-0.5">
          <div className={`h-6 w-40 rounded-md ${BAR}`} />
          <div className={`h-4 w-24 ${BAR_SOFT}`} />
        </div>
        {Array.from({ length: 5 }, (_, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-4 rounded-lg border border-stone-200/80 bg-white px-4 py-4 sm:px-5 sm:py-5 dark:border-slate-800 dark:bg-[#162033]/75"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3.5">
              <div className={`h-10 w-10 shrink-0 rounded-md ${BAR}`} />
              <div className="min-w-0 flex-1 space-y-2">
                <div className={`h-4 w-48 max-w-full ${BAR}`} />
                <div className={`h-3.5 w-4/5 max-w-lg ${BAR_SOFT}`} />
              </div>
            </div>
            <div className={`hidden h-5 w-20 sm:block ${BAR_SOFT}`} />
          </div>
        ))}
      </div>
    </div>
  );
}

function FoundationsPlaceholder({ section }: { section: FoundationSectionId }) {
  const sectionMeta = FOUNDATION_SECTION_BY_ID[section];

  return (
    <div
      className="space-y-6 sm:space-y-7"
      role="status"
      aria-live="polite"
      aria-label={`Loading ${sectionMeta.label}`}
      data-route-placeholder={`foundations-${section}`}
    >
      {/* Foundations Header */}
      <div className="border-b border-stone-200 pb-5 dark:border-slate-700/80" aria-hidden="true">
        <div className={`h-3.5 w-56 max-w-full ${BAR_SOFT}`} />
        <div className={`mt-2.5 h-8 w-80 max-w-full rounded-md ${BAR}`} />
        <div className={`mt-3 h-4 w-full max-w-2xl ${BAR_SOFT}`} />
      </div>

      {/* Section-Specific Body */}
      {section === 'blocks' && (
        <div className={`${CARD} space-y-5 p-4 sm:p-6 lg:p-7`} aria-hidden="true">
          <div className="flex items-center justify-between gap-3">
            <div className={`h-5 w-44 ${BAR}`} />
            <div className="flex gap-2">
              <div className={`h-8 w-8 rounded-sm ${BAR_SOFT}`} />
              <div className={`h-8 w-8 rounded-sm ${BAR_SOFT}`} />
            </div>
          </div>
          <div className="flex gap-1">
            {Array.from({ length: 9 }, (_, i) => (
              <div key={i} className={`h-1.5 flex-1 rounded-xs ${BAR_SOFT}`} />
            ))}
          </div>
          <div className={`h-7 w-72 max-w-full rounded-md ${BAR}`} />
          <div className="space-y-2">
            <div className={`h-4 w-full ${BAR_SOFT}`} />
            <div className={`h-4 w-11/12 ${BAR_SOFT}`} />
          </div>
          <div className={`h-48 w-full rounded-md ${BAR_SOFT}`} />
        </div>
      )}

      {section === 'labs' && (
        <div className="space-y-5" aria-hidden="true">
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className={`h-9 w-36 rounded-md ${BAR}`} />
            ))}
          </div>
          <div className={`${CARD} grid gap-5 p-4 sm:p-6 lg:grid-cols-3`}>
            <div className="space-y-3 lg:col-span-1">
              <div className={`h-5 w-36 ${BAR}`} />
              <div className={`h-10 w-full rounded-md ${BAR_SOFT}`} />
              <div className={`h-10 w-full rounded-md ${BAR_SOFT}`} />
              <div className={`h-10 w-full rounded-md ${BAR_SOFT}`} />
            </div>
            <div className={`h-60 rounded-md lg:col-span-2 ${BAR_SOFT}`} />
          </div>
        </div>
      )}

      {section === 'languages-databases' && (
        <div className="space-y-5" aria-hidden="true">
          <div className="flex gap-2">
            <div className={`h-9 w-40 rounded-md ${BAR}`} />
            <div className={`h-9 w-44 rounded-md ${BAR_SOFT}`} />
          </div>
          <div className={`${CARD} overflow-hidden p-4 sm:p-6`}>
            <div className="space-y-3.5">
              <div className={`h-8 w-full ${BAR}`} />
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className={`h-10 w-full ${BAR_SOFT}`} />
              ))}
            </div>
          </div>
        </div>
      )}

      {section === 'glossary' && (
        <div className="space-y-4" aria-hidden="true">
          <div className="space-y-2">
            <div className={`h-6 w-80 max-w-full rounded-md ${BAR}`} />
            <div className={`h-4 w-64 max-w-full ${BAR_SOFT}`} />
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className={`${CARD} space-y-2.5 p-4`}>
                <div className={`h-4 w-32 ${BAR}`} />
                <div className={`h-3.5 w-full ${BAR_SOFT}`} />
                <div className={`h-3.5 w-4/5 ${BAR_SOFT}`} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ModuleRoutePlaceholder({ slug }: { slug: ArchitectureId }) {
  const meta = ARCHITECTURE_META_BY_ID[slug];

  return (
    <div
      className="space-y-6 sm:space-y-8"
      role="status"
      aria-live="polite"
      aria-label={`Loading ${meta.name} module`}
      data-route-placeholder="module"
    >
      {/* Header matching ModulePage */}
      <div className="space-y-4 sm:space-y-5" aria-hidden="true">
        <div className="flex items-start gap-3 sm:gap-4">
          <ArchitectureIconBadge architectureId={meta.id} size="lg" className="mt-0.5" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className={`h-3.5 w-44 ${BAR_SOFT}`} />
            <div className={`h-8 w-72 max-w-full rounded-md ${BAR}`} />
            <div className={`h-4 w-full max-w-2xl ${BAR_SOFT}`} />
          </div>
        </div>

        {/* 6-step Underline Tab Strip */}
        <div className="flex items-center justify-between gap-4 border-b border-stone-200 pb-3 dark:border-slate-700/80">
          <div className="flex gap-5 overflow-hidden">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className={`h-4 w-20 shrink-0 ${i === 0 ? BAR : BAR_SOFT}`} />
            ))}
          </div>
          <div className={`hidden h-4 w-20 shrink-0 sm:block ${BAR_SOFT}`} />
        </div>
      </div>

      {/* Scenario Card */}
      <div className={`${CARD} space-y-5 p-4 sm:p-6 lg:p-8`} aria-hidden="true">
        <div className="border-l-4 border-sky-500/40 bg-sky-500/[0.05] px-4 py-4">
          <div className={`h-3.5 w-32 ${BAR}`} />
          <div className="mt-2.5 space-y-2">
            <div className={`h-4 w-full ${BAR_SOFT}`} />
            <div className={`h-4 w-5/6 ${BAR_SOFT}`} />
          </div>
        </div>
        <div className="space-y-2.5">
          <div className={`h-3.5 w-44 ${BAR_SOFT}`} />
          <div className={`h-6 w-80 max-w-full rounded-md ${BAR}`} />
          <div className={`h-4 w-full ${BAR_SOFT}`} />
          <div className={`h-4 w-11/12 ${BAR_SOFT}`} />
        </div>
      </div>

      {/* Use When / Avoid When 2-Column Strip */}
      <div className="grid gap-4 md:grid-cols-2 md:gap-5" aria-hidden="true">
        <div className="space-y-3 rounded-md border-l-4 border-emerald-500/40 bg-emerald-500/[0.05] p-4 sm:p-6">
          <div className={`h-4 w-36 ${BAR}`} />
          <div className={`h-3.5 w-full ${BAR_SOFT}`} />
          <div className={`h-3.5 w-5/6 ${BAR_SOFT}`} />
          <div className={`h-3.5 w-4/5 ${BAR_SOFT}`} />
        </div>
        <div className="space-y-3 rounded-md border-l-4 border-rose-500/40 bg-rose-500/[0.05] p-4 sm:p-6">
          <div className={`h-4 w-32 ${BAR}`} />
          <div className={`h-3.5 w-full ${BAR_SOFT}`} />
          <div className={`h-3.5 w-5/6 ${BAR_SOFT}`} />
          <div className={`h-3.5 w-4/5 ${BAR_SOFT}`} />
        </div>
      </div>
    </div>
  );
}

function ComparePlaceholder() {
  return (
    <div
      className="space-y-6 sm:space-y-8"
      role="status"
      aria-live="polite"
      aria-label="Loading Compare All 4"
      data-route-placeholder="compare"
    >
      <div className="space-y-4 sm:space-y-5" aria-hidden="true">
        <div className="space-y-2">
          <div className={`h-3.5 w-36 ${BAR_SOFT}`} />
          <div className={`h-8 w-96 max-w-full rounded-md ${BAR}`} />
          <div className={`h-4 w-full max-w-2xl ${BAR_SOFT}`} />
        </div>
        <div className="flex items-center justify-between gap-4 border-b border-stone-200 pb-3 dark:border-slate-700/80">
          <div className="flex gap-5 overflow-hidden">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className={`h-4 w-32 shrink-0 ${i === 0 ? BAR : BAR_SOFT}`} />
            ))}
          </div>
          <div className={`hidden h-4 w-20 sm:block ${BAR_SOFT}`} />
        </div>
      </div>

      {/* Priority Filter Chips */}
      <div className="flex flex-wrap gap-2" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className={`h-8 w-36 rounded-md ${i === 0 ? BAR : BAR_SOFT}`} />
        ))}
      </div>

      {/* 4-Column Comparison Matrix Card */}
      <div className={`${CARD} space-y-3.5 p-4 sm:p-6`} aria-hidden="true">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className={`h-9 rounded-sm ${BAR}`} />
          ))}
        </div>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className={`h-10 w-full ${BAR_SOFT}`} />
        ))}
      </div>
    </div>
  );
}

function SimulatorPlaceholder() {
  return (
    <div
      className="space-y-6 sm:space-y-7"
      role="status"
      aria-live="polite"
      aria-label="Loading Decision Simulator"
      data-route-placeholder="simulator"
    >
      <div className="space-y-2" aria-hidden="true">
        <div className="flex items-center justify-between gap-2">
          <div className={`h-3.5 w-36 ${BAR_SOFT}`} />
          <div className={`h-3.5 w-32 ${BAR_SOFT}`} />
        </div>
        <div className={`h-8 w-80 max-w-full rounded-md ${BAR}`} />
        <div className={`h-4 w-full max-w-xl ${BAR_SOFT}`} />
      </div>

      {/* Unified Case Card */}
      <div className={`${CARD} space-y-5 p-4 sm:p-6 lg:p-7`} aria-hidden="true">
        <div className="flex items-center justify-between gap-3">
          <div className={`h-6 w-48 ${BAR}`} />
          <div className="flex gap-2">
            <div className={`h-8 w-8 rounded-sm ${BAR_SOFT}`} />
            <div className={`h-8 w-8 rounded-sm ${BAR_SOFT}`} />
          </div>
        </div>
        <div className="flex gap-1">
          {Array.from({ length: 13 }, (_, i) => (
            <div key={i} className={`h-1.5 flex-1 rounded-xs ${BAR_SOFT}`} />
          ))}
        </div>
        <div className="space-y-2.5">
          <div className={`h-6 w-72 max-w-full rounded-md ${BAR}`} />
          <div className={`h-4 w-full ${BAR_SOFT}`} />
          <div className={`h-4 w-11/12 ${BAR_SOFT}`} />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className={`h-16 rounded-md ${BAR_SOFT}`} />
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className={`h-24 rounded-md ${BAR_SOFT}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ProjectsPlaceholder() {
  return (
    <div
      className="space-y-6 sm:space-y-8"
      role="status"
      aria-live="polite"
      aria-label="Loading Practice Projects"
      data-route-placeholder="projects"
    >
      <div className="space-y-4 sm:space-y-5" aria-hidden="true">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className={`h-3.5 w-44 ${BAR_SOFT}`} />
            <div className={`h-3.5 w-36 ${BAR_SOFT}`} />
          </div>
          <div className={`h-8 w-72 max-w-full rounded-md ${BAR}`} />
          <div className={`h-4 w-full max-w-2xl ${BAR_SOFT}`} />
        </div>
        <div className="flex items-center justify-between gap-4 border-b border-stone-200 pb-3 dark:border-slate-700/80">
          <div className="flex gap-5 overflow-hidden">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className={`h-4 w-24 shrink-0 ${i === 0 ? BAR : BAR_SOFT}`} />
            ))}
          </div>
          <div className={`hidden h-7 w-40 rounded-md sm:block ${BAR_SOFT}`} />
        </div>
      </div>

      {/* 2-Column Project Blueprint Cards */}
      <div className="grid gap-5 lg:grid-cols-2" aria-hidden="true">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className={`${CARD} space-y-4 p-5`}>
            <div className="flex items-center justify-between gap-2">
              <div className={`h-5 w-28 ${BAR_SOFT}`} />
              <div className={`h-5 w-20 ${BAR_SOFT}`} />
            </div>
            <div className={`h-6 w-5/6 rounded-md ${BAR}`} />
            <div className="space-y-2">
              <div className={`h-3.5 w-full ${BAR_SOFT}`} />
              <div className={`h-3.5 w-4/5 ${BAR_SOFT}`} />
            </div>
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 3 }, (_, j) => (
                <div key={j} className={`h-6 w-24 rounded-sm ${BAR_SOFT}`} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CodeComparisonPlaceholder() {
  return (
    <div
      className={`${CARD} space-y-4 p-4 sm:p-6`}
      role="status"
      aria-live="polite"
      aria-label="Loading code comparison"
      data-route-placeholder="code-comparison"
    >
      <div className="flex flex-wrap items-center justify-between gap-3" aria-hidden="true">
        <div className="space-y-2">
          <div className={`h-5 w-64 max-w-full ${BAR}`} />
          <div className={`h-3.5 w-80 max-w-full ${BAR_SOFT}`} />
        </div>
        <div className="flex gap-2">
          <div className={`h-8 w-28 rounded-md ${BAR_SOFT}`} />
          <div className={`h-8 w-32 rounded-md ${BAR_SOFT}`} />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2" aria-hidden="true">
        <div className="space-y-2.5 rounded-md border border-rose-500/25 bg-[#0b1120] p-4">
          <div className="h-4 w-40 rounded-sm bg-rose-500/20 motion-safe:animate-pulse" />
          <div className="h-3 w-28 rounded-sm bg-slate-800 motion-safe:animate-pulse" />
          <div className="mt-4 space-y-2">
            {Array.from({ length: 8 }, (_, i) => (
              <div
                key={i}
                className="h-3.5 rounded-sm bg-slate-800/90 motion-safe:animate-pulse"
                style={{ width: `${62 + ((i * 17) % 34)}%` }}
              />
            ))}
          </div>
        </div>
        <div className="space-y-2.5 rounded-md border border-emerald-500/25 bg-[#0b1120] p-4">
          <div className="h-4 w-40 rounded-sm bg-emerald-500/20 motion-safe:animate-pulse" />
          <div className="h-3 w-28 rounded-sm bg-slate-800 motion-safe:animate-pulse" />
          <div className="mt-4 space-y-2">
            {Array.from({ length: 8 }, (_, i) => (
              <div
                key={i}
                className="h-3.5 rounded-sm bg-slate-800/90 motion-safe:animate-pulse"
                style={{ width: `${58 + ((i * 19) % 36)}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function RoutePlaceholder() {
  const { pathname: rawPath } = useLocation();
  const pathname = rawPath.length > 1 && rawPath.endsWith('/') ? rawPath.slice(0, -1) : rawPath;

  if (pathname === '/foundations') {
    return <FoundationsPlaceholder section="blocks" />;
  }

  if (pathname.startsWith('/foundations/')) {
    const slug = pathname.replace('/foundations/', '') as FoundationSectionId;
    const section: FoundationSectionId = Object.hasOwn(FOUNDATION_SECTION_BY_ID, slug)
      ? slug
      : 'blocks';
    return <FoundationsPlaceholder section={section} />;
  }

  if (pathname.startsWith('/modules/')) {
    const slug = pathname.replace('/modules/', '') as ArchitectureId;
    if (Object.hasOwn(ARCHITECTURE_META_BY_ID, slug)) {
      return <ModuleRoutePlaceholder slug={slug} />;
    }
  }

  if (pathname === '/compare') {
    return <ComparePlaceholder />;
  }

  if (pathname === '/simulator') {
    return <SimulatorPlaceholder />;
  }

  if (pathname === '/projects') {
    return <ProjectsPlaceholder />;
  }

  return <HomePlaceholder />;
}
