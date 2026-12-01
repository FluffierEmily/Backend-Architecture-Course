import type { ReactNode } from 'react';

export type CalloutType = 'info' | 'warning' | 'insight' | 'success' | 'danger' | 'neutral';

interface CalloutStyle {
  container: string;
  headline: string;
  icon: string;
  body: string;
}

const CALLOUT_STYLES: Record<CalloutType, CalloutStyle> = {
  info: {
    container: 'border-sky-500 bg-sky-500/[0.08]',
    headline: 'text-sky-700 dark:text-sky-300',
    icon: 'text-sky-600 dark:text-sky-400',
    body: 'text-slate-800 dark:text-slate-100',
  },
  warning: {
    container: 'border-amber-500 bg-amber-500/[0.08]',
    headline: 'text-amber-800 dark:text-amber-300',
    icon: 'text-amber-600 dark:text-amber-400',
    body: 'text-amber-950 dark:text-amber-100',
  },
  insight: {
    container: 'border-indigo-500 bg-indigo-500/[0.08]',
    headline: 'text-indigo-700 dark:text-indigo-300',
    icon: 'text-indigo-600 dark:text-indigo-400',
    body: 'text-slate-800 dark:text-slate-100',
  },
  success: {
    container: 'border-emerald-500 bg-emerald-500/[0.08]',
    headline: 'text-emerald-700 dark:text-emerald-300',
    icon: 'text-emerald-600 dark:text-emerald-400',
    body: 'text-emerald-950 dark:text-emerald-100',
  },
  danger: {
    container: 'border-rose-500 bg-rose-500/[0.08]',
    headline: 'text-rose-700 dark:text-rose-300',
    icon: 'text-rose-600 dark:text-rose-400',
    body: 'text-rose-950 dark:text-rose-100',
  },
  neutral: {
    container: 'border-stone-400 bg-stone-200/45 dark:border-slate-500 dark:bg-slate-800/50',
    headline: 'text-slate-700 dark:text-slate-200',
    icon: 'text-slate-500 dark:text-slate-400',
    body: 'text-slate-700 dark:text-slate-300',
  },
};

export interface CalloutBoxProps {
  type: CalloutType;
  title?: ReactNode;
  titleRight?: ReactNode;
  icon?: ReactNode;
  inlineTitle?: boolean;
  compact?: boolean;
  className?: string;
  children: ReactNode;
}

export function CalloutBox({
  type,
  title,
  titleRight,
  icon,
  inlineTitle = false,
  compact = false,
  className = '',
  children,
}: CalloutBoxProps) {
  const styles = CALLOUT_STYLES[type];
  const paddingClass = compact ? 'px-3.5 py-2.5' : 'px-4 py-3.5 sm:px-5 sm:py-4';

  if (inlineTitle) {
    return (
      <div
        className={`border-l-4 ${styles.container} ${paddingClass} ${
          compact ? 'text-xs leading-5' : 'text-sm leading-6'
        } ${styles.body} ${className}`}
      >
        <div className={icon ? 'flex items-start gap-2' : undefined}>
          {icon && <span className={`mt-0.5 shrink-0 ${styles.icon}`}>{icon}</span>}
          <div className="min-w-0 flex-1">
            {title && <span className={`font-bold ${styles.headline}`}>{title} </span>}
            {children}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`border-l-4 ${styles.container} ${paddingClass} ${styles.body} ${className}`}>
      {(title || titleRight) && (
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          {title && (
            <p
              className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${styles.headline}`}
            >
              {icon && <span className={`shrink-0 ${styles.icon}`}>{icon}</span>}
              <span>{title}</span>
            </p>
          )}
          {titleRight && <div className="shrink-0">{titleRight}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
