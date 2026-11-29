import { ARCHITECTURE_MODULES } from './architectures';
import type { PracticeProject } from '../types/course';

export const HYBRID_CAPSTONE_PROJECTS: PracticeProject[] = [
  {
    id: 'proj-hybrid-strangler-extract',
    architectureId: 'hybrid',
    title: 'Strangler Fig capstone for extracting a heavy report slice from a monolith',
    difficulty: 'stretch',
    estimatedTime: '1 weekend',
    summary:
      'Start with a Modular Monolith containing Auth, Orders, and Reports. Then use the Strangler Fig pattern to move only the CPU-heavy PDF report export into a queue-triggered Serverless or standalone worker with zero downtime.',
    suggestedStack: [
      'Node.js and TypeScript',
      'Fastify for Gateway and Monolith',
      'SQLite or PostgreSQL',
      'BullMQ or SQS with a Serverless worker',
    ],
    folderStructure: `strangler-capstone/
├── gateway/               (L7 proxy: routes /api/reports/* -> worker intake)
├── core-monolith/         (Auth + Orders + Outbox, stays simple!)
├── report-worker/         (Extracted async PDF generator + own job DB)
└── ADR-001-extract-reports.md`,
    milestones: [
      {
        id: 'hyb-p1-m1',
        title: 'Write a 1-page ADR justifying the extraction',
        detail:
          'Document the bottleneck where PDF bursts stall Checkout p99, list the options considered, and define revisit triggers before writing code.',
      },
      {
        id: 'hyb-p1-m2',
        title: 'Place a thin L7 reverse proxy in front of the monolith',
        detail:
          'Route all `/api/*` traffic through the gateway so clients keep the same URLs when `/api/reports/*` moves.',
      },
      {
        id: 'hyb-p1-m3',
        title: 'Extract PDF generation behind a `202 Accepted` queue and job status endpoint',
        detail:
          'Move CPU-heavy export code into `report-worker` with its own private job-status store and a short-polling or SSE progress endpoint.',
      },
      {
        id: 'hyb-p1-m4',
        title: 'Decouple data access with zero cross-DB SQL JOINs',
        detail:
          'Have the monolith pass a compact snapshot or Claim Check storage key in the job payload so the worker never reads the monolith Orders tables.',
      },
      {
        id: 'hyb-p1-m5',
        title: 'Break it on purpose by flooding 50 heavy reports during Checkout',
        detail:
          'Trigger 50 concurrent PDF exports while sending `POST /api/orders` requests with an `Idempotency-Key`. Verify that Checkout stays under 100ms p95 even when `report-worker` is stopped.',
      },
    ],
    architectureRules: [
      'Keep Auth and Orders inside the Modular Monolith. Do not perform a big-bang rewrite into microservices.',
      'The extracted worker must never open the monolith database directly.',
    ],
  },
];

export const ALL_PRACTICE_PROJECTS: PracticeProject[] = [
  ...ARCHITECTURE_MODULES.flatMap((m) => m.practiceProjects),
  ...HYBRID_CAPSTONE_PROJECTS,
];
