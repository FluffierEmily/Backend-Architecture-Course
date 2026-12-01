import { useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, ChevronDown, Code2, Database } from 'lucide-react';
import { BACKEND_LANGUAGES, DATABASE_SERVICES } from '../data/stackComparison';
import { usePersistedState } from '../hooks/usePersistedState';
import type {
  StackCategoryId,
  StackComparisonEntry,
  StackMetricSummary,
  StackRatingTone,
} from '../types/course';
import { CalloutBox } from './CalloutBox';
import { CourseText } from './CourseText';
import { SegmentedControl } from './SegmentedControl';
import { SubPanel } from './SurfaceCard';

const isStackCategory = (v: unknown): v is StackCategoryId =>
  v === 'languages' || v === 'databases';

const TONE_BADGE_CLASS: Record<StackRatingTone, string> = {
  strong:
    'bg-emerald-500/12 text-emerald-700 ring-1 ring-inset ring-emerald-500/20 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-400/25',
  moderate:
    'bg-amber-500/12 text-amber-800 ring-1 ring-inset ring-amber-500/25 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-400/25',
  caution:
    'bg-rose-500/12 text-rose-700 ring-1 ring-inset ring-rose-500/20 dark:bg-rose-400/15 dark:text-rose-300 dark:ring-rose-400/25',
};

const DIMENSION_META = [
  { key: 'popularity', tableLabel: 'Popularity', cardLabel: 'Popularity' },
  { key: 'maintainability', tableLabel: 'Maintainability', cardLabel: 'Maintainability' },
  { key: 'coldStart', tableLabel: 'Cold Start', cardLabel: 'Cold Start Time' },
  { key: 'performance', tableLabel: 'Performance', cardLabel: 'Performance' },
  { key: 'overhead', tableLabel: 'Config & Overhead', cardLabel: 'Config & Engineering Overhead' },
  { key: 'cost', tableLabel: 'Possible Costs', cardLabel: 'Possible Costs' },
] as const;

function MetricCell({ metric }: { metric: StackMetricSummary }) {
  return (
    <div className="space-y-1.5">
      <span
        className={`inline-block rounded-sm px-1.5 py-0.5 text-[11px] font-bold leading-4 ${TONE_BADGE_CLASS[metric.tone]}`}
      >
        {metric.label}
      </span>
      <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
        <CourseText text={metric.detail} />
      </p>
    </div>
  );
}

export function StackComparisonSection() {
  const [category, setCategory] = usePersistedState<StackCategoryId>(
    'foundations.stackCategory',
    'languages',
    isStackCategory
  );
  const [openIds, setOpenIds] = useState<string[]>([
    BACKEND_LANGUAGES[0].id,
    DATABASE_SERVICES[0].id,
  ]);

  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const entries: StackComparisonEntry[] =
    category === 'languages' ? BACKEND_LANGUAGES : DATABASE_SERVICES;

  const openInCategoryCount = entries.filter((entry) => openIds.includes(entry.id)).length;
  const allOpen = openInCategoryCount === entries.length;

  const toggleItem = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const toggleAllInCategory = () => {
    const categoryIds = entries.map((e) => e.id);
    if (allOpen) {
      setOpenIds((prev) => prev.filter((id) => !categoryIds.includes(id)));
    } else {
      setOpenIds((prev) => Array.from(new Set([...prev, ...categoryIds])));
    }
  };

  const jumpToExplainer = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    const el = itemRefs.current[id];
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const categoryTitle = category === 'languages' ? 'Backend Languages' : 'Database Services';
  const itemColumnHeader = category === 'languages' ? 'Language' : 'Database Service';

  return (
    <section className="space-y-8 pt-6 sm:pt-7">
      {/* Header + Category Switcher */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Backend Languages &amp; Database Services
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Compare purpose, popularity, maintainability, cold start time, performance, engineering
            overhead, and costs before opening the detailed explainers below.
          </p>
        </div>

        <SegmentedControl
          value={category}
          onChange={setCategory}
          className="grid grid-cols-2 sm:inline-flex"
          options={[
            {
              value: 'languages',
              label: `Languages (${BACKEND_LANGUAGES.length})`,
              icon: <Code2 className="h-3.5 w-3.5" />,
            },
            {
              value: 'databases',
              label: `Databases (${DATABASE_SERVICES.length})`,
              icon: <Database className="h-3.5 w-3.5" />,
            },
          ]}
        />
      </div>

      {/* 1. Comparison Table First */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            {categoryTitle} Comparison Table
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select any row name to open its explainer below.
          </p>
        </div>

        <p className="px-0.5 text-[11px] font-medium text-slate-500 md:hidden dark:text-slate-400">
          Swipe horizontally to compare all columns.
        </p>

        <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white shadow-xs dark:border-slate-700/80 dark:bg-[#162033]">
          <table className="w-full min-w-[1040px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 dark:border-slate-700/80">
                <th
                  scope="col"
                  className="sticky left-0 z-10 w-44 bg-white p-3 text-xs font-bold uppercase tracking-wider text-slate-500 shadow-[4px_0_8px_-4px_rgba(15,23,42,0.12)] sm:w-48 sm:p-3.5 dark:bg-[#162033] dark:text-slate-400 dark:shadow-[4px_0_10px_-4px_rgba(0,0,0,0.45)]"
                >
                  {itemColumnHeader}
                </th>
                <th
                  scope="col"
                  className="w-48 p-3 text-xs font-bold uppercase tracking-wider text-slate-500 sm:p-3.5 dark:text-slate-400"
                >
                  Purpose
                </th>
                {DIMENSION_META.map((dim) => (
                  <th
                    key={dim.key}
                    scope="col"
                    className="p-3 text-xs font-bold uppercase tracking-wider text-slate-500 sm:p-3.5 dark:text-slate-400"
                  >
                    {dim.tableLabel}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 dark:divide-slate-700/70">
              {entries.map((entry) => (
                <tr
                  key={entry.id}
                  className="transition-colors hover:bg-stone-50/70 dark:hover:bg-slate-800/35"
                >
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-white p-3 align-top shadow-[4px_0_8px_-4px_rgba(15,23,42,0.12)] sm:p-3.5 dark:bg-[#162033] dark:shadow-[4px_0_10px_-4px_rgba(0,0,0,0.45)]"
                  >
                    <button
                      type="button"
                      onClick={() => jumpToExplainer(entry.id)}
                      className="text-left text-sm font-extrabold text-indigo-700 underline-offset-4 hover:underline dark:text-indigo-300"
                    >
                      {entry.name}
                    </button>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {entry.examples}
                    </p>
                  </th>
                  <td className="p-3 align-top text-xs leading-5 text-slate-700 sm:p-3.5 dark:text-slate-200">
                    <CourseText text={entry.purpose} />
                  </td>
                  {DIMENSION_META.map((dim) => (
                    <td key={dim.key} className="p-3 align-top sm:p-3.5">
                      <MetricCell metric={entry.table[dim.key]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Accordion for Explainers Afterwards */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              {categoryTitle} Explainers
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Expand any item for trade-offs, operational details, and common pitfalls.
            </p>
          </div>

          <button
            type="button"
            onClick={toggleAllInCategory}
            className="rounded-md border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-stone-50 dark:border-slate-700 dark:bg-[#162033] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {allOpen ? 'Collapse All' : 'Expand All'}
          </button>
        </div>

        <div className="divide-y divide-stone-200 overflow-hidden rounded-lg border border-stone-200 bg-white shadow-xs dark:divide-slate-700/70 dark:border-slate-700/80 dark:bg-[#162033]">
          {entries.map((entry) => {
            const isOpen = openIds.includes(entry.id);
            const triggerId = `stack-trigger-${entry.id}`;
            const panelId = `stack-panel-${entry.id}`;

            return (
              <div
                key={entry.id}
                ref={(node) => {
                  itemRefs.current[entry.id] = node;
                }}
                className="scroll-mt-20"
              >
                <h4>
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(entry.id)}
                    className="flex w-full items-start justify-between gap-4 px-4 py-4 text-left transition hover:bg-stone-50/80 sm:px-5 dark:hover:bg-slate-800/40"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-slate-900 sm:text-base dark:text-white">
                          {entry.name}
                        </span>
                        <span className="rounded-sm bg-stone-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {entry.examples}
                        </span>
                      </div>
                      <p className="text-xs leading-5 text-slate-600 sm:text-sm sm:leading-6 dark:text-slate-300">
                        <CourseText text={entry.purpose} interactive={false} />
                      </p>
                    </div>

                    <ChevronDown
                      aria-hidden="true"
                      className={`mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 dark:text-slate-500 ${
                        isOpen ? 'rotate-180 text-indigo-600 dark:text-indigo-400' : ''
                      }`}
                    />
                  </button>
                </h4>

                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className="space-y-4 border-t border-stone-200/80 bg-stone-50/40 px-4 py-4 sm:px-5 sm:py-5 dark:border-slate-700/70 dark:bg-[#0f172a]/35"
                  >
                    <p className="text-sm leading-7 text-slate-700 dark:text-slate-200">
                      <CourseText text={entry.explainer.overview} />
                    </p>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {DIMENSION_META.map((dim) => {
                        const metric = entry.table[dim.key];
                        return (
                          <SubPanel key={dim.key} padding="sm" className="space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                {dim.cardLabel}
                              </p>
                              <span
                                className={`rounded-sm px-1.5 py-0.5 text-[11px] font-bold leading-4 ${TONE_BADGE_CLASS[metric.tone]}`}
                              >
                                {metric.label}
                              </span>
                            </div>
                            <p className="text-xs leading-6 text-slate-700 sm:text-[13px] dark:text-slate-300">
                              <CourseText text={entry.explainer[dim.key]} />
                            </p>
                          </SubPanel>
                        );
                      })}
                    </div>

                    <SubPanel padding="sm" className="space-y-2">
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        Best Fit For
                      </p>
                      <ul className="space-y-1.5 text-xs leading-6 text-slate-700 sm:text-[13px] dark:text-slate-300">
                        {entry.explainer.bestFor.map((point) => (
                          <li key={point} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500 dark:bg-emerald-400"
                            />
                            <span>
                              <CourseText text={point} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </SubPanel>

                    <CalloutBox
                      type="warning"
                      title="Watch out:"
                      icon={<AlertTriangle className="h-3.5 w-3.5" />}
                      inlineTitle
                      compact
                    >
                      <CourseText text={entry.explainer.watchOut} />
                    </CalloutBox>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
