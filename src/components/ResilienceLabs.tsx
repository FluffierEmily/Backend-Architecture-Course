import { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, RefreshCw, ShieldAlert, Zap } from 'lucide-react';
import { CalloutBox } from './CalloutBox';
import { CourseText } from './CourseText';
import { D } from './diagramTokens';
import { DiagramFrame } from './SurfaceCard';

type BreakerState = 'closed' | 'open' | 'half-open';

const BREAKER_FAILURE_THRESHOLD = 3;

export function CircuitBreakerLab() {
  const [state, setState] = useState<BreakerState>('closed');
  const [consecutiveFailures, setConsecutiveFailures] = useState(0);
  const [lastEvent, setLastEvent] = useState(
    'Healthy. Calls reach the Recommendations Service in about 45ms.'
  );

  const handleHealthyCall = () => {
    if (state === 'open') {
      setLastEvent(
        'Breaker is OPEN. Returned the cached Trending fallback in 5ms without calling the failing service.'
      );
      return;
    }
    if (state === 'half-open') {
      setState('closed');
      setConsecutiveFailures(0);
      setLastEvent(
        'Probe succeeded. Breaker moved from HALF-OPEN to CLOSED, and full traffic resumed at about 45ms.'
      );
      return;
    }
    setConsecutiveFailures(0);
    setLastEvent('200 OK from Recommendations Service in 45ms. Failure counter reset to 0.');
  };

  const handleInjectFailure = () => {
    if (state === 'open') {
      setLastEvent(
        'Breaker is already OPEN. The caller received the cached fallback in 5ms instead of waiting 5,000ms.'
      );
      return;
    }
    if (state === 'half-open') {
      setState('open');
      setConsecutiveFailures(BREAKER_FAILURE_THRESHOLD);
      setLastEvent(
        'Probe failed. Breaker moved from HALF-OPEN back to OPEN so the failing dependency gets another cooldown window.'
      );
      return;
    }

    const nextFailures = consecutiveFailures + 1;
    setConsecutiveFailures(nextFailures);
    if (nextFailures >= BREAKER_FAILURE_THRESHOLD) {
      setState('open');
      setLastEvent(
        '3 consecutive timeouts hit. Breaker moved from CLOSED to OPEN, so new requests now return the cached fallback in 5ms.'
      );
    } else {
      setLastEvent(
        `Timeout #${nextFailures} of ${BREAKER_FAILURE_THRESHOLD} (500ms budget exhausted). ${
          BREAKER_FAILURE_THRESHOLD - nextFailures
        } more before tripping OPEN.`
      );
    }
  };

  const handleAdvanceCooldown = () => {
    if (state !== 'open') return;
    setState('half-open');
    setLastEvent(
      'Cooldown expired. Breaker moved from OPEN to HALF-OPEN. The next request acts as a single probe to test recovery.'
    );
  };

  const handleReset = () => {
    setState('closed');
    setConsecutiveFailures(0);
    setLastEvent('Reset to CLOSED. Calls reach the Recommendations Service in about 45ms.');
  };

  const stateBadge =
    state === 'closed'
      ? { label: 'CLOSED (Normal)', classes: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' }
      : state === 'open'
      ? { label: 'OPEN (Fail-Fast Fallback)', classes: 'bg-rose-500/20 text-rose-700 dark:text-rose-300' }
      : { label: 'HALF-OPEN (Probing)', classes: 'bg-amber-500/20 text-amber-700 dark:text-amber-300' };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Interactive Resilience Lab
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
            Circuit Breaker State Machine (Closed, Open, Half-Open)
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Inject failures to open the breaker, observe fast fallbacks, and advance the cooldown
            to test recovery.
          </p>
        </div>

        <span className={`rounded-sm px-2.5 py-1 text-xs font-bold ${stateBadge.classes}`}>
          {stateBadge.label}
        </span>
      </div>

      {/* Live State-Machine SVG Diagram */}
      <DiagramFrame>
          <svg
            viewBox="0 0 720 175"
            className="h-auto w-full min-w-[500px] md:min-w-0"
            role="img"
            aria-label="Live Circuit Breaker state machine diagram showing Closed, Open, and Half-Open transitions"
          >
          {/* Transition: CLOSED -> OPEN */}
          <path
            d="M 192 78 C 235 32, 265 32, 290 74"
            fill="none"
            stroke={state === 'open' ? D.rose.border : D.line}
            strokeWidth={state === 'open' ? 1.8 : 1.3}
            strokeDasharray="5 5"
            className={state === 'open' ? 'animate-flow-fast' : undefined}
          />
          <text x="242" y="34" textAnchor="middle" fontSize="9.5" fontWeight="600" fill={state === 'open' ? D.rose.text : D.muted}>
            3 failures →
          </text>

          {/* Transition: OPEN -> HALF-OPEN */}
          <path
            d="M 432 78 C 475 32, 505 32, 530 74"
            fill="none"
            stroke={state === 'half-open' ? D.amber.border : D.line}
            strokeWidth={state === 'half-open' ? 1.8 : 1.3}
            strokeDasharray="5 5"
            className={state === 'half-open' ? 'animate-flow' : undefined}
          />
          <text x="482" y="34" textAnchor="middle" fontSize="9.5" fontWeight="600" fill={state === 'half-open' ? D.amber.text : D.muted}>
            Cooldown expires →
          </text>

          {/* Transition: HALF-OPEN -> CLOSED (bottom arc) */}
          <path
            d="M 600 120 C 510 166, 210 166, 120 120"
            fill="none"
            stroke={state === 'closed' ? D.emerald.border : D.line}
            strokeWidth={state === 'closed' ? 1.7 : 1.2}
            strokeDasharray="5 5"
          />
          <text x="360" y="164" textAnchor="middle" fontSize="9.5" fontWeight="600" fill={D.emerald.text}>
            ← Probe succeeds (Resume traffic)
          </text>

          {/* Transition: HALF-OPEN -> OPEN (probe fails) */}
          <path
            d="M 530 112 C 500 132, 465 132, 432 112"
            fill="none"
            stroke={D.rose.border}
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <text x="482" y="138" textAnchor="middle" fontSize="9" fill={D.rose.text}>
            ← Probe fails
          </text>

          {/* Node 1: CLOSED */}
          <rect
            x="44"
            y="62"
            width="148"
            height="56"
            rx="6"
            fill={state === 'closed' ? D.emerald.bg : D.nodeBg}
            stroke={state === 'closed' ? D.emerald.border : D.nodeBorder}
            strokeWidth={state === 'closed' ? 1.8 : 1.1}
          />
          <text x="118" y="86" textAnchor="middle" fontSize="12" fontWeight="700" fill={D.text}>
            1. CLOSED
          </text>
          <text x="118" y="104" textAnchor="middle" fontSize="9.5" fill={state === 'closed' ? D.emerald.text : D.muted}>
            Normal (~45ms) · {consecutiveFailures}/{BREAKER_FAILURE_THRESHOLD} fails
          </text>

          {/* Node 2: OPEN */}
          <rect
            x="286"
            y="62"
            width="148"
            height="56"
            rx="6"
            fill={state === 'open' ? D.rose.bg : D.nodeBg}
            stroke={state === 'open' ? D.rose.border : D.nodeBorder}
            strokeWidth={state === 'open' ? 1.8 : 1.1}
          />
          <text x="360" y="86" textAnchor="middle" fontSize="12" fontWeight="700" fill={D.text}>
            2. OPEN
          </text>
          <text x="360" y="104" textAnchor="middle" fontSize="9.5" fill={state === 'open' ? D.rose.text : D.muted}>
            Fail-Fast Fallback (5ms)
          </text>

          {/* Node 3: HALF-OPEN */}
          <rect
            x="528"
            y="62"
            width="148"
            height="56"
            rx="6"
            fill={state === 'half-open' ? D.amber.bg : D.nodeBg}
            stroke={state === 'half-open' ? D.amber.border : D.nodeBorder}
            strokeWidth={state === 'half-open' ? 1.8 : 1.1}
          />
          <text x="602" y="86" textAnchor="middle" fontSize="12" fontWeight="700" fill={D.text}>
            3. HALF-OPEN
          </text>
          <text x="602" y="104" textAnchor="middle" fontSize="9.5" fill={state === 'half-open' ? D.amber.text : D.muted}>
            1 Probe Request
          </text>
        </svg>
      </DiagramFrame>

      {/* Controls */}
      <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
        <button
          type="button"
          onClick={handleInjectFailure}
          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-rose-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-rose-500 sm:py-2"
        >
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
          Inject Downstream Failure ({consecutiveFailures}/{BREAKER_FAILURE_THRESHOLD})
        </button>

        <button
          type="button"
          onClick={handleHealthyCall}
          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-500 sm:py-2"
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          Send Healthy Request
        </button>

        <button
          type="button"
          disabled={state !== 'open'}
          onClick={handleAdvanceCooldown}
          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-amber-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-40 sm:py-2"
        >
          <Zap className="h-3.5 w-3.5 shrink-0" />
          Fast-Forward 30s Cooldown
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center gap-1.5 rounded-md border border-stone-300 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-stone-100 sm:py-2 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <RefreshCw className="h-3.5 w-3.5 shrink-0" />
          Reset
        </button>
      </div>

      <CalloutBox type="neutral" title="Latest Request Log:" inlineTitle compact>
        {lastEvent}
      </CalloutBox>
    </div>
  );
}

export function AvailabilityAndOutboxLab() {
  const [hops, setHops] = useState(5);
  const [perServiceSlo, setPerServiceSlo] = useState<99.5 | 99.9 | 99.95>(99.9);
  const [crashInjected, setCrashInjected] = useState(false);

  const combinedRatio = Math.pow(perServiceSlo / 100, hops);
  const combinedPercent = (combinedRatio * 100).toFixed(2);
  const minutesPerMonth = 30 * 24 * 60;
  const downtimeMinutes = Math.round((1 - combinedRatio) * minutesPerMonth);
  const singleServiceDowntime = Math.round((1 - perServiceSlo / 100) * minutesPerMonth);

  return (
    <div className="space-y-6">
      {/* Part A: Compounding Availability Math */}
      <div className="space-y-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Availability Math Calculator
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
            Why Long Synchronous Microservice Chains Hurt Uptime
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Slide the number of synchronous downstream calls required to answer one request and see
            how reliability compounds downward.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <label htmlFor="sync-hops-slider" className="text-slate-700 dark:text-slate-200">
                  Synchronous Service Hops
                </label>
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-300">
                  {hops} {hops === 1 ? 'service' : 'services'}
                </span>
              </div>
              <input
                id="sync-hops-slider"
                type="range"
                min={1}
                max={10}
                value={hops}
                onChange={(e) => setHops(Number(e.target.value))}
                className="mt-2 w-full accent-indigo-600"
              />
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <CourseText text="Per-Service SLO" />
              </p>
              <div className="flex flex-wrap gap-2">
                {([99.5, 99.9, 99.95] as const).map((slo) => (
                  <button
                    key={slo}
                    type="button"
                    onClick={() => setPerServiceSlo(slo)}
                    className={`rounded-sm px-3 py-1.5 font-mono text-xs font-bold transition ${
                      perServiceSlo === slo
                        ? 'bg-indigo-600 text-white'
                        : 'bg-stone-200/70 text-slate-700 hover:bg-stone-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {slo}%
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between border-l-4 border-indigo-500 bg-indigo-500/[0.08] px-4 py-3.5 sm:px-5 sm:py-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Combined Endpoint Uptime
              </span>
              <span className="font-mono text-2xl font-extrabold text-indigo-700 dark:text-indigo-300">
                {combinedPercent}%
              </span>
            </div>
            <p className="mt-2 text-xs leading-6 text-slate-700 dark:text-slate-200">
              <strong>Formula:</strong>{' '}
              <code className="font-mono">
                ({perServiceSlo}%)^{hops}
              </code>{' '}
              equals about <strong>{downtimeMinutes} minutes per month</strong> of expected
              downtime, compared with <strong>{singleServiceDowntime} minutes per month</strong>{' '}
              for a single service or an async boundary.
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <Activity className="h-3.5 w-3.5 shrink-0" />
              Keep synchronous chains to 2 hops or fewer, and move side effects to queues or cached
              fallbacks.
            </p>
          </div>
        </div>
      </div>

      {/* Part B: Dual-Write vs. Outbox Crash Simulator */}
      <div className="border-t border-stone-200 pt-6 dark:border-slate-700/80">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Crash Consistency Lab
            </span>
            <h3 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
              Dual-Write Bug vs. Transactional Outbox
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setCrashInjected((prev) => !prev)}
            className={`w-full shrink-0 rounded-md px-4 py-2.5 text-xs font-bold text-white shadow-xs transition sm:w-auto sm:py-2 ${
              crashInjected
                ? 'bg-emerald-600 hover:bg-emerald-500'
                : 'bg-rose-600 hover:bg-rose-500'
            }`}
          >
            {crashInjected
              ? 'Reset Normal Execution'
              : 'Simulate Crash Right After DB Commit'}
          </button>
        </div>

        <DiagramFrame className="mt-4">
          <svg
            viewBox="0 0 720 155"
            className="h-auto w-full min-w-[500px] md:min-w-0"
            role="img"
            aria-label="Visual comparison of Dual-Write losing an event on crash versus Transactional Outbox preserving it atomically"
          >
            {/* Top: Dual-Write */}
            <text x="16" y="22" fontSize="10.5" fontWeight="700" fill={crashInjected ? D.rose.text : D.muted}>
              1. DUAL-WRITE (Two separate operations)
            </text>
            <rect x="16" y="32" width="118" height="36" rx="5" fill={D.nodeBg} stroke={D.indigo.border} strokeWidth="1.2" />
            <text x="75" y="54" textAnchor="middle" fontSize="11" fontWeight="700" fill={D.text}>Trip Service</text>

            <line x1="134" y1="50" x2="210" y2="50" stroke={D.emerald.border} strokeWidth="1.5" />
            <rect x="214" y="32" width="144" height="36" rx="5" fill={D.violet.bg} stroke={D.emerald.border} strokeWidth="1.2" />
            <text x="286" y="54" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={D.text}>DB Commit ✓</text>

            <line
              x1="358"
              y1="50"
              x2="490"
              y2="50"
              stroke={crashInjected ? D.rose.border : D.line}
              strokeWidth="1.5"
              strokeDasharray="5 5"
              className={crashInjected ? undefined : 'animate-flow'}
            />
            {crashInjected && (
              <g>
                <rect x="384" y="36" width="84" height="26" rx="4" fill={D.rose.bg} stroke={D.rose.border} strokeWidth="1.1" />
                <text x="426" y="53" textAnchor="middle" fontSize="10" fontWeight="700" fill={D.rose.text}>✕ CRASH</text>
              </g>
            )}

            <rect
              x="494"
              y="32"
              width="206"
              height="36"
              rx="5"
              fill={crashInjected ? D.rose.bg : D.emerald.bg}
              stroke={crashInjected ? D.rose.border : D.emerald.border}
              strokeWidth="1.2"
            />
            <text x="597" y="54" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={crashInjected ? D.rose.text : D.text}>
              {crashInjected ? 'Broker: Event Lost Forever' : 'Broker: TripCompleted'}
            </text>

            {/* Bottom: Transactional Outbox */}
            <text x="16" y="96" fontSize="10.5" fontWeight="700" fill={D.emerald.text}>
              2. TRANSACTIONAL OUTBOX (Atomic DB Write + Relay)
            </text>
            <rect x="16" y="106" width="118" height="36" rx="5" fill={D.nodeBg} stroke={D.indigo.border} strokeWidth="1.2" />
            <text x="75" y="128" textAnchor="middle" fontSize="11" fontWeight="700" fill={D.text}>Trip Service</text>

            <line x1="134" y1="124" x2="174" y2="124" stroke={D.emerald.border} strokeWidth="1.5" />

            <rect x="178" y="102" width="234" height="44" rx="5" fill={D.emerald.bg} stroke={D.emerald.border} strokeWidth="1.3" />
            <text x="295" y="120" textAnchor="middle" fontSize="10" fontWeight="700" fill={D.emerald.text}>
              1 Atomic SQL Transaction ✓
            </text>
            <text x="295" y="136" textAnchor="middle" fontSize="9.5" fill={D.text}>
              UPDATE trips + INSERT outbox_events
            </text>

            <line x1="412" y1="124" x2="490" y2="124" stroke={D.emerald.border} strokeWidth="1.5" strokeDasharray="5 5" className="animate-flow" />
            <text x="451" y="116" textAnchor="middle" fontSize="9" fontWeight="600" fill={D.emerald.text}>
              {crashInjected ? 'Relay recovers' : 'Relay / CDC'}
            </text>

            <rect x="494" y="106" width="206" height="36" rx="5" fill={D.emerald.bg} stroke={D.emerald.border} strokeWidth="1.2" />
            <text x="597" y="128" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={D.text}>
              Broker: Guaranteed Delivery ✓
            </text>
          </svg>
        </DiagramFrame>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div
            className={`border-l-4 px-4 py-3.5 transition ${
              crashInjected
                ? 'border-rose-500 bg-rose-500/[0.08]'
                : 'border-stone-300 bg-stone-200/35 dark:border-slate-700 dark:bg-slate-800/40'
            }`}
          >
            <p className="flex flex-wrap items-center justify-between gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
              <span>1. Naive Dual-Write (DB then Broker)</span>
              {crashInjected && (
                <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                  <AlertTriangle className="h-3.5 w-3.5" /> Event Lost!
                </span>
              )}
            </p>
            <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-300">
              <CourseText
                text={
                  crashInjected
                    ? 'Postgres committed `status = COMPLETED`, then the container crashed before `broker.publish()` ran. Payments never learns about the ride, causing silent revenue loss.'
                    : 'Works only when neither the process nor the broker fails between step 1 and step 2.'
                }
              />
            </p>
          </div>

          <div
            className={`border-l-4 px-4 py-3.5 transition ${
              crashInjected
                ? 'border-emerald-500 bg-emerald-500/[0.08]'
                : 'border-stone-300 bg-stone-200/35 dark:border-slate-700 dark:bg-slate-800/40'
            }`}
          >
            <p className="flex flex-wrap items-center justify-between gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
              <span>2. Transactional Outbox + Relay</span>
              {crashInjected && (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Zero Loss!
                </span>
              )}
            </p>
            <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-300">
              <CourseText
                text={
                  crashInjected
                    ? 'The trip update and the `outbox_events` row committed together in one SQL transaction. When the relay restarts using `SKIP LOCKED` or CDC, it publishes `TripCompleted`.'
                    : 'Both the state change and the outbound event commit in the same database transaction.'
                }
              />
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
