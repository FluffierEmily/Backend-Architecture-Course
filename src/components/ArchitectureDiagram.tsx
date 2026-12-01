import { Activity, AlertOctagon } from 'lucide-react';
import type { ArchitectureDiagramData, DiagramNode } from '../types/course';
import { usePersistedState } from '../hooks/usePersistedState';
import { CalloutBox } from './CalloutBox';
import { CourseText } from './CourseText';
import { D } from './diagramTokens';
import { SegmentedControl } from './SegmentedControl';

interface ArchitectureDiagramProps {
  data: ArchitectureDiagramData;
  storageKey?: string;
  hideHeading?: boolean;
}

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

export function ArchitectureDiagram({
  data,
  storageKey = 'default',
  hideHeading = false,
}: ArchitectureDiagramProps) {
  const [failureMode, setFailureMode] = usePersistedState<boolean>(
    `diagram.${storageKey}.failureMode`,
    false,
    isBoolean
  );
  const [selectedNodeId, setSelectedNodeId] = usePersistedState<string>(
    `diagram.${storageKey}.selectedNodeId`,
    data.nodes[0]?.id ?? '',
    (v): v is string => typeof v === 'string' && data.nodes.some((n) => n.id === v)
  );

  const nodeMap = new Map(data.nodes.map((n) => [n.id, n]));
  const selectedNode = nodeMap.get(selectedNodeId) ?? data.nodes[0];

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Top Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {hideHeading ? (
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Tap any box to inspect its role, or simulate a failure / traffic spike.
          </p>
        ) : (
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Interactive Architecture Flow
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Tap any box to inspect its role, or toggle a failure / traffic spike.
            </p>
          </div>
        )}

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

      {/* Diagram + Inspector Grid */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-2 lg:col-span-2">
          <p className="px-0.5 text-[11px] font-medium text-slate-500 sm:hidden dark:text-slate-400">
            Swipe diagram or pick a component below.
          </p>
          <div className="overflow-x-auto rounded-md border border-stone-200/90 bg-[var(--diag-canvas)] p-2.5 sm:p-3 dark:border-slate-800">
          <svg
            viewBox="0 0 800 340"
            className="h-auto w-full min-w-[540px]"
            role="img"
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
                    x={mx - 36}
                    y={my - 10}
                    width="72"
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
              const isSelected = node.id === selectedNode?.id;
              const hasFailureEdge =
                failureMode &&
                data.edges.some(
                  (e) => (e.to === node.id || e.from === node.id) && e.failsInFailureMode
                );

              return (
                <g
                  key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedNodeId(node.id);
                    }
                  }}
                  className="cursor-pointer"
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

          {/* Mobile & Tablet Quick Component Picker */}
          <div
            className="no-scrollbar flex gap-2 overflow-x-auto pt-1 lg:hidden"
            aria-label="Inspect architecture component"
          >
            {data.nodes.map((node) => {
              const isSelected = node.id === selectedNode?.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                    className={`shrink-0 whitespace-nowrap rounded-sm border px-3 py-1.5 text-xs font-semibold transition ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-600 text-white shadow-xs'
                        : 'border-stone-200 bg-white text-slate-700 hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {node.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Calm Component Inspector */}
          {selectedNode && (
            <div className="flex flex-col justify-between border-t border-stone-200 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5 dark:border-slate-800">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                    Selected Component
                  </span>
                  <span className="font-medium text-slate-500 dark:text-slate-400">
                    {NODE_COLORS[selectedNode.kind].badge}
                  </span>
                </div>

                <h3 className="mt-1.5 text-lg font-extrabold text-slate-900 dark:text-white">
                  {selectedNode.label}
                </h3>
                {selectedNode.sublabel && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedNode.sublabel}
                  </p>
                )}

                <div className="mt-4 space-y-4 text-sm">
                  <div className={failureMode ? 'opacity-65' : ''}>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Normal Operation
                    </p>
                    <p className="mt-1 leading-6 text-slate-700 dark:text-slate-200">
                      <CourseText text={selectedNode.beginnerSummary} />
                    </p>
                  </div>

                  <CalloutBox
                    type={failureMode ? 'danger' : 'neutral'}
                    title="Under Failure / Spike"
                    compact
                  >
                    <p className="text-sm leading-6 text-slate-700 dark:text-slate-200">
                      <CourseText text={selectedNode.failureNote} />
                    </p>
                  </CalloutBox>
                </div>
              </div>

              <p className="mt-4 text-[11px] text-slate-500 dark:text-slate-400">
                Tap any other box on the diagram to inspect it.
              </p>
            </div>
          )}
        </div>
      </div>
    );
}
