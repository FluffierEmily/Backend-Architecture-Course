import type { ReactNode } from 'react';

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
  activeClassName?: string;
}

export interface SegmentedControlProps<T extends string> {
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
  className?: string;
  buttonClassName?: string;
}

/**
 * Concentric segmented switcher: 6px (`rounded-md`) outer track with 4px (`rounded-sm`)
 * inner segments (`R_outer = R_inner + padding`).
 */
export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  className = '',
  buttonClassName = '',
}: SegmentedControlProps<T>) {
  return (
    <div
      className={`rounded-md border border-stone-200 bg-stone-100 p-1 text-xs font-semibold dark:border-slate-700 dark:bg-[#0f172a] ${className}`.trim()}
    >
      {options.map((opt) => {
        const isActive = opt.value === value;
        const activeClasses = opt.activeClassName ?? 'bg-indigo-600 text-white shadow-xs';
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(opt.value)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-sm px-3 py-2 transition sm:py-1.5 ${
              isActive
                ? activeClasses
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            } ${buttonClassName}`.trim()}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
