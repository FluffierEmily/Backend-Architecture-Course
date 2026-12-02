import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Activity, AlertOctagon, X } from 'lucide-react';
import type { ArchitectureDiagramData, DiagramNode } from '../types/course';
import { usePersistedState } from '../hooks/usePersistedState';
import { CalloutBox } from './CalloutBox';
import { CourseText } from './CourseText';
import { D } from './diagramTokens';
import { SegmentedControl } from './SegmentedControl';

interface ArchitectureDiagramProps {
  data: ArchitectureDiagramData;
  storageKey?: string;
}

interface PopoverCoords {
  left: number;
  width: number;
  caretLeft: number;
  placement: 'above' | 'below';
  top?: number;
  bottom?: number;
}

const POPOVER_WIDTH = 272;
const VIEWPORT_PADDING = 12;
const CARET_OFFSET = 10;
const CARET_INSET = 18;
const PLACEMENT_THRESHOLD = 140;

const NODE_COLORS: Record<DiagramNode['kind'], { fill: string; stroke: string; badge: string }> = {
  client: { fill: D.nodeBg, stroke: D.nodeBorder, badge: 'Client' },
  gateway: { fill: D.indigo.bg, stroke: D.indigo.border, badge: 'Gateway' },
  module: { fill: D.indigo.bg, stroke: D.indigo.border, badge: 'Module' },
  service: { fill: D.sky.bg, stroke: D.sky.border, badge: 'Service' },
  function: { fill: D.amber.bg, stroke: D.amber.border, badge: 'Function' },
  queue: { fill: D.emerald.bg, stroke: D.emerald.border, badge: 'Queue / Broker' },
  database: { fill: D.violet.bg, stroke: D.violet.border, badge: 'Database' },
};

const isBoolean = (v: unknown): v is boolean => typeof v === 'boolean';

function measurePopoverCoords(
  node: DiagramNode,
  el: SVGGElement | null,
  containerEl: HTMLDivElement | null
): PopoverCoords | null {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
  const width = Math.min(POPOVER_WIDTH, Math.max(200, vw - VIEWPORT_PADDING * 2));

  if (!el || typeof el.getBoundingClientRect !== 'function') {
    return {
      left: VIEWPORT_PADDING,
      width,
      caretLeft: width / 2,
      placement: 'below',
      top: VIEWPORT_PADDING,
    };
  }

  const rect = el.getBoundingClientRect();
  const hasLayout = rect.width > 0 || rect.height > 0;
  let visibleLeft = rect.left;
  let visibleRight = rect.right;
  if (hasLayout) {
    if (rect.bottom <= 0 || rect.top >= vh || rect.right <= 0 || rect.left >= vw) {
      return null;
    }
    const containerRect = containerEl?.getBoundingClientRect();
    if (containerRect && containerRect.width > 0) {
      if (rect.right <= containerRect.left || rect.left >= containerRect.right) {
        return null;
      }
      visibleLeft = Math.max(rect.left, containerRect.left);
      visibleRight = Math.min(rect.right, containerRect.right);
    }
  }

  const anchorX = (visibleLeft + visibleRight) / 2;
  const left = Math.max(
    VIEWPORT_PADDING,
    Math.min(anchorX - width / 2, vw - width - VIEWPORT_PADDING)
  );
  const caretLeft = Math.max(CARET_INSET, Math.min(anchorX - left, width - CARET_INSET));

  const spaceAbove = rect.top;
  const spaceBelow = vh - rect.bottom;
  const preferBelow = node.y > 210;

  let placement: 'above' | 'below';
  if (preferBelow) {
    placement =
      spaceBelow >= PLACEMENT_THRESHOLD || spaceBelow >= spaceAbove ? 'below' : 'above';
  } else {
    placement =
      spaceAbove >= PLACEMENT_THRESHOLD || spaceAbove >= spaceBelow ? 'above' : 'below';
  }

  if (placement === 'below') {
    return { left, width, caretLeft, placement, top: rect.bottom + CARET_OFFSET };
  }
  return { left, width, caretLeft, placement, bottom: vh - rect.top + CARET_OFFSET };
}

export function ArchitectureDiagram({
  data,
  storageKey = 'default',
}: ArchitectureDiagramProps) {
  const [failureMode, setFailureMode] = usePersistedState<boolean>(
    `diagram.${storageKey}.failureMode`,
    false,
    isBoolean
  );
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [coords, setCoords] = useState<PopoverCoords | null>(null);

  const popoverId = useId();
  const nodeRefs = useRef<Record<string, SVGGElement | null>>({});
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const nodeMap = new Map(data.nodes.map((n) => [n.id, n]));
  const activeNode = activeNodeId ? nodeMap.get(activeNodeId) ?? null : null;

  const closePopover = useCallback(() => {
    setActiveNodeId(null);
    setCoords(null);
  }, []);

  const toggleNode = useCallback(
    (node: DiagramNode) => {
      if (activeNodeId === node.id) {
        closePopover();
        return;
      }
      const nextCoords = measurePopoverCoords(
        node,
        nodeRefs.current[node.id] ?? null,
        scrollContainerRef.current
      );
      if (!nextCoords) {
        closePopover();
        return;
      }
      setActiveNodeId(node.id);
      setCoords(nextCoords);
    },
    [activeNodeId, closePopover]
  );

  useEffect(() => {
    if (!activeNode) return;

    const updatePosition = () => {
      const next = measurePopoverCoords(
        activeNode,
        nodeRefs.current[activeNode.id] ?? null,
        scrollContainerRef.current
      );
      if (!next) {
        closePopover();
      } else {
        setCoords(next);
      }
    };

    updatePosition();

    const handleOutsidePointer = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target)) return;
      if (controlsRef.current?.contains(target)) return;
      for (const el of Object.values(nodeRefs.current)) {
        if (el?.contains(target)) return;
      }
      closePopover();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const triggerEl = nodeRefs.current[activeNode.id];
        closePopover();
        triggerEl?.focus();
      }
    };

    window.addEventListener('scroll', updatePosition, { capture: true, passive: true });
    window.addEventListener('resize', updatePosition, { passive: true });
    window.addEventListener('pointerdown', handleOutsidePointer, true);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('pointerdown', handleOutsidePointer, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeNode, failureMode, closePopover]);

  const popoverNode =
    activeNode && coords && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={popoverRef}
            id={popoverId}
            role="dialog"
            aria-label={`${activeNode.label} details`}
            style={{
              position: 'fixed',
              left: `${coords.left}px`,
              top: coords.top !== undefined ? `${coords.top}px` : undefined,
              bottom: coords.bottom !== undefined ? `${coords.bottom}px` : undefined,
              width: `${coords.width}px`,
            }}
            className={`z-30 rounded-md border px-3 py-2.5 text-left shadow-lg ${
              failureMode
                ? 'border-rose-300 bg-rose-50 text-rose-950 shadow-rose-950/10 dark:border-rose-500/45 dark:bg-[#1f1320] dark:text-rose-100 dark:shadow-black/45'
                : 'border-stone-200 bg-white text-slate-800 shadow-slate-900/10 dark:border-slate-700 dark:bg-[#0f172a] dark:text-slate-100 dark:shadow-black/45'
            }`}
          >
            <span
              aria-hidden="true"
              style={{ left: `${coords.caretLeft - 5}px` }}
              className={`pointer-events-none absolute h-2.5 w-2.5 rotate-45 ${
                coords.placement === 'below'
                  ? '-top-[6px] border-l border-t'
                  : '-bottom-[6px] border-r border-b'
              } ${
                failureMode
                  ? 'border-rose-300 bg-rose-50 dark:border-rose-500/45 dark:bg-[#1f1320]'
                  : 'border-stone-200 bg-white dark:border-slate-700 dark:bg-[#0f172a]'
              }`}
            />

            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-[10px] font-bold uppercase tracking-wider ${
                  failureMode
                    ? 'text-rose-700 dark:text-rose-300'
                    : 'text-indigo-600 dark:text-indigo-300'
                }`}
              >
                {failureMode ? 'Failure / Spike' : NODE_COLORS[activeNode.kind].badge}
              </span>
              <button
                type="button"
                onClick={closePopover}
                aria-label={`Close ${activeNode.label} details`}
                className={`-mr-1 -mt-0.5 rounded-xs p-0.5 transition ${
                  failureMode
                    ? 'text-rose-500 hover:bg-rose-200/60 hover:text-rose-800 dark:text-rose-300/80 dark:hover:bg-rose-500/20 dark:hover:text-rose-100'
                    : 'text-slate-400 hover:bg-stone-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p
              className={`mt-1 text-xs leading-5 ${
                failureMode
                  ? 'text-rose-950 dark:text-rose-100'
                  : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              <CourseText
                text={failureMode ? activeNode.failureNote : activeNode.beginnerSummary}
              />
            </p>
          </div>,
          document.body
        )
      : null;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Top Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Tap any box to inspect its role, or simulate a failure / traffic spike.
        </p>

        <div ref={controlsRef}>
          <SegmentedControl
            value={failureMode ? 'failure' : 'normal'}
            onChange={(mode) => setFailureMode(mode === 'failure')}
            className="grid grid-cols-2 sm:inline-flex"
            buttonClassName="px-2.5 sm:px-3"
            options={[
              {
                value: 'normal',
                label: 'Normal Flow',
                icon: <Activity className="h-3.5 w-3.5 shrink-0" />,
                activeClassName: 'bg-emerald-600 text-white shadow-xs',
              },
              {
                value: 'failure',
                label: 'Simulate Failure / Spike',
                icon: <AlertOctagon className="h-3.5 w-3.5 shrink-0" />,
                activeClassName: 'bg-rose-600 text-white shadow-xs',
              },
            ]}
          />
        </div>
      </div>

      {/* Mode Summary */}
      <CalloutBox
        type={failureMode ? 'danger' : 'neutral'}
        title={failureMode ? <CourseText text={data.failureTitle} /> : undefined}
        className="text-sm leading-6"
      >
        {failureMode ? (
          <p className="text-sm text-rose-900 dark:text-rose-100">
            <CourseText text={data.failureSummary} />
          </p>
        ) : (
          <p>
            <CourseText text={data.normalSummary} />
          </p>
        )}
      </CalloutBox>

      {/* Full-Width Interactive Diagram */}
      <div className="space-y-2">
        <p className="px-0.5 text-[11px] font-medium text-slate-500 sm:hidden dark:text-slate-400">
          Swipe diagram and tap any box to inspect it.
        </p>
        <div
          ref={scrollContainerRef}
          className="overflow-x-auto rounded-md border border-stone-200/90 bg-[var(--diag-canvas)] p-2.5 sm:p-4 md:overflow-x-visible dark:border-slate-800"
        >
          <svg
            viewBox="0 0 800 340"
            className="h-auto w-full min-w-[540px] md:min-w-0"
            role="group"
            aria-label="Interactive architecture diagram"
          >
            <defs>
              <marker
                id="arrow-normal"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill={D.line} />
              </marker>
              <marker
                id="arrow-async"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill={D.sky.border} />
              </marker>
              <marker
                id="arrow-fail"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill={D.rose.border} />
              </marker>
              <marker
                id="arrow-buffer"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill={D.emerald.border} />
              </marker>
            </defs>

            {/* Subtle grid dots */}
            <pattern id="dot-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill={D.grid} />
            </pattern>
            <rect width="800" height="340" fill="url(#dot-grid)" rx="4" />

            {/* Edges */}
            {data.edges.map((edge, idx) => {
              const from = nodeMap.get(edge.from);
              const to = nodeMap.get(edge.to);
              if (!from || !to) return null;

              const dx = to.x - from.x;
              const dy = to.y - from.y;
              const dist = Math.hypot(dx, dy) || 1;
              const padStart = 58;
              const padEnd = 62;
              const x1 = from.x + (dx / dist) * padStart;
              const y1 = from.y + (dy / dist) * (Math.abs(dy) > 40 ? 28 : 16);
              const x2 = to.x - (dx / dist) * padEnd;
              const y2 = to.y - (dy / dist) * (Math.abs(dy) > 40 ? 28 : 16);
              const mx = (x1 + x2) / 2;
              const my = (y1 + y2) / 2 - 8;

              const isFailing = failureMode && edge.failsInFailureMode;
              const isBuffering = failureMode && edge.buffersInFailureMode;

              const stroke = isFailing
                ? D.rose.border
                : isBuffering
                ? D.emerald.border
                : edge.async
                ? D.sky.border
                : D.line;
              const markerEnd = isFailing
                ? 'url(#arrow-fail)'
                : isBuffering
                ? 'url(#arrow-buffer)'
                : edge.async
                ? 'url(#arrow-async)'
                : 'url(#arrow-normal)';

              const labelWidth = Math.max(46, Math.round(edge.label.length * 5.8 + 14));

              return (
                <g key={`${edge.from}-${edge.to}-${idx}`}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={stroke}
                    strokeWidth={isFailing || isBuffering ? 2 : 1.5}
                    strokeDasharray={edge.async || isFailing || isBuffering ? '6 6' : undefined}
                    className={
                      isFailing
                        ? 'animate-flow-fast'
                        : edge.async || isBuffering
                        ? 'animate-flow'
                        : undefined
                    }
                    markerEnd={markerEnd}
                  />
                  <rect
                    x={mx - labelWidth / 2}
                    y={my - 10}
                    width={labelWidth}
                    height="17"
                    rx="4"
                    fill={D.canvas}
                    stroke={isFailing ? D.rose.border : isBuffering ? D.emerald.border : D.nodeBorder}
                    strokeWidth="0.8"
                  />
                  <text
                    x={mx}
                    y={my + 2}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="600"
                    fill={isFailing ? D.rose.text : isBuffering ? D.emerald.text : D.muted}
                  >
                    {edge.label}
                  </text>
                </g>
              );
            })}

            {/* Nodes */}
            {data.nodes.map((node) => {
              const palette = NODE_COLORS[node.kind];
              const isSelected = node.id === activeNode?.id;
              const hasFailureEdge =
                failureMode &&
                data.edges.some(
                  (e) => (e.to === node.id || e.from === node.id) && e.failsInFailureMode
                );

              return (
                <g
                  key={node.id}
                  ref={(el) => {
                    nodeRefs.current[node.id] = el;
                  }}
                  onClick={() => toggleNode(node)}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isSelected}
                  aria-controls={isSelected ? popoverId : undefined}
                  aria-label={node.sublabel ? `${node.label}, ${node.sublabel}` : node.label}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleNode(node);
                    }
                  }}
                  className="cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                >
                  <rect
                    x={node.x - 58}
                    y={node.y - 28}
                    width="116"
                    height="56"
                    rx="6"
                    fill={palette.fill}
                    stroke={
                      isSelected
                        ? D.text
                        : hasFailureEdge
                        ? D.rose.border
                        : palette.stroke
                    }
                    strokeWidth={isSelected ? 2 : 1.2}
                  />
                  <text
                    x={node.x}
                    y={node.y - 4}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill={D.text}
                  >
                    {node.label}
                  </text>
                  {node.sublabel && (
                    <text
                      x={node.x}
                      y={node.y + 13}
                      textAnchor="middle"
                      fontSize="9.5"
                      fill={D.muted}
                    >
                      {node.sublabel}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Legend */}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 px-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-5 bg-[var(--diag-line)]" /> Sync call
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-5 border-t-2 border-dashed border-[var(--diag-sky-border)]" />{' '}
              Async / Event
            </span>
            {failureMode && (
              <>
                <span className="inline-flex items-center gap-1.5 text-[var(--diag-rose-text)]">
                  <span className="inline-block h-0.5 w-5 border-t-2 border-dashed border-[var(--diag-rose-border)]" />{' '}
                  Impacted / Bottleneck
                </span>
                <span className="inline-flex items-center gap-1.5 text-[var(--diag-emerald-text)]">
                  <span className="inline-block h-0.5 w-5 border-t-2 border-dashed border-[var(--diag-emerald-border)]" />{' '}
                  Buffered
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {popoverNode}
    </div>
  );
}
