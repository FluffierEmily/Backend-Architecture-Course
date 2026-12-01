import { memo, startTransition, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Compass, Copy } from 'lucide-react';
import { ARCHITECTURE_MODULES } from '../data/architectures';
import { COURSE_COUNTS } from '../data/courseMeta';
import type { ArchitectureId } from '../types/course';
import { usePersistedState } from '../hooks/usePersistedState';
import { useSwipeNavigation } from '../hooks/useSwipeNavigation';
import { ArchitectureDecisionFlowchart, StranglerFigDiagram } from '../components/CompareVisuals';
import { ArchitectureIconBadge } from '../components/ArchitectureIcon';
import { CalloutBox } from '../components/CalloutBox';
import { CourseText } from '../components/CourseText';
import { SegmentedControl } from '../components/SegmentedControl';
import { SubPanel, SurfaceCard } from '../components/SurfaceCard';

interface PriorityFilter {
  id: string;
  label: string;
  recommended: ArchitectureId[];
  tip: string;
}

const PRIORITY_FILTERS: PriorityFilter[] = [
  {
    id: 'all',
    label: 'Show All Equally',
    recommended: [],
    tip: 'Compare each trade-off side by side. No single architecture fits every team, so choose based on your constraints.',
  },
  {
    id: 'small-team',
    label: 'Small Team & Fast MVP',
    recommended: ['modular-monolith', 'serverless'],
    tip: 'Start with a Modular Monolith for cohesive CRUD and SaaS apps, or Serverless for small event and webhook handlers.',
  },
  {
    id: 'spiky',
    label: 'Spiky Traffic / Zero Idle Cost',
    recommended: ['serverless', 'event-driven'],
    tip: 'Serverless fits traffic that stays idle most of the time and spikes suddenly. Queues and EDA buffer downstream bottlenecks.',
  },
  {
    id: 'multi-team',
    label: 'Large Multi-Team Autonomy',
    recommended: ['microservices', 'event-driven'],
    tip: 'Once more than 30 engineers block each other on deploys or need different languages and hardware, Microservices paired with EDA let teams ship independently.',
  },
  {
    id: 'fan-out',
    label: 'Real-Time Multi-Consumer Fan-Out',
    recommended: ['event-driven'],
    tip: 'When one event triggers 4 or more independent downstream actions, Event-Driven Architecture decouples the producer from those consumers.',
  },
];

const COMPARE_STEPS = [
  { id: 'matrix', label: '1. Side-by-Side Matrix' },
  { id: 'hybrids', label: '2. Hybrids & Strangler Fig' },
  { id: 'cost', label: '3. Cost Intuition' },
  { id: 'sizing-adr', label: '4. Sizing & ADR Kit' },
] as const;

const COMPARISON_ROWS: {
  label: string;
  render: (mod: (typeof ARCHITECTURE_MODULES)[number]) => string;
}[] = [
    {
      label: 'Real-World Example',
      render: (m) => `${m.scenario.company} (${m.scenario.domain})`,
    },
    { label: 'Ideal Team Size', render: (m) => m.comparisonProfile.idealTeamSize },
    { label: 'Deployment Unit', render: (m) => m.comparisonProfile.deploymentUnit },
    { label: 'Scaling Style', render: (m) => m.comparisonProfile.scalingStyle },
    { label: 'Ops Complexity', render: (m) => m.comparisonProfile.opsComplexity },
    { label: 'Early Dev Velocity', render: (m) => m.comparisonProfile.devVelocityEarly },
    { label: 'Fault Isolation', render: (m) => m.comparisonProfile.faultIsolation },
    { label: 'Cost While Idle', render: (m) => m.comparisonProfile.costAtIdle },
    { label: 'Data Consistency', render: (m) => m.comparisonProfile.dataConsistency },
    { label: 'Typical Datastore', render: (m) => m.comparisonProfile.typicalDatastore },
    { label: 'Best Used For', render: (m) => m.comparisonProfile.bestFor },
  ];

const HYBRID_COMBOS = [
  {
    architectures: ['modular-monolith', 'serverless'] as const,
    title: 'Modular Monolith + Serverless Workers',
    pattern: 'Startup Default',
    detail:
      'Keep auth, users, and billing in one Modular Monolith, and move spiky PDF exports, image thumbnails, and webhook handlers to Serverless functions.',
  },
  {
    architectures: ['modular-monolith', 'event-driven'] as const,
    title: 'Modular Monolith + Persistent Job Queue',
    pattern: 'Durable Async Without Microservices',
    detail:
      'Add Redis with BullMQ or Postgres with pg-boss so one codebase runs fast HTTP handlers alongside crash-safe background email and report workers.',
  },
  {
    architectures: ['microservices', 'event-driven'] as const,
    title: 'Microservices + Event-Driven Backbone',
    pattern: 'Large-Scale Standard',
    detail:
      'Use synchronous HTTP or gRPC for user-facing requests such as Search and Checkout, and publish domain events to Kafka or RabbitMQ so Billing, Analytics, and Notifications react asynchronously.',
  },
] as const;

const STRANGLER_STEPS = [
  {
    step: 'Step 1 · Place a Routing Layer in Front',
    desc: 'Route all traffic through an API Gateway or reverse proxy in front of your existing monolith so clients stay insulated from backend moves.',
  },
  {
    step: 'Step 2 · Extract One High-Pain Slice',
    desc: 'Pick one bottleneck module, such as Video Encoding or PDF Billing. Build it as an isolated service or function with its own DB, and route `/api/reports/*` to it.',
  },
  {
    step: 'Step 3 · Verify, Observe & Repeat Only If Needed',
    desc: 'Compare latency and error rates in production before deleting the old code path. Extracting 1 or 2 hot modules often removes most scaling bottlenecks without splitting the whole app.',
  },
] as const;

const DB_SPLIT_STEPS = [
  {
    step: '1. Break SQL JOINs & FKs',
    detail:
      'Replace cross-module foreign keys and JOINs with module API calls so each table group is independent.',
  },
  {
    step: '2. Outbox / CDC Sync',
    detail:
      'Stream writes from old tables into the new DB with an Outbox or Debezium CDC. Avoid raw dual-writes, which drift when one write fails.',
  },
  {
    step: '3. Backfill & Shadow Reads',
    detail:
      'Copy historical rows, then run shadow reads that query both DBs, log differences, and still return the old DB\'s answer until results match 100%.',
  },
  {
    step: '4. Cut Over & Retire',
    detail:
      'Switch live reads and writes to the new service DB, wait through a rollback window, and then drop the old tables.',
  },
] as const;

const ADR_TEMPLATE_MD = `# ADR-001: Choose Initial Backend Architecture

- **Date:** YYYY-MM-DD
- **Status:** Proposed | Accepted | Superseded
- **Owners:** Backend / Product Engineering

## 1. Context & Non-Functional Requirements (NFRs)
- **Team size & skills:** 5 TypeScript engineers, no dedicated SRE
- **Traffic profile:** 25 average QPS, 150 peak QPS, about 65M requests per month
- **Consistency & latency:** Strong ACID for billing; p95 under 250ms
- **Compliance / isolation:** B2B multi-tenant with Postgres RLS

## 2. Options Considered
1. **Modular Monolith.** Fast MVP delivery, ACID transactions, lowest ops overhead.
2. **Microservices.** High ops cost for 5 engineers without squad bottlenecks.
3. **Serverless.** Good fit for spiky PDF and webhook workers, heavier for relational CRUD.
4. **Event-Driven.** Unneeded broker overhead for core synchronous flows.

## 3. Decision
Adopt a Modular Monolith using Postgres with per-module schemas and ESLint boundaries, paired with a persistent job queue or Serverless worker for bursty async PDF exports.

## 4. Consequences & Revisit Triggers
- **Positive:** Single deploy pipeline, fast in-process integration tests, predictable cost.
- **Trade-offs:** All modules share one process, so run CPU-heavy tasks in a separate worker process.
- **Revisit triggers for Strangler Fig extraction:**
  - Engineering org grows past 30 developers blocking each other on deploys, OR
  - One module requires specialized GPU or ML hardware or 10x independent scaling.`;

type CompareStepId = (typeof COMPARE_STEPS)[number]['id'];

type TrafficTier = '10k' | '10m';

interface CostEstimateItem {
  id: ArchitectureId;
  name: string;
  monthlyRange: string;
  opsDriver: string;
  note: string;
  verdict: 'cheapest' | 'balanced' | 'pricey';
}

const COST_TIERS: Record<
  TrafficTier,
  { label: string; summary: string; takeaway: string; items: CostEstimateItem[] }
> = {
  '10k': {
    label: '10k requests per month (Side Project / Early MVP)',
    summary:
      'Order-of-magnitude monthly cloud bill for compute and core infrastructure, excluding engineering salaries, on a low-traffic or bursty early app.',
    takeaway:
      'At early scale, Serverless at $0 to $10 per month and a single Modular Monolith container at $15 to $40 per month cost the least. Running Kubernetes or managed Kafka clusters for 10k requests spends hundreds of dollars on idle baseline overhead.',
    items: [
      {
        id: 'serverless',
        name: 'Serverless Functions',
        monthlyRange: '$0 – $10 / mo',
        opsDriver: 'Pay-per-request, mostly inside the free tier',
        note: 'Scales to zero overnight, which fits prototypes, webhooks, and sporadic batch tasks.',
        verdict: 'cheapest',
      },
      {
        id: 'modular-monolith',
        name: 'Modular Monolith',
        monthlyRange: '$15 – $40 / mo',
        opsDriver: '1 small app container and 1 managed Postgres instance',
        note: 'Predictable flat bill with no surprise spike invoices and minimal setup.',
        verdict: 'cheapest',
      },
      {
        id: 'event-driven',
        name: 'Event-Driven (Managed Broker + Workers)',
        monthlyRange: '$80 – $350 / mo',
        opsDriver: 'Always-on broker, consumer containers, and DB',
        note: 'A small Redis or SQS queue inside a monolith is cheap, while a dedicated managed Kafka cluster carries high idle cost.',
        verdict: 'balanced',
      },
      {
        id: 'microservices',
        name: 'Microservices Cluster',
        monthlyRange: '$250 – $900+ / mo',
        opsDriver: 'Multiple containers, load balancers, NAT gateways, separate DBs, and observability',
        note: 'Fixed baseline infrastructure and platform engineering time outweigh any compute savings at low traffic.',
        verdict: 'pricey',
      },
    ],
  },
  '10m': {
    label: '10M requests per month (Growing Production)',
    summary:
      'Order-of-magnitude monthly cloud bill at 4 to 10 steady requests per second, or spiky bursts totaling 10M requests per month.',
    takeaway:
      'At steady high volume, always-on containers in a Modular Monolith or right-sized Microservices lower per-request cost. Serverless bills depend on execution duration and whether load is bursty or steady 24/7.',
    items: [
      {
        id: 'modular-monolith',
        name: 'Modular Monolith',
        monthlyRange: '$120 – $350 / mo',
        opsDriver: '2 to 4 stateless replicas, pooled Postgres, and Redis cache',
        note: 'A few indexed Node.js and Postgres nodes handle more than 10M requests per month.',
        verdict: 'cheapest',
      },
      {
        id: 'serverless',
        name: 'Serverless Functions',
        monthlyRange: '$80 – $450 / mo',
        opsDriver: 'Invocations, GB-seconds, and API Gateway fees',
        note: 'Stays affordable for fast functions under 150ms with bursty traffic. Slow 2-second functions or unthrottled bots raise bills fast.',
        verdict: 'balanced',
      },
      {
        id: 'event-driven',
        name: 'Event-Driven (Broker + Workers)',
        monthlyRange: '$300 – $1,200 / mo',
        opsDriver: 'Managed Kafka or RabbitMQ, auto-scaled consumer groups, and storage',
        note: 'Justifies its cost when buffering heavy fan-out spikes prevents scaling downstream databases up 5x.',
        verdict: 'balanced',
      },
      {
        id: 'microservices',
        name: 'Microservices Cluster',
        monthlyRange: '$800 – $3,000+ / mo',
        opsDriver: 'Per-service DBs, cross-AZ network transfer, tracing and log ingestion, and SRE tooling',
        note: 'Cross-service network traffic, separate databases, and observability logs drive the bill more than CPU does.',
        verdict: 'pricey',
      },
    ],
  },
};

const isCompareViewMode = (v: unknown): v is 'guided' | 'all' => v === 'guided' || v === 'all';
const isCompareStepIdx = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < COMPARE_STEPS.length;
const isPriorityId = (v: unknown): v is string =>
  typeof v === 'string' && PRIORITY_FILTERS.some((p) => p.id === v);
const isTrafficTier = (v: unknown): v is TrafficTier => v === '10k' || v === '10m';

const SizingEstimator = memo(function SizingEstimator() {
  const [dau, setDau] = useState(25000);
  const [reqPerUser, setReqPerUser] = useState(40);
  const [peakMultiplier, setPeakMultiplier] = useState(5);
  const [payloadKb, setPayloadKb] = useState(12);

  const dailyRequests = dau * reqPerUser;
  const avgQps = dailyRequests / 86400;
  const peakQps = avgQps * peakMultiplier;
  const monthlyRequests = dailyRequests * 30;
  const dailyBandwidthGb = (dailyRequests * payloadKb) / (1024 * 1024);

  const sizingVerdict =
    peakQps < 200
      ? 'A single indexed Modular Monolith with 1 or 2 replicas and Postgres, or Serverless, handles this workload. Prioritize team delivery speed over distributed complexity.'
      : peakQps < 2000
        ? 'A horizontally scaled Modular Monolith with Redis caching, read replicas, and async queues handles this workload. Extract only hot or spiky slices.'
        : 'Sustained high throughput calls for CDN and cache layers, read replicas or specialized stores, event-driven buffering for bursts, and independent scaling of hot services.';

  return (
    <SurfaceCard>
      <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
        Quantify Before You Architect
      </p>
      <h2 className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl dark:text-white">
        5-Minute Back-of-the-Envelope Sizing Estimator
      </h2>
      <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-300">
        <CourseText text="Before choosing distributed infrastructure, estimate your actual QPS, burstiness, and daily egress. Most teams overestimate traffic by 10x." />
      </p>

      <div className="mt-5 grid gap-4 sm:mt-6 sm:gap-5 lg:grid-cols-2">
        <SubPanel className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-semibold">
              <label htmlFor="dau-slider" className="text-slate-700 dark:text-slate-200">
                <CourseText text="Daily Active Users (DAU)" />
              </label>
              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-300">
                {dau.toLocaleString()}
              </span>
            </div>
            <input
              id="dau-slider"
              type="range"
              min={1000}
              max={500000}
              step={1000}
              value={dau}
              onChange={(e) => setDau(Number(e.target.value))}
              className="mt-1.5 w-full accent-indigo-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold">
              <label htmlFor="rpu-slider" className="text-slate-700 dark:text-slate-200">
                API Requests / User / Day
              </label>
              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-300">
                {reqPerUser}
              </span>
            </div>
            <input
              id="rpu-slider"
              type="range"
              min={5}
              max={200}
              step={5}
              value={reqPerUser}
              onChange={(e) => setReqPerUser(Number(e.target.value))}
              className="mt-1.5 w-full accent-indigo-600"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="flex justify-between text-xs font-semibold">
                <label htmlFor="peak-slider" className="text-slate-700 dark:text-slate-200">
                  Peak Burst Multiplier
                </label>
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-300">
                  {peakMultiplier}x
                </span>
              </div>
              <input
                id="peak-slider"
                type="range"
                min={2}
                max={20}
                value={peakMultiplier}
                onChange={(e) => setPeakMultiplier(Number(e.target.value))}
                className="mt-1.5 w-full accent-indigo-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold">
                <label htmlFor="payload-slider" className="text-slate-700 dark:text-slate-200">
                  Avg Payload Size
                </label>
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-300">
                  {payloadKb} KB
                </span>
              </div>
              <input
                id="payload-slider"
                type="range"
                min={2}
                max={100}
                step={2}
                value={payloadKb}
                onChange={(e) => setPayloadKb(Number(e.target.value))}
                className="mt-1.5 w-full accent-indigo-600"
              />
            </div>
          </div>
        </SubPanel>

        <SubPanel className="flex flex-col justify-between">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-sm border border-stone-200 bg-white p-3 dark:border-slate-700 dark:bg-[#162033]">
              <p className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Average QPS
              </p>
              <p className="mt-1 font-mono text-lg font-extrabold text-slate-900 dark:text-white">
                {avgQps < 10 ? avgQps.toFixed(1) : Math.round(avgQps).toLocaleString()} req/s
              </p>
            </div>
            <div className="rounded-sm border border-stone-200 bg-white p-3 dark:border-slate-700 dark:bg-[#162033]">
              <p className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Peak QPS
              </p>
              <p className="mt-1 font-mono text-lg font-extrabold text-indigo-600 dark:text-indigo-300">
                {peakQps < 10 ? peakQps.toFixed(1) : Math.round(peakQps).toLocaleString()}{' '}
                req/s
              </p>
            </div>
            <div className="rounded-sm border border-stone-200 bg-white p-3 dark:border-slate-700 dark:bg-[#162033]">
              <p className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Monthly Volume
              </p>
              <p className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-white">
                {(monthlyRequests / 1_000_000).toFixed(1)}M req/mo
              </p>
            </div>
            <div className="rounded-sm border border-stone-200 bg-white p-3 dark:border-slate-700 dark:bg-[#162033]">
              <p className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Daily Egress
              </p>
              <p className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-white">
                {dailyBandwidthGb.toFixed(1)} GB/day
              </p>
            </div>
          </div>

          <CalloutBox
            type="insight"
            title="Architecture Intuition:"
            inlineTitle
            compact
            className="mt-4 leading-6"
          >
            <CourseText text={sizingVerdict} />
          </CalloutBox>
        </SubPanel>
      </div>
    </SurfaceCard>
  );
});

const AdrTemplateCard = memo(function AdrTemplateCard() {
  const [adrCopied, setAdrCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyAdr = async () => {
    try {
      await navigator.clipboard.writeText(ADR_TEMPLATE_MD);
      setAdrCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setAdrCopied(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      setAdrCopied(false);
    }
  };

  return (
    <SurfaceCard>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            Communicating Trade-Offs
          </p>
          <h2 className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl dark:text-white">
            <CourseText text="Lightweight Architecture Decision Record (ADR) Template" interactive={false} />
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Document <strong>why</strong> you chose an architecture, and list explicit triggers that
            tell future engineers when to revisit it.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyAdr}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-indigo-500 sm:w-auto sm:py-2"
        >
          {adrCopied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Copied ADR (.md)
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy ADR Template (.md)
            </>
          )}
        </button>
      </div>

      <pre className="mt-5 overflow-x-auto rounded-md border border-slate-800 bg-[#0b1120] p-3.5 font-mono text-[11px] leading-6 text-slate-200 sm:p-4 sm:text-xs">
        {ADR_TEMPLATE_MD}
      </pre>
    </SurfaceCard>
  );
});

interface ComparePageProps {
  isPrerender?: boolean;
}

export function ComparePage({ isPrerender = false }: ComparePageProps = {}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = usePersistedState<'guided' | 'all'>(
    'compare.viewMode',
    'guided',
    isCompareViewMode
  );
  const [stepIdx, setStepIdx] = usePersistedState<number>(
    'compare.stepIdx',
    0,
    isCompareStepIdx
  );

  // Support deep linking via ?step=<matrix|hybrids|cost|sizing-adr>
  const requestedStepParam = searchParams.get('step');
  const requestedStepIdx = requestedStepParam
    ? COMPARE_STEPS.findIndex((s) => s.id === requestedStepParam)
    : -1;
  useEffect(() => {
    if (requestedStepIdx >= 0) {
      setStepIdx(requestedStepIdx);
      setViewMode('guided');
    }
  }, [requestedStepIdx, setStepIdx, setViewMode]);

  const syncStepParam = (nextStepId: CompareStepId | null) => {
    if (!searchParams.has('step')) return;
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (nextStepId) {
          next.set('step', nextStepId);
        } else {
          next.delete('step');
        }
        return next;
      },
      { replace: true }
    );
  };

  const selectStep = (next: number) => {
    setStepIdx(next);
    const target = COMPARE_STEPS[next];
    if (target) {
      syncStepParam(target.id);
    }
  };
  const [activePriority, setActivePriority] = usePersistedState<string>(
    'compare.activePriority',
    'all',
    isPriorityId
  );
  const [trafficTier, setTrafficTier] = usePersistedState<TrafficTier>(
    'compare.trafficTier',
    '10k',
    isTrafficTier
  );

  const currentFilter =
    PRIORITY_FILTERS.find((p) => p.id === activePriority) ?? PRIORITY_FILTERS[0];
  const effectiveViewMode: 'guided' | 'all' = isPrerender
    ? 'all'
    : requestedStepIdx >= 0
      ? 'guided'
      : viewMode;
  const effectiveStepIdx = requestedStepIdx >= 0 ? requestedStepIdx : stepIdx;
  const activeStep: CompareStepId = COMPARE_STEPS[effectiveStepIdx].id;
  const isVisible = (id: CompareStepId) => effectiveViewMode === 'all' || activeStep === id;
  const activeCostTier = COST_TIERS[trafficTier];

  const goToStep = (next: number) => {
    selectStep(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const stepSwipeHandlers = useSwipeNavigation({
    enabled: viewMode === 'guided',
    onSwipeLeft:
      stepIdx < COMPARE_STEPS.length - 1 ? () => goToStep(stepIdx + 1) : undefined,
    onSwipeRight: stepIdx > 0 ? () => goToStep(stepIdx - 1) : undefined,
  });

  return (
    <div className="space-y-6 sm:space-y-8" {...stepSwipeHandlers}>
      <header className="space-y-4 sm:space-y-5">
        <div>
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            Cheat Sheet &amp; Matrix
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Compare All 4 Backend Architectures
          </h1>
          <p className="mt-2 text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-300">
            Pick your primary constraint to highlight the best matches, explore real-world hybrids,
            and build order-of-magnitude cost intuition.
          </p>
        </div>

        {/* Quiet Underline Tab Bar + Subtle View Toggle */}
        <div className="flex flex-col gap-2 border-b border-stone-200 sm:flex-row sm:items-center sm:justify-between sm:gap-4 dark:border-slate-700/80">
          {effectiveViewMode === 'guided' ? (
            <div
              className="no-scrollbar -mb-px flex w-full flex-nowrap gap-5 overflow-x-auto sm:w-auto sm:flex-wrap sm:gap-6"
              role="tablist"
            >
              {COMPARE_STEPS.map((step, i) => {
                const isActive = i === stepIdx;
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => selectStep(i)}
                    className={`shrink-0 whitespace-nowrap border-b-2 py-2.5 text-sm font-semibold transition sm:pt-0 sm:pb-3 ${isActive
                      ? 'border-indigo-500 text-slate-900 dark:text-white'
                      : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                  >
                    {step.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <span className="pb-2 text-xs font-medium text-slate-500 sm:pb-3 dark:text-slate-400">
              Showing all {COMPARE_STEPS.length} sections on one page
            </span>
          )}

          <button
            type="button"
            onClick={() =>
              startTransition(() => {
                const next = effectiveViewMode === 'guided' ? 'all' : 'guided';
                setViewMode(next);
                if (next === 'all') syncStepParam(null);
              })
            }
            className="self-start pb-2.5 text-xs font-medium text-slate-500 underline decoration-slate-400/50 underline-offset-4 transition hover:text-indigo-600 sm:self-auto sm:pb-3 dark:text-slate-400 dark:hover:text-indigo-300"
          >
            {effectiveViewMode === 'guided' ? 'All Sections' : 'Back to Guided Tabs'}
          </button>
        </div>
      </header>

      {/* STEP 1: Side-by-Side Matrix */}
      {isVisible('matrix') && (
        <section className="space-y-5">
          {/* Calm Priority Highlighter */}
          <SurfaceCard padding="md">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Highlight by Primary Constraint
            </p>
            <div className="flex flex-wrap gap-2">
              {PRIORITY_FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setActivePriority(filter.id)}
                  className={`rounded-md px-3 py-2 text-xs font-semibold transition sm:px-3.5 ${activePriority === filter.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-stone-100 text-slate-700 hover:bg-stone-200 dark:bg-[#0f172a] dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
              <CourseText text={currentFilter.tip} />
            </p>
          </SurfaceCard>

          {/* Comparison Table */}
          <div className="space-y-1.5">
            <p className="px-1 text-[11px] font-medium text-slate-500 md:hidden dark:text-slate-400">
              Swipe horizontally to compare all 4 architectures.
            </p>
            <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white shadow-xs dark:border-slate-700/80 dark:bg-[#162033]">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-200 dark:border-slate-700/80">
                    <th className="sticky left-0 z-10 w-28 bg-white p-3 text-xs font-bold uppercase tracking-wider text-slate-500 shadow-[4px_0_8px_-4px_rgba(15,23,42,0.12)] sm:w-44 sm:p-4 dark:bg-[#162033] dark:text-slate-400 dark:shadow-[4px_0_10px_-4px_rgba(0,0,0,0.45)]">
                      Dimension
                    </th>
                    {ARCHITECTURE_MODULES.map((mod) => {
                      const isHighlighted = currentFilter.recommended.includes(mod.id);
                      const isDimmed =
                        currentFilter.recommended.length > 0 && !isHighlighted;
                      return (
                        <th
                          key={mod.id}
                          className={`p-3 transition sm:p-4 ${isHighlighted
                            ? 'bg-indigo-500/10'
                            : isDimmed
                              ? 'opacity-40'
                              : ''
                            }`}
                        >
                          <Link
                            to={`/modules/${mod.id}`}
                            className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-300"
                          >
                            <ArchitectureIconBadge architectureId={mod.id} size="xs" />
                            <span>{mod.shortName}</span>
                          </Link>
                          {isHighlighted && (
                            <span className="mt-1 block text-[11px] font-bold text-indigo-600 dark:text-indigo-300">
                              ★ Strong Match
                            </span>
                          )}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 dark:divide-slate-700/70">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.label}>
                      <td className="sticky left-0 z-10 bg-white p-3 text-xs font-semibold text-slate-500 shadow-[4px_0_8px_-4px_rgba(15,23,42,0.12)] sm:p-4 dark:bg-[#162033] dark:text-slate-400 dark:shadow-[4px_0_10px_-4px_rgba(0,0,0,0.45)]">
                        {row.label}
                      </td>
                      {ARCHITECTURE_MODULES.map((mod) => {
                        const isHighlighted = currentFilter.recommended.includes(mod.id);
                        const isDimmed =
                          currentFilter.recommended.length > 0 && !isHighlighted;
                        return (
                          <td
                            key={mod.id}
                            className={`p-3 align-top text-[13px] leading-6 text-slate-700 transition sm:p-4 dark:text-slate-200 ${isHighlighted
                              ? 'bg-indigo-500/[0.06] font-medium'
                              : isDimmed
                                ? 'opacity-40'
                                : ''
                              }`}
                          >
                            <CourseText text={row.render(mod)} />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <ArchitectureDecisionFlowchart />
        </section>
      )}

      {/* STEP 2: Hybrid Architectures & Evolutionary Migration */}
      {isVisible('hybrids') && (
        <section className="space-y-6">
          <div>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Real-World Architecture Is Rarely Pure
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
              How Teams Combine &amp; Evolve Architectures Safely
            </h2>
            <p className="mt-1.5 text-sm leading-7 text-slate-600 dark:text-slate-300">
              You do not have to pick one architecture forever. Most teams start simple, combine
              patterns as real bottlenecks appear, and migrate one slice at a time.
            </p>
          </div>

          {/* Common Hybrid Combos */}
          <div className="grid gap-4 md:grid-cols-3">
            {HYBRID_COMBOS.map((combo) => (
              <SurfaceCard key={combo.title} padding="sm">
                <div className="mb-3 flex items-center gap-2">
                  <ArchitectureIconBadge architectureId={combo.architectures[0]} size="sm" />
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-500">+</span>
                  <ArchitectureIconBadge architectureId={combo.architectures[1]} size="sm" />
                </div>
                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {combo.pattern}
                </p>
                <h3 className="mt-1.5 text-base font-bold text-slate-900 dark:text-white">
                  {combo.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  <CourseText text={combo.detail} />
                </p>
              </SurfaceCard>
            ))}
          </div>

          {/* Strangler Fig Pattern Card */}
          <SurfaceCard padding="md" className="lg:p-7">
            <div className="flex items-start gap-3">
              <ArchitectureIconBadge architectureId="hybrid" size="md" className="mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Evolutionary Migration · Avoid 9-Month Feature Freezes
                </p>
                <h3 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                  The Strangler Fig Pattern (Instead of a Big-Bang Rewrite)
                </h3>
              </div>
            </div>

            <StranglerFigDiagram />

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {STRANGLER_STEPS.map((s) => (
                <div
                  key={s.step}
                  className="rounded-md border border-stone-200 bg-stone-50 p-4 dark:border-slate-700/80 dark:bg-[#0f172a]/70"
                >
                  <p className="text-xs font-bold text-indigo-600 dark:text-indigo-300">{s.step}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                    <CourseText text={s.desc} />
                  </p>
                </div>
              ))}
            </div>

            {/* How the Database Splits Safely */}
            <div className="mt-6 border-t border-stone-200 pt-5 dark:border-slate-700/80">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                The Hardest Part · Splitting the Shared Database Safely
              </p>
              <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                Routing HTTP URLs is the easy half of Strangler Fig. Extracting a module's tables
                without downtime takes four steps:
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {DB_SPLIT_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-md border border-stone-200 bg-stone-50 p-3.5 dark:border-slate-700/80 dark:bg-[#0f172a]/70"
                  >
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      <CourseText text={item.step} />
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                      <CourseText text={item.detail} />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </SurfaceCard>
        </section>
      )}

      {/* STEP 3: Order-of-Magnitude Cost Intuition */}
      {isVisible('cost') && (
        <section className="space-y-5">
          <SurfaceCard>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  Order-of-Magnitude Cost Modeling
                </p>
                <h2 className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl dark:text-white">
                  Cloud Cost Intuition: 10k vs. 10M Requests / Month
                </h2>
              </div>

              <SegmentedControl
                value={trafficTier}
                onChange={setTrafficTier}
                className="grid grid-cols-2 sm:inline-flex"
                buttonClassName="px-3.5"
                options={[
                  { value: '10k', label: '10k req / mo' },
                  { value: '10m', label: '10M req / mo' },
                ]}
              />
            </div>

            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
              {activeCostTier.summary}
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {activeCostTier.items.map((item) => (
                <SubPanel key={item.id}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      to={`/modules/${item.id}`}
                      className="inline-flex min-w-0 items-center gap-2.5 text-sm font-bold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-300"
                    >
                      <ArchitectureIconBadge architectureId={item.id} size="sm" />
                      <span>{item.name}</span>
                    </Link>
                    <span
                      className={`shrink-0 font-mono text-sm font-extrabold ${item.verdict === 'cheapest'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : item.verdict === 'balanced'
                          ? 'text-sky-600 dark:text-sky-400'
                          : 'text-amber-600 dark:text-amber-400'
                        }`}
                    >
                      {item.monthlyRange}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <strong>Main driver:</strong> <CourseText text={item.opsDriver} />
                  </p>
                  <p className="mt-2.5 text-sm leading-6 text-slate-700 dark:text-slate-200">
                    <CourseText text={item.note} />
                  </p>
                </SubPanel>
              ))}
            </div>

            <CalloutBox
              type="insight"
              title="Key Takeaway:"
              inlineTitle
              className="mt-6 leading-7"
            >
              <CourseText text={activeCostTier.takeaway} />
            </CalloutBox>
          </SurfaceCard>
        </section>
      )}

      {/* STEP 4: 5-Minute NFR Sizing Calculator & ADR Template */}
      {isVisible('sizing-adr') && (
        <section className="space-y-6">
          <SizingEstimator />
          <AdrTemplateCard />
        </section>
      )}

      {/* Quiet Step Footer */}
      {effectiveViewMode === 'guided' && stepIdx < COMPARE_STEPS.length - 1 && (
        <footer className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
          {stepIdx > 0 ? (
            <button
              type="button"
              onClick={() => goToStep(stepIdx - 1)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-stone-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-stone-50 sm:w-auto dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous: {COMPARE_STEPS[stepIdx - 1].label}
            </button>
          ) : (
            <span className="hidden sm:inline" />
          )}

          <button
            type="button"
            onClick={() => goToStep(stepIdx + 1)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-500 sm:w-auto"
          >
            Continue: {COMPARE_STEPS[stepIdx + 1].label}
            <ArrowRight className="h-4 w-4" />
          </button>
        </footer>
      )}

      {(effectiveViewMode === 'all' || stepIdx === COMPARE_STEPS.length - 1) && (
        <footer className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          {effectiveViewMode === 'guided' ? (
            <button
              type="button"
              onClick={() => goToStep(stepIdx - 1)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-stone-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-stone-50 sm:w-auto dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Cost Intuition
            </button>
          ) : (
            <span className="text-sm text-slate-600 dark:text-slate-300">
              Ready to test your judgment on {COURSE_COUNTS.simulatorScenarios} realistic company briefs?
            </span>
          )}

          <Link
            to="/simulator"
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-500 sm:w-auto"
          >
            <Compass className="h-4 w-4" />
            Open Decision Simulator
            <ArrowRight className="h-4 w-4" />
          </Link>
        </footer>
      )}
    </div>
  );
}
