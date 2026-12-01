import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

export interface StepProgressNavItem {
  id: string;
  label: string;
  visited?: boolean;
  status?: 'visited' | 'success' | 'warning';
}

interface StepProgressNavProps {
  items: readonly StepProgressNavItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
  noun: string;
  triggerSuffix?: string;
  prevLabel: string;
  nextLabel: string;
  menuWidthClass?: string;
  className?: string;
}

const CHECK_COLOR_BY_STATUS = {
  visited: 'text-emerald-500',
  success: 'text-emerald-500',
  warning: 'text-amber-400',
} as const;

const TRACK_COLOR_BY_STATUS = {
  visited: 'bg-indigo-400/40 hover:bg-indigo-400/70',
  success: 'bg-emerald-500/70',
  warning: 'bg-amber-400/70',
} as const;

export function StepProgressNav({
  items,
  activeIndex,
  onSelect,
  noun,
  triggerSuffix,
  prevLabel,
  nextLabel,
  menuWidthClass = 'w-[min(20rem,calc(100vw-3rem))]',
  className = 'mb-5 sm:mb-6',
}: StepProgressNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('pointerdown', handlePointerDown, true);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  if (items.length === 0) return null;

  const clampedIndex = Math.max(0, Math.min(items.length - 1, activeIndex));

  const handleSelect = (index: number) => {
    onSelect(index);
    setMenuOpen(false);
  };

  return (
    <div className={`space-y-2.5 ${className}`.trim()}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div ref={menuRef} className="relative min-w-0">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            className="-ml-2.5 inline-flex max-w-full items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-stone-200/60 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <span className="truncate">
              {noun} {clampedIndex + 1} of {items.length}
              {triggerSuffix ? ` · ${triggerSuffix}` : ''}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 opacity-70 transition-transform ${
                menuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {menuOpen && (
            <div
              className={`absolute left-0 z-20 mt-1.5 max-h-80 ${menuWidthClass} overflow-y-auto rounded-md border border-stone-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-[#0f172a]`}
            >
              {items.map((item, idx) => {
                const isCurrent = idx === clampedIndex;
                const status = item.status ?? (item.visited ? 'visited' : undefined);
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => handleSelect(idx)}
                    className={`flex w-full items-center justify-between gap-2 rounded-sm px-3 py-2.5 text-left text-xs font-medium transition ${
                      isCurrent
                        ? 'bg-indigo-500/15 font-semibold text-indigo-700 dark:text-indigo-300'
                        : 'text-slate-700 hover:bg-stone-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="truncate">
                      {idx + 1}. {item.label}
                    </span>
                    {status && (
                      <Check
                        className={`h-3.5 w-3.5 shrink-0 ${CHECK_COLOR_BY_STATUS[status]}`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="-mr-2 flex shrink-0 items-center gap-1">
          <button
            type="button"
            disabled={clampedIndex === 0}
            onClick={() => handleSelect(Math.max(0, clampedIndex - 1))}
            aria-label={prevLabel}
            className="rounded-sm p-2 text-slate-500 transition hover:bg-stone-100 hover:text-slate-900 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={clampedIndex === items.length - 1}
            onClick={() => handleSelect(Math.min(items.length - 1, clampedIndex + 1))}
            aria-label={nextLabel}
            className="rounded-sm p-2 text-slate-500 transition hover:bg-stone-100 hover:text-slate-900 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Quiet Segmented Progress Track */}
      <div className="flex gap-1.5" aria-hidden="true">
        {items.map((item, idx) => {
          const status = item.status ?? (item.visited ? 'visited' : undefined);
          return (
            <button
              key={item.id}
              type="button"
              tabIndex={-1}
              title={`${idx + 1}. ${item.label}`}
              onClick={() => handleSelect(idx)}
              className={`h-1.5 flex-1 rounded-xs transition-colors ${
                idx === clampedIndex
                  ? 'bg-indigo-500'
                  : status
                    ? TRACK_COLOR_BY_STATUS[status]
                    : 'bg-stone-200 hover:bg-stone-300 dark:bg-slate-700/80 dark:hover:bg-slate-600'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
