import { Fragment, useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CheckCircle2, ChevronDown, Code2, Database } from 'lucide-react';
import { BACKEND_LANGUAGES, DATABASE_SERVICES } from '../data/stackComparison';
import { usePersistedState } from '../hooks/usePersistedState';
import type {
  StackCategoryId,
  StackComparisonEntry,
  StackMetricKey,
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

const TOOLTIP_TONE_BADGE_CLASS: Record<StackRatingTone, string> = {
  strong: 'bg-emerald-400/15 text-emerald-300 ring-1 ring-inset ring-emerald-400/25',
  moderate: 'bg-amber-400/15 text-amber-300 ring-1 ring-inset ring-amber-400/25',
  caution: 'bg-rose-400/15 text-rose-300 ring-1 ring-inset ring-rose-400/25',
};

const DIMENSION_META: ReadonlyArray<{
  key: StackMetricKey;
  tableLabel: string;
  fullLabel: string;
}> = [
  { key: 'popularity', tableLabel: 'Popularity', fullLabel: 'Popularity' },
  { key: 'maintainability', tableLabel: 'Maintainability', fullLabel: 'Maintainability' },
  { key: 'coldStart', tableLabel: 'Cold Start', fullLabel: 'Cold Start Time' },
  { key: 'performance', tableLabel: 'Performance', fullLabel: 'Performance' },
  { key: 'overhead', tableLabel: 'Overhead', fullLabel: 'Config & Engineering Overhead' },
  { key: 'cost', tableLabel: 'Cost', fullLabel: 'Possible Costs' },
];

interface TooltipCoords {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
}

const TOOLTIP_WIDTH = 288;
const VIEWPORT_PADDING = 12;
const TOOLTIP_FLIP_THRESHOLD = 260;

function renderTooltipDetail(detail: string) {
  const parts = detail.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-xs bg-slate-800 px-1 py-0.5 font-mono text-[11px] text-indigo-200"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function measureTooltipCoords(el: HTMLElement | null): TooltipCoords {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
  const width = Math.min(TOOLTIP_WIDTH, Math.max(200, vw - VIEWPORT_PADDING * 2));

  if (!el || typeof el.getBoundingClientRect !== 'function') {
    return { left: VIEWPORT_PADDING, width, top: VIEWPORT_PADDING };
  }

  const rect = el.getBoundingClientRect();
  const centeredLeft = rect.left + rect.width / 2 - width / 2;
  const clampedLeft = Math.max(
    VIEWPORT_PADDING,
    Math.min(centeredLeft, vw - width - VIEWPORT_PADDING)
  );

  if (rect.top < TOOLTIP_FLIP_THRESHOLD && vh - rect.bottom > rect.top) {
    return { left: clampedLeft, width, top: rect.bottom + 8 };
  }
  return { left: clampedLeft, width, bottom: vh - rect.top + 8 };
}

type TooltipMode = 'hover' | 'click';

interface ActiveTooltipState {
  cellId: string;
  mode: TooltipMode;
}

interface MetricTooltipCellProps {
  cellId: string;
  entryName: string;
  dimLabel: string;
  metric: StackMetricSummary;
  openMode: TooltipMode | 'closed';
  onOpen: (cellId: string, mode: TooltipMode) => void;
  onClose: (cellId: string, onlyHover?: boolean) => void;
}

function MetricTooltipCell({
  cellId,
  entryName,
  dimLabel,
  metric,
  openMode,
  onOpen,
  onClose,
}: MetricTooltipCellProps) {
  const [coords, setCoords] = useState<TooltipCoords | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const lastTouchTsRef = useRef(0);
  const tooltipId = useId();

  const isOpen = openMode !== 'closed' && coords !== null;

  const openWith = useCallback(
    (mode: TooltipMode) => {
      setCoords(measureTooltipCoords(triggerRef.current));
      onOpen(cellId, mode);
    },
    [cellId, onOpen]
  );

  const close = useCallback(() => {
    setCoords(null);
    onClose(cellId);
  }, [cellId, onClose]);

  const handleMouseEnter = useCallback(() => {
    // Ignore synthesized mouseenter fired right after touchstart on mobile browsers
    if (Date.now() - lastTouchTsRef.current < 600) return;
    if (openMode !== 'click') {
      openWith('hover');
    }
  }, [openMode, openWith]);

  const handleMouseLeave = useCallback(() => {
    if (openMode === 'hover') {
      setCoords(null);
      onClose(cellId, true);
    }
  }, [cellId, onClose, openMode]);

  const handleFocus = useCallback(() => {
    if (openMode !== 'click') {
      openWith('hover');
    }
  }, [openMode, openWith]);

  const handleClick = useCallback(() => {
    if (openMode === 'click') {
      close();
    } else {
      openWith('click');
    }
  }, [openMode, close, openWith]);

  useEffect(() => {
    if (!isOpen) return;
    const dismiss = () => {
      setCoords(null);
      onClose(cellId);
    };
    const dismissOnOutsidePointer = (e: PointerEvent) => {
      if (triggerRef.current && !triggerRef.current.contains(e.target as Node)) {
        dismiss();
      }
    };
    const dismissOnEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismiss();
      }
    };
    window.addEventListener('scroll', dismiss, true);
    window.addEventListener('resize', dismiss);
    window.addEventListener('pointerdown', dismissOnOutsidePointer, true);
    window.addEventListener('keydown', dismissOnEscape);
    return () => {
      window.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('resize', dismiss);
      window.removeEventListener('pointerdown', dismissOnOutsidePointer, true);
      window.removeEventListener('keydown', dismissOnEscape);
    };
  }, [cellId, isOpen, onClose]);

  const tooltipNode =
    isOpen && coords && typeof document !== 'undefined'
      ? createPortal(
          <span
            id={tooltipId}
            role="tooltip"
            style={{
              position: 'fixed',
              left: `${coords.left}px`,
              top: coords.top !== undefined ? `${coords.top}px` : undefined,
              bottom: coords.bottom !== undefined ? `${coords.bottom}px` : undefined,
              width: `${coords.width}px`,
            }}
            className="pointer-events-none z-[100] rounded-md border border-slate-700/90 bg-[#0f172a] p-3 text-left text-xs font-normal normal-case tracking-normal text-slate-100 shadow-2xl"
          >
            <span className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                {dimLabel}
              </span>
              <span
                className={`shrink-0 rounded-sm px-1.5 py-0.5 text-[10px] font-bold leading-4 ${TOOLTIP_TONE_BADGE_CLASS[metric.tone]}`}
              >
                {metric.label}
              </span>
            </span>
            <span className="mt-1.5 block leading-5 text-slate-300">
              {renderTooltipDetail(metric.detail)}
            </span>
          </span>,
          document.body
        )
      : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={`${entryName} ${dimLabel}: ${metric.label}`}
        aria-describedby={isOpen ? tooltipId : undefined}
        onTouchStart={() => {
          lastTouchTsRef.current = Date.now();
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={close}
        onClick={handleClick}
        className={`inline-flex cursor-help items-center whitespace-nowrap rounded-sm px-2 py-1 text-[11px] font-bold leading-4 transition hover:brightness-95 dark:hover:brightness-110 ${TONE_BADGE_CLASS[metric.tone]}`}
      >
        <span className="underline decoration-current/35 decoration-dotted underline-offset-2">
          {metric.label}
        </span>
      </button>
      {tooltipNode}
    </>
  );
}

interface StackComparisonSectionProps {
  category?: StackCategoryId;
  onCategoryChange?: (next: StackCategoryId) => void;
}

export function StackComparisonSection({
  category: controlledCategory,
  onCategoryChange,
}: StackComparisonSectionProps = {}) {
  const [internalCategory, setInternalCategory] = usePersistedState<StackCategoryId>(
    'foundations.stackCategory',
    'languages',
    isStackCategory
  );
  const category = controlledCategory ?? internalCategory;
  const setCategory = (next: StackCategoryId) => {
    if (onCategoryChange) {
      onCategoryChange(next);
    } else {
      setInternalCategory(next);
    }
  };
  const [openIds, setOpenIds] = useState<string[]>([
    BACKEND_LANGUAGES[0].id,
    DATABASE_SERVICES[0].id,
  ]);
  const [activeTooltip, setActiveTooltip] = useState<ActiveTooltipState | null>(null);

  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const openTooltip = useCallback((cellId: string, mode: TooltipMode) => {
    setActiveTooltip({ cellId, mode });
  }, []);

  const closeTooltip = useCallback((cellId: string, onlyHover = false) => {
    setActiveTooltip((prev) => {
      if (!prev || prev.cellId !== cellId) return prev;
      if (onlyHover && prev.mode !== 'hover') return prev;
      return null;
    });
  }, []);

  const handleCategoryChange = (next: StackCategoryId) => {
    setActiveTooltip(null);
    setCategory(next);
  };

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
            Compare popularity, maintainability, cold start time, performance, overhead, and costs
            at a glance. Hover or select any rating for details, then open the explainers below for
            architecture fit and watch-outs.
          </p>
        </div>

        <SegmentedControl
          value={category}
          onChange={handleCategoryChange}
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
            Hover or select any rating for details · click a name for its explainer.
          </p>
        </div>

        <p className="px-0.5 text-[11px] font-medium text-slate-500 md:hidden dark:text-slate-400">
          Swipe horizontally to compare all columns.
        </p>

        <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white shadow-xs md:overflow-x-visible dark:border-slate-700/80 dark:bg-[#162033]">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm md:min-w-0">
            <thead>
              <tr className="border-b border-stone-200 dark:border-slate-700/80">
                <th
                  scope="col"
                  className="sticky left-0 z-10 w-40 bg-white px-3 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500 shadow-[4px_0_8px_-4px_rgba(15,23,42,0.12)] sm:w-44 sm:px-3.5 md:shadow-none dark:bg-[#162033] dark:text-slate-400 dark:shadow-[4px_0_10px_-4px_rgba(0,0,0,0.45)] md:dark:shadow-none"
                >
                  {itemColumnHeader}
                </th>
                {DIMENSION_META.map((dim) => (
                  <th
                    key={dim.key}
                    scope="col"
                    title={dim.fullLabel !== dim.tableLabel ? dim.fullLabel : undefined}
                    className="whitespace-nowrap px-2 py-3 text-[10px] font-bold uppercase tracking-wide text-slate-500 sm:px-2.5 sm:text-[11px] dark:text-slate-400"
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
                    className="sticky left-0 z-10 bg-white px-3 py-3 align-middle shadow-[4px_0_8px_-4px_rgba(15,23,42,0.12)] sm:px-3.5 md:shadow-none dark:bg-[#162033] dark:shadow-[4px_0_10px_-4px_rgba(0,0,0,0.45)] md:dark:shadow-none"
                  >
                    <button
                      type="button"
                      onClick={() => jumpToExplainer(entry.id)}
                      className="text-left text-sm font-extrabold text-indigo-700 underline-offset-4 hover:underline dark:text-indigo-300"
                    >
                      {entry.name}
                    </button>
                    <p className="mt-0.5 text-[11px] leading-4 font-medium text-slate-500 dark:text-slate-400">
                      {entry.examples}
                    </p>
                  </th>
                  {DIMENSION_META.map((dim) => {
                    const cellId = `${entry.id}:${dim.key}`;
                    const cellOpenMode =
                      activeTooltip?.cellId === cellId ? activeTooltip.mode : 'closed';
                    return (
                      <td key={dim.key} className="px-2 py-3 align-middle sm:px-2.5">
                        <MetricTooltipCell
                          cellId={cellId}
                          entryName={entry.name}
                          dimLabel={dim.fullLabel}
                          metric={entry.table[dim.key]}
                          openMode={cellOpenMode}
                          onOpen={openTooltip}
                          onClose={closeTooltip}
                        />
                      </td>
                    );
                  })}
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
              Expand any item for its architecture model, best-fit use cases, and common pitfalls.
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
                    className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition hover:bg-stone-50/80 sm:px-5 dark:hover:bg-slate-800/40"
                  >
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-slate-900 sm:text-base dark:text-white">
                        {entry.name}
                      </span>
                      <span className="rounded-sm bg-stone-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {entry.examples}
                      </span>
                    </div>

                    <ChevronDown
                      aria-hidden="true"
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 dark:text-slate-500 ${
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
