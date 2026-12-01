import { memo, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Check, ChevronDown, ChevronUp, Copy, Wrench } from 'lucide-react';
import type { ImplementationRecipe } from '../types/course';
import { CalloutBox } from './CalloutBox';
import { CourseText } from './CourseText';

interface ImplementationDrawerProps {
  recipes: ImplementationRecipe[];
  triggerLabel?: string;
  variant?: 'card' | 'compact' | 'inline';
  className?: string;
}

export const ImplementationDrawer = memo(function ImplementationDrawer({
  recipes,
  triggerLabel = 'How to Implement',
  variant = 'card',
  className = '',
}: ImplementationDrawerProps) {
  const [open, setOpen] = useState(variant === 'inline');
  const [activeIdx, setActiveIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setActiveIdx(0);
    setOpen(variant === 'inline');
    setCopied(false);
  }, [recipes, variant]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (recipes.length === 0) return null;

  const activeRecipe = recipes[activeIdx] ?? recipes[0];

  const handleCopy = async (snippet: string) => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      setCopied(false);
    }
  };

  const previewLabels = recipes.map((r) => r.label).join(' · ');
  const isSingleRecipe = recipes.length === 1;
  const hasMultipleRecipes = recipes.length > 1;

  const renderTabs = (extraClassName = '') => (
    <div
      className={`no-scrollbar flex flex-nowrap items-center gap-1 overflow-x-auto md:flex-wrap md:overflow-x-visible ${extraClassName}`.trim()}
      role="tablist"
      aria-label="Implementation guides"
    >
      {recipes.map((recipe, idx) => {
        const isSelected = idx === activeIdx;
        return (
          <button
            key={recipe.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => {
              setActiveIdx(idx);
              setCopied(false);
            }}
            className={`shrink-0 whitespace-nowrap rounded-sm px-2.5 py-1 text-xs transition ${
              isSelected
                ? 'bg-white font-semibold text-slate-900 shadow-2xs ring-1 ring-inset ring-stone-200/80 dark:bg-slate-800/90 dark:text-slate-100 dark:ring-slate-700/80'
                : 'font-medium text-slate-500 hover:bg-stone-200/50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200'
            }`}
          >
            <span className="opacity-55">{idx + 1}.</span> {recipe.label}
          </button>
        );
      })}
    </div>
  );

  const isTintedPanel = variant === 'card' || variant === 'inline';

  return (
    <div
      className={`${
        isTintedPanel
          ? '@container overflow-hidden rounded-md border border-stone-200/80 bg-slate-900/[0.025] dark:border-slate-700/60 dark:bg-slate-800/35 '
          : ''
      }${className}`}
    >
      {variant === 'inline' ? (
        hasMultipleRecipes && (
          <div className="border-b border-stone-200/65 px-3.5 py-2 sm:px-4 dark:border-slate-700/45">
            {renderTabs()}
          </div>
        )
      ) : variant === 'compact' ? (
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 transition hover:text-indigo-500 dark:text-indigo-300 dark:hover:text-indigo-200"
        >
          <Wrench className="h-3.5 w-3.5 shrink-0" />
          <span>
            {open
              ? isSingleRecipe
                ? `${triggerLabel}: ${activeRecipe.label}`
                : triggerLabel
              : `${triggerLabel}: ${activeRecipe.label}`}
          </span>
          {open ? (
            <ChevronUp className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 shrink-0" />
          )}
        </button>
      ) : (
        <div
          className={`flex flex-wrap items-center gap-x-3 gap-y-2 ${
            open ? 'border-b border-stone-200/65 dark:border-slate-700/45' : ''
          } ${open && hasMultipleRecipes ? 'px-3.5 py-2 sm:px-4' : ''}`}
        >
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            className={`group min-w-0 items-center justify-between gap-3 text-left transition ${
              open && hasMultipleRecipes
                ? 'hidden shrink-0 py-1 sm:flex'
                : 'flex w-full px-3.5 py-2.5 hover:bg-stone-100/70 sm:px-4 dark:hover:bg-slate-800/35'
            }`}
          >
            <div className="flex min-w-0 items-center gap-2">
              <Wrench className="h-3.5 w-3.5 shrink-0 text-indigo-500/80 dark:text-indigo-400/80" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-700 transition group-hover:text-indigo-600 dark:text-slate-200 dark:group-hover:text-indigo-300">
                  <span className={open ? 'hidden sm:inline' : undefined}>{triggerLabel}</span>
                  {!open && hasMultipleRecipes && (
                    <span className="ml-1.5 font-normal text-slate-500 dark:text-slate-400">
                      ({recipes.length})
                    </span>
                  )}
                  {open && isSingleRecipe && (
                    <span className="font-semibold text-slate-700 sm:ml-1.5 sm:font-normal sm:text-slate-500 dark:text-slate-200 dark:sm:text-slate-400">
                      <span className="hidden sm:inline">· </span>
                      {activeRecipe.label}
                    </span>
                  )}
                </p>
                {!open && (
                  <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {previewLabels}
                  </p>
                )}
              </div>
            </div>

            {(!open || isSingleRecipe) && (
              <span className="inline-flex shrink-0 items-center text-xs font-medium text-slate-500 transition group-hover:text-slate-800 sm:gap-1 dark:text-slate-400 dark:group-hover:text-slate-200">
                <span className="sr-only sm:not-sr-only">{open ? 'Hide' : 'Show'}</span>
                {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </span>
            )}
          </button>

          {open && hasMultipleRecipes && (
            <>
              <span
                aria-hidden="true"
                className="hidden h-3.5 w-px shrink-0 bg-stone-300/75 @xl:block dark:bg-slate-700/75"
              />
              {renderTabs(
                'min-w-0 flex-1 sm:order-3 sm:w-full sm:flex-none @xl:order-none @xl:w-auto @xl:flex-1',
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="ml-auto inline-flex shrink-0 items-center rounded-sm p-1 text-xs font-medium text-slate-500 transition hover:text-slate-800 sm:gap-1 sm:px-1.5 dark:text-slate-400 dark:hover:text-slate-200"
              >
                <span className="sr-only sm:not-sr-only">Hide</span>
                <ChevronUp className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      )}

      {open && (
        <div
          className={
            isTintedPanel
              ? 'space-y-3.5 px-3.5 py-3.5 sm:px-4 sm:py-4'
              : 'mt-3 space-y-3 border-l-2 border-indigo-500/30 pl-3.5 dark:border-indigo-400/30'
          }
        >
          {variant === 'compact' && hasMultipleRecipes && renderTabs()}

          {/* Active Recipe Summary */}
          <p className="text-sm leading-6 text-slate-700 dark:text-slate-200">
            <CourseText text={activeRecipe.summary} />
          </p>

          {/* Numbered Micro-Steps */}
          <ol className="space-y-2">
            {activeRecipe.steps.map((step, i) => (
              <li
                key={step}
                className="flex items-start gap-2.5 text-xs leading-6 text-slate-700 sm:text-[13px] dark:text-slate-200"
              >
                <span className="w-4 shrink-0 text-right font-mono text-xs font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
                  {i + 1}.
                </span>
                <span>
                  <CourseText text={step} />
                </span>
              </li>
            ))}
          </ol>

          {/* Optional Copyable Starter Snippet */}
          {activeRecipe.code && (
            <div className="overflow-hidden rounded-md border border-slate-800/80 bg-[#0b1120]">
              <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 px-3 py-1.5 sm:px-3.5">
                <span className="truncate font-mono text-[11px] font-medium text-slate-400">
                  {activeRecipe.code.filename}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(activeRecipe.code!.snippet)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-sm px-2 py-1 text-[11px] font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto p-3 font-mono text-[11px] leading-6 text-slate-200 sm:p-3.5 sm:text-xs lg:overflow-x-visible lg:whitespace-pre-wrap lg:break-words">
                <code>{activeRecipe.code.snippet.trimEnd()}</code>
              </pre>
            </div>
          )}

          {/* Optional Single-Line Gotcha */}
          {activeRecipe.watchOut && (
            <CalloutBox
              type="warning"
              title="Gotcha:"
              inlineTitle
              compact
              icon={<AlertTriangle className="h-3.5 w-3.5" />}
            >
              <CourseText text={activeRecipe.watchOut} />
            </CalloutBox>
          )}
        </div>
      )}
    </div>
  );
});
