import { Fragment, memo, useCallback, useMemo, useRef, useState } from 'react';
import {
  HIGHLIGHT_PALETTE,
  HIGHLIGHT_PLAIN_COLOR,
  HIGHLIGHTED_CODE_BY_ID,
  type CompactCodeLine,
} from 'virtual:highlighted-code';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  HelpCircle,
} from 'lucide-react';
import type { CodeAnnotation, CodeComparisonItem } from '../types/course';
import { usePersistedState } from '../hooks/usePersistedState';
import { ImplementationDrawer } from './ImplementationDrawer';
import { CalloutBox } from './CalloutBox';
import { CourseText } from './CourseText';

interface CodeComparisonProps {
  item: CodeComparisonItem;
  onInspect?: (id: string) => void;
}

type CodeSide = 'problem' | 'refactored';
type LineVisualState = 'active' | 'other' | 'quiz' | 'normal';

function buildLineAnnotationMap(
  annotations: CodeAnnotation[],
  side: CodeSide
): Map<number, CodeAnnotation[]> {
  const map = new Map<number, CodeAnnotation[]>();
  for (const annotation of annotations) {
    const [start, end] = side === 'problem' ? annotation.problemLines : annotation.refactoredLines;
    for (let line = start; line <= end; line++) {
      const existing = map.get(line);
      if (existing) {
        existing.push(annotation);
      } else {
        map.set(line, [annotation]);
      }
    }
  }
  return map;
}

function getNextLineAnnotation(
  matchedAnnotations: readonly CodeAnnotation[] | undefined,
  activeAnnotationId: string | undefined
): CodeAnnotation | undefined {
  if (!matchedAnnotations || matchedAnnotations.length === 0) return undefined;
  const activeIdx = matchedAnnotations.findIndex((ann) => ann.id === activeAnnotationId);
  if (activeIdx === -1) return matchedAnnotations[0];
  if (activeIdx + 1 < matchedAnnotations.length) {
    return matchedAnnotations[activeIdx + 1];
  }
  return undefined;
}

interface CodeLineProps {
  line: CompactCodeLine;
  lineNumber: number;
  side: CodeSide;
  isProblem: boolean;
  isQuizProblem: boolean;
  visualState: LineVisualState;
  matchedAnnotations: readonly CodeAnnotation[] | undefined;
  nextAnnotation: CodeAnnotation | undefined;
  activeAnnotation: CodeAnnotation | undefined;
  isExpanded: boolean;
  onLineClick: (
    side: CodeSide,
    lineNumber: number,
    matchedAnnotations: readonly CodeAnnotation[] | undefined
  ) => void;
}

const CodeLine = memo(
  function CodeLine({
    line,
    lineNumber,
    side,
    isProblem,
    isQuizProblem,
    visualState,
    matchedAnnotations,
    nextAnnotation,
    activeAnnotation,
    isExpanded,
    onLineClick,
  }: CodeLineProps) {
    const isInteractive = isQuizProblem || Boolean(matchedAnnotations?.length);

    let highlightClasses =
      visualState === 'quiz'
        ? 'border-l-2 border-transparent hover:bg-indigo-500/10 cursor-pointer'
        : 'border-l-2 border-transparent hover:bg-white/[0.03]';
    if (visualState === 'active') {
      highlightClasses = isProblem
        ? 'border-l-4 border-rose-400 bg-rose-500/15 hover:bg-rose-500/20 cursor-pointer'
        : 'border-l-4 border-emerald-400 bg-emerald-500/15 hover:bg-emerald-500/20 cursor-pointer';
    } else if (visualState === 'other') {
      highlightClasses = isProblem
        ? 'border-l-2 border-rose-400/55 bg-rose-500/[0.08] hover:bg-rose-500/15 cursor-pointer'
        : 'border-l-2 border-emerald-400/55 bg-emerald-500/[0.08] hover:bg-emerald-500/15 cursor-pointer';
    }

    const lineTitle = isQuizProblem
      ? `Check line ${lineNumber}`
      : nextAnnotation
      ? `Show comment: ${nextAnnotation.label}`
      : isExpanded && activeAnnotation
      ? `Hide comment: ${activeAnnotation.label}`
      : undefined;

    return (
      <div
        onClick={
          isInteractive ? () => onLineClick(side, lineNumber, matchedAnnotations) : undefined
        }
        role={isInteractive ? 'button' : undefined}
        tabIndex={isInteractive ? 0 : undefined}
        aria-expanded={!isQuizProblem && isInteractive ? isExpanded : undefined}
        onKeyDown={
          isInteractive
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onLineClick(side, lineNumber, matchedAnnotations);
                }
              }
            : undefined
        }
        title={lineTitle}
        className={`flex px-2.5 transition-colors sm:px-3.5 ${
          isInteractive
            ? 'py-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-indigo-400 sm:py-0.5'
            : 'py-0.5'
        } ${highlightClasses}`}
      >
        <span className="mr-2.5 inline-block w-5 shrink-0 select-none text-right text-[11px] text-slate-500 sm:mr-4 sm:w-6 sm:text-xs">
          {lineNumber}
        </span>
        <span className="min-w-0 flex-1 whitespace-pre lg:whitespace-pre-wrap lg:break-words">
          {line.length === 0 ? (
            '\n'
          ) : (
            line.map((token, key) =>
              typeof token === 'string' ? (
                <span key={key}>{token}</span>
              ) : (
                <span key={key} style={HIGHLIGHT_PALETTE[token[1]]}>
                  {token[0]}
                </span>
              )
            )
          )}
        </span>
      </div>
    );
  },
  (prev, next) =>
    prev.line === next.line &&
    prev.lineNumber === next.lineNumber &&
    prev.side === next.side &&
    prev.isProblem === next.isProblem &&
    prev.isQuizProblem === next.isQuizProblem &&
    prev.visualState === next.visualState &&
    prev.matchedAnnotations === next.matchedAnnotations &&
    prev.nextAnnotation === next.nextAnnotation &&
    prev.activeAnnotation === next.activeAnnotation &&
    prev.isExpanded === next.isExpanded &&
    prev.onLineClick === next.onLineClick
);

interface CodeAnnotationCommentProps {
  annotation: CodeAnnotation;
  side: CodeSide;
  quizMode: boolean;
  showPointer: boolean;
}

const CodeAnnotationComment = memo(function CodeAnnotationComment({
  annotation,
  side,
  quizMode,
  showPointer,
}: CodeAnnotationCommentProps) {
  const isProblem = side === 'problem';
  const useSuccessStyle = !isProblem || quizMode;
  const [start, end] = isProblem ? annotation.problemLines : annotation.refactoredLines;
  const lineRange = start === end ? `L${start}` : `L${start}–${end}`;
  const heading = quizMode
    ? `Spotted · ${annotation.label}`
    : `${isProblem ? 'Why this breaks' : 'Why the refactor works'} · ${annotation.label}`;
  const explanation = isProblem ? annotation.problemExplanation : annotation.refactoredExplanation;

  return (
    <div
      role="note"
      data-annotation-comment={annotation.id}
      className={`relative w-full rounded-md border px-3.5 py-2.5 shadow-lg shadow-black/40 sm:px-4 sm:py-3 ${
        useSuccessStyle
          ? 'border-emerald-400/35 bg-[#0f2222] text-emerald-100'
          : 'border-rose-400/35 bg-[#1b1424] text-rose-100'
      }`}
    >
      {showPointer && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -top-[6px] left-9 h-2.5 w-2.5 rotate-45 border-l border-t sm:left-11 ${
            useSuccessStyle
              ? 'border-emerald-400/35 bg-[#0f2222]'
              : 'border-rose-400/35 bg-[#1b1424]'
          }`}
        />
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`font-mono text-xs font-semibold ${
              useSuccessStyle ? 'text-emerald-400/80' : 'text-rose-400/80'
            }`}
          >
            //
          </span>
          <span
            className={`text-xs font-bold uppercase tracking-wider ${
              useSuccessStyle ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            {heading}
          </span>
        </div>
        <span className="shrink-0 font-mono text-[11px] text-slate-400">{lineRange}</span>
      </div>
      <p className="mt-1.5 text-[13px] leading-6 text-slate-200 sm:text-sm sm:leading-6">
        <CourseText text={explanation} />
      </p>
    </div>
  );
});

interface CodePaneProps {
  itemId: string;
  side: CodeSide;
  code: string;
  title: string;
  file: string;
  annotations: readonly CodeAnnotation[];
  lineMap: Map<number, CodeAnnotation[]>;
  quizMode: boolean;
  activeAnnotation: CodeAnnotation | undefined;
  spottedSet: ReadonlySet<string>;
  onLineClick: (
    side: CodeSide,
    lineNumber: number,
    matchedAnnotations: readonly CodeAnnotation[] | undefined
  ) => void;
}

const CodePane = memo(function CodePane({
  itemId,
  side,
  code,
  title,
  file,
  annotations,
  lineMap,
  quizMode,
  activeAnnotation,
  spottedSet,
  onLineClick,
}: CodePaneProps) {
  const isProblem = side === 'problem';
  const isQuizProblem = quizMode && isProblem;
  const highlightedLines = useMemo<CompactCodeLine[]>(() => {
    const precomputed = HIGHLIGHTED_CODE_BY_ID[itemId]?.[side];
    if (precomputed) return precomputed;
    return code
      .trimEnd()
      .split('\n')
      .map((line) => (line ? [line] : []));
  }, [itemId, side, code]);

  const annotationsByEndLine = useMemo(() => {
    const visibleAnnotations = quizMode
      ? isProblem
        ? annotations.filter((ann) => spottedSet.has(ann.id))
        : []
      : activeAnnotation
      ? [activeAnnotation]
      : [];

    const map = new Map<number, CodeAnnotation[]>();
    const lineCount = highlightedLines.length;
    if (lineCount === 0) return map;

    for (const ann of visibleAnnotations) {
      const [, end] = isProblem ? ann.problemLines : ann.refactoredLines;
      const anchorLine = Math.min(Math.max(1, end), lineCount);
      const existing = map.get(anchorLine);
      if (existing) {
        existing.push(ann);
      } else {
        map.set(anchorLine, [ann]);
      }
    }
    return map;
  }, [annotations, activeAnnotation, highlightedLines.length, isProblem, quizMode, spottedSet]);

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-md border bg-[#0b1120] ${
        isProblem ? 'border-rose-500/25' : 'border-emerald-500/25'
      }`}
    >
      {/* Calm Pane Header */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-2.5 sm:px-4 sm:py-3 ${
          isProblem
            ? 'border-rose-500/20 bg-rose-950/25'
            : 'border-emerald-500/20 bg-emerald-950/25'
        }`}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {isProblem ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            )}
            <span
              className={`truncate text-xs font-semibold sm:text-sm ${
                isProblem ? 'text-rose-200' : 'text-emerald-200'
              }`}
            >
              {title}
            </span>
          </div>
          <p className="mt-0.5 truncate font-mono text-[11px] text-slate-400 sm:text-xs">{file}</p>
        </div>
        <span
          className={`shrink-0 text-[10px] font-bold uppercase tracking-wider sm:text-[11px] ${
            isProblem ? 'text-rose-300' : 'text-emerald-300'
          }`}
        >
          {isProblem ? 'Problematic' : 'Refactored'}
        </span>
      </div>

      {/* Highlighted Code with Comfortable Line Spacing */}
      <div className="overflow-x-auto py-3 text-xs leading-6 sm:py-4 sm:text-[13px] sm:leading-6 lg:overflow-x-visible">
        <pre
          className="m-0 bg-transparent font-mono"
          style={{ color: HIGHLIGHT_PLAIN_COLOR }}
        >
          {highlightedLines.map((line, idx) => {
            const lineNumber = idx + 1;
            const matchedAnnotations = lineMap.get(lineNumber);
            const isSpotted = matchedAnnotations
              ? matchedAnnotations.some((ann) => spottedSet.has(ann.id))
              : false;
            const matchesActive = matchedAnnotations
              ? matchedAnnotations.some((ann) => ann.id === activeAnnotation?.id)
              : false;

            let visualState: LineVisualState = 'normal';
            if (isQuizProblem) {
              visualState = isSpotted ? 'active' : 'quiz';
            } else if (matchedAnnotations && matchedAnnotations.length > 0) {
              visualState = matchesActive ? 'active' : 'other';
            }

            const nextAnnotation = getNextLineAnnotation(
              matchedAnnotations,
              activeAnnotation?.id
            );

            const anchoredAnnotations = annotationsByEndLine.get(lineNumber);

            return (
              <Fragment key={lineNumber}>
                <CodeLine
                  line={line}
                  lineNumber={lineNumber}
                  side={side}
                  isProblem={isProblem}
                  isQuizProblem={isQuizProblem}
                  visualState={visualState}
                  matchedAnnotations={matchedAnnotations}
                  nextAnnotation={nextAnnotation}
                  activeAnnotation={matchesActive ? activeAnnotation : undefined}
                  isExpanded={matchesActive}
                  onLineClick={onLineClick}
                />
                {anchoredAnnotations && anchoredAnnotations.length > 0 && (
                  <div className="dark w-full space-y-2.5 whitespace-normal px-2.5 pb-2.5 pt-2 font-sans sm:px-3.5">
                    {anchoredAnnotations.map((ann, annIdx) => (
                      <CodeAnnotationComment
                        key={ann.id}
                        annotation={ann}
                        side={side}
                        quizMode={quizMode}
                        showPointer={annIdx === 0}
                      />
                    ))}
                  </div>
                )}
              </Fragment>
            );
          })}
        </pre>
      </div>
    </div>
  );
});

export const CodeComparison = memo(function CodeComparison({
  item,
  onInspect,
}: CodeComparisonProps) {
  const [selectedId, setSelectedId] = usePersistedState<string | null>(
    `code.${item.id}.selectedAnnotationId`,
    null,
    (v): v is string | null =>
      v === null || (typeof v === 'string' && item.annotations.some((a) => a.id === v))
  );
  const [quizMode, setQuizMode] = useState(false);
  const [spottedIds, setSpottedIds] = useState<string[]>([]);
  const [quizHint, setQuizHint] = useState<string | null>(null);

  const problemLineMap = useMemo(
    () => buildLineAnnotationMap(item.annotations, 'problem'),
    [item.annotations]
  );
  const refactoredLineMap = useMemo(
    () => buildLineAnnotationMap(item.annotations, 'refactored'),
    [item.annotations]
  );
  const spottedSet = useMemo(() => new Set(spottedIds), [spottedIds]);

  const activeAnnotation = selectedId
    ? item.annotations.find((a) => a.id === selectedId)
    : undefined;
  const allSpotted = spottedIds.length === item.annotations.length;

  const handleSelect = useCallback(
    (annotationId: string | null) => {
      setSelectedId(annotationId);
      onInspect?.(item.id);
    },
    [item.id, onInspect, setSelectedId]
  );

  const toggleQuizMode = () => {
    setQuizMode((prev) => {
      const next = !prev;
      if (next) {
        setSpottedIds([]);
        setQuizHint(null);
      }
      return next;
    });
  };

  const lineClickHandlerRef = useRef<
    (
      side: CodeSide,
      lineNumber: number,
      matchedAnnotations: readonly CodeAnnotation[] | undefined
    ) => void
  >(() => {});

  lineClickHandlerRef.current = (side, lineNumber, matchedAnnotations) => {
    if (quizMode && side === 'problem') {
      if (matchedAnnotations && matchedAnnotations.length > 0) {
        const targetAnnotation =
          matchedAnnotations.find((ann) => !spottedSet.has(ann.id)) ?? matchedAnnotations[0];
        setSpottedIds((prev) =>
          prev.includes(targetAnnotation.id) ? prev : [...prev, targetAnnotation.id]
        );
        setQuizHint(null);
        onInspect?.(item.id);
      } else {
        setQuizHint(
          `Line ${lineNumber} looks safe. Click where coupling, timeouts, retries, or side effects happen.`
        );
      }
      return;
    }

    if (matchedAnnotations && matchedAnnotations.length > 0) {
      const nextAnnotation = getNextLineAnnotation(matchedAnnotations, activeAnnotation?.id);
      handleSelect(nextAnnotation?.id ?? null);
    }
  };

  const handleLineClick = useCallback(
    (
      side: CodeSide,
      lineNumber: number,
      matchedAnnotations: readonly CodeAnnotation[] | undefined
    ) => {
      lineClickHandlerRef.current(side, lineNumber, matchedAnnotations);
    },
    []
  );

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 sm:text-lg dark:text-white">
            <CourseText text={item.title} />
          </h3>
          <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
            <CourseText text={item.subtitle} />
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-4 self-start">
          <button
            type="button"
            onClick={toggleQuizMode}
            className={`inline-flex items-center gap-1.5 py-1 text-xs font-semibold transition sm:py-0 ${
              quizMode
                ? 'text-indigo-600 underline decoration-indigo-500/50 underline-offset-4 dark:text-indigo-300'
                : 'text-slate-500 underline decoration-slate-400/50 underline-offset-4 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-300'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5" />
            {quizMode ? 'Exit Quiz Mode' : 'Quiz Me First'}
          </button>
        </div>
      </div>

      {/* Scenario Context */}
      <CalloutBox type="neutral" title="Scenario:" inlineTitle>
        <CourseText text={item.context} />
      </CalloutBox>

      {/* Full-Width Code Panes (Stacked vertically so code has full horizontal room) */}
      {quizMode ? (
        <div className="space-y-4">
          <div className="border-t border-stone-200 pt-4 dark:border-slate-800">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="text-indigo-600 dark:text-indigo-400">
                    Spot the Pitfall · Active Recall
                  </span>
                  <span className="text-slate-400 dark:text-slate-600">·</span>
                  <span className="font-mono text-slate-600 dark:text-slate-300">
                    Spotted {spottedIds.length} of {item.annotations.length}
                  </span>
                </div>

                <h4 className="mt-1.5 text-base font-extrabold text-slate-900 dark:text-white">
                  {allSpotted
                    ? 'You spotted every pitfall!'
                    : 'Tap the risky lines in the Problematic code'}
                </h4>
                <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {allSpotted
                    ? 'Reveal the Refactored code to compare how each issue is fixed.'
                    : 'Tap any line in the Problematic code that looks risky before viewing the refactored solution.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setQuizMode(false);
                  onInspect?.(item.id);
                }}
                className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-md bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-indigo-500 sm:w-auto"
              >
                <Eye className="h-4 w-4" />
                Reveal Refactored Code
              </button>
            </div>

            {/* Progress Track */}
            <div className="mt-4 flex gap-1.5" aria-hidden="true">
              {item.annotations.map((ann) => (
                <div
                  key={ann.id}
                  className={`h-1.5 flex-1 rounded-xs transition-colors ${
                    spottedSet.has(ann.id)
                      ? 'bg-emerald-500'
                      : 'bg-stone-200 dark:bg-slate-700/80'
                  }`}
                />
              ))}
            </div>
          </div>

          <CodePane
            itemId={item.id}
            side="problem"
            code={item.problemCode}
            title={item.problemTitle}
            file={item.problemFile}
            annotations={item.annotations}
            lineMap={problemLineMap}
            quizMode={quizMode}
            activeAnnotation={activeAnnotation}
            spottedSet={spottedSet}
            onLineClick={handleLineClick}
          />

          {quizHint && (
            <CalloutBox type="warning" compact>
              <p className="text-xs leading-5">{quizHint}</p>
            </CalloutBox>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <CodePane
            itemId={item.id}
            side="problem"
            code={item.problemCode}
            title={item.problemTitle}
            file={item.problemFile}
            annotations={item.annotations}
            lineMap={problemLineMap}
            quizMode={quizMode}
            activeAnnotation={activeAnnotation}
            spottedSet={spottedSet}
            onLineClick={handleLineClick}
          />

          <CodePane
            itemId={item.id}
            side="refactored"
            code={item.refactoredCode}
            title={item.refactoredTitle}
            file={item.refactoredFile}
            annotations={item.annotations}
            lineMap={refactoredLineMap}
            quizMode={quizMode}
            activeAnnotation={activeAnnotation}
            spottedSet={spottedSet}
            onLineClick={handleLineClick}
          />
        </div>
      )}

      {!quizMode && item.howToImplement && item.howToImplement.length > 0 && (
        <ImplementationDrawer
          recipes={item.howToImplement}
          triggerLabel="Under the Hood & Production Edge Cases"
        />
      )}
    </div>
  );
});
