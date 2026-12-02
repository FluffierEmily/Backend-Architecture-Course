import type { HTMLAttributes, ReactNode } from 'react';

type CardPadding = 'none' | 'sm' | 'md' | 'lg';

const CARD_PADDING: Record<CardPadding, string> = {
  none: '',
  sm: 'p-4 sm:p-5',
  md: 'p-4 sm:p-6',
  lg: 'p-4 sm:p-6 lg:p-8',
};

export interface SurfaceCardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'footer';
  padding?: CardPadding;
  children: ReactNode;
}

/**
 * Primary elevated surface card using the top-level 8px (`rounded-lg`) radius.
 */
export function SurfaceCard({
  as = 'div',
  padding = 'lg',
  className = '',
  children,
  ...rest
}: SurfaceCardProps) {
  const Component = as;
  return (
    <Component
      className={`rounded-lg border border-stone-200 bg-white shadow-xs dark:border-slate-700/80 dark:bg-[#162033] ${CARD_PADDING[padding]} ${className}`.trim()}
      {...rest}
    >
      {children}
    </Component>
  );
}

export interface DiagramFrameProps {
  caption?: ReactNode;
  showSwipeHint?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Theme-adaptive canvas wrapper for SVG architecture and concept diagrams (`rounded-md`),
 * with a built-in mobile swipe cue and optional caption.
 */
export function DiagramFrame({
  caption,
  showSwipeHint = true,
  className = '',
  children,
}: DiagramFrameProps) {
  return (
    <figure
      className={`overflow-hidden rounded-md border border-stone-200/90 bg-[var(--diag-canvas)] p-2.5 sm:p-3.5 dark:border-slate-800 ${className}`.trim()}
    >
      {showSwipeHint && (
        <div className="mb-1.5 flex items-center justify-end px-1 text-[10px] font-medium text-slate-500 sm:hidden dark:text-slate-400">
          Swipe diagram
        </div>
      )}
      <div className="overflow-x-auto md:overflow-x-visible">{children}</div>
      {caption && (
        <figcaption className="mt-2 px-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
