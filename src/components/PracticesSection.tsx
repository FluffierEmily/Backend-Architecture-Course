import { useMemo, useState, type ReactNode } from 'react';
import { AlertOctagon, ChevronDown, ShieldCheck } from 'lucide-react';
import type { ArchitectureId, BestPracticeItem, PitfallItem } from '../types/course';
import { CourseText } from './CourseText';
import { ImplementationDrawer } from './ImplementationDrawer';

interface AccordionGroupItem {
  id: string;
  title: string;
  content: ReactNode;
}

interface PracticeAccordionGroupProps {
  idPrefix: string;
  title: string;
  icon: ReactNode;
  items: AccordionGroupItem[];
  defaultExpandedAll?: boolean;
}

function PracticeAccordionGroup({
  idPrefix,
  title,
  icon,
  items,
  defaultExpandedAll = false,
}: PracticeAccordionGroupProps) {
  const [openIds, setOpenIds] = useState<string[]>(() =>
    defaultExpandedAll ? items.map((item) => item.id) : []
  );

  const openSet = new Set(openIds);
  const allOpen = items.length > 0 && openIds.length === items.length;

  const toggleItem = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const toggleAll = () => {
    setOpenIds(allOpen ? [] : items.map((item) => item.id));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
          {icon}
          <span>{title}</span>
          <span className="font-mono text-xs font-medium tabular-nums text-slate-400 dark:text-slate-500">
            ({items.length})
          </span>
        </h3>

        <button
          type="button"
          onClick={toggleAll}
          aria-label={allOpen ? `Collapse all ${title.toLowerCase()}` : `Expand all ${title.toLowerCase()}`}
          className="text-xs font-medium text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
        >
          {allOpen ? 'Collapse all' : 'Expand all'}
        </button>
      </div>

      <div className="divide-y divide-stone-200/80 border-y border-stone-200/80 dark:divide-slate-800 dark:border-slate-800">
        {items.map((item, idx) => {
          const isOpen = openSet.has(item.id);
          const triggerId = `${idPrefix}-trigger-${idx}`;
          const panelId = `${idPrefix}-panel-${idx}`;

          return (
            <div key={item.id}>
              <h4>
                <button
                  id={triggerId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(item.id)}
                  className="group flex w-full items-start justify-between gap-3 px-1.5 py-3.5 text-left transition-colors hover:bg-stone-100/60 sm:items-center sm:px-2 dark:hover:bg-slate-800/35"
                >
                  <span className="flex min-w-0 items-baseline gap-3">
                    <span className="w-5 shrink-0 font-mono text-xs font-medium tabular-nums text-slate-400 transition-colors group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300">
                      {idx + 1}.{' '}
                    </span>
                    <span className="text-sm font-semibold leading-6 text-slate-900 dark:text-slate-100">
                      <CourseText text={item.title} interactive={false} />
                    </span>
                  </span>

                  <ChevronDown
                    aria-hidden="true"
                    className={`mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 sm:mt-0 dark:text-slate-500 ${
                      isOpen
                        ? 'rotate-180 text-slate-700 dark:text-slate-200'
                        : 'group-hover:text-slate-600 dark:group-hover:text-slate-300'
                    }`}
                  />
                </button>
              </h4>

              {isOpen && (
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  className="pb-4 pl-9 pr-2 pt-0.5 sm:pl-10"
                >
                  {item.content}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface PracticesSectionProps {
  moduleId: ArchitectureId;
  bestPractices: BestPracticeItem[];
  pitfalls: PitfallItem[];
  defaultExpandedAll?: boolean;
}

export function PracticesSection({
  moduleId,
  bestPractices,
  pitfalls,
  defaultExpandedAll = false,
}: PracticesSectionProps) {
  const bestPracticeItems = useMemo<AccordionGroupItem[]>(
    () =>
      bestPractices.map((bp) => ({
        id: bp.title,
        title: bp.title,
        content: (
          <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
            <CourseText text={bp.detail} />
          </p>
        ),
      })),
    [bestPractices]
  );

  const pitfallItems = useMemo<AccordionGroupItem[]>(
    () =>
      pitfalls.map((pf) => {
        const recipes = pf.howToImplement ? [pf.howToImplement] : null;
        return {
          id: pf.title,
          title: pf.title,
          content: (
            <>
              <dl className="space-y-3">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Red flag
                  </dt>
                  <dd className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    <CourseText text={pf.symptom} />
                  </dd>
                </div>
                <div className="border-l-2 border-stone-300 bg-stone-200/45 px-3.5 py-2.5 dark:border-slate-600 dark:bg-slate-800/45">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                    Fix
                  </dt>
                  <dd className="mt-1 text-sm leading-6 text-slate-700 dark:text-slate-200">
                    <CourseText text={pf.fix} />
                  </dd>
                </div>
              </dl>
              {recipes && (
                <ImplementationDrawer
                  recipes={recipes}
                  triggerLabel="How to implement"
                  variant="compact"
                  className="mt-3"
                />
              )}
            </>
          ),
        };
      }),
    [pitfalls]
  );

  return (
    <div className="space-y-8 sm:space-y-9">
      <PracticeAccordionGroup
        idPrefix={`${moduleId}-best-practice`}
        title="Best Practices"
        icon={
          <ShieldCheck
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-emerald-600/75 dark:text-emerald-400/70"
          />
        }
        items={bestPracticeItems}
        defaultExpandedAll={defaultExpandedAll}
      />

      <PracticeAccordionGroup
        idPrefix={`${moduleId}-pitfall`}
        title="Common Pitfalls"
        icon={
          <AlertOctagon
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-rose-600/75 dark:text-rose-400/70"
          />
        }
        items={pitfallItems}
        defaultExpandedAll={defaultExpandedAll}
      />
    </div>
  );
}
