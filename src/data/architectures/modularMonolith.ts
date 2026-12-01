import type { ArchitectureModule } from '../../types/course';

export const modularMonolithModule: ArchitectureModule = {
  id: 'modular-monolith',
  order: 1,
  name: 'Modular Monolith',
  shortName: 'Modular Monolith',
  tagline: 'One deployable backend divided into independent business modules with explicit boundaries.',
  accentColor: 'indigo',
  beginnerSummary:
    'A Modular Monolith runs as one backend application and deploys as one unit. The codebase separates code by business domain, such as Billing, Projects, and Auth, and blocks direct imports between module internals. Teams keep simple deployments and fast local debugging without cross-module coupling.',
  whenToUse: [
    'Your team has 1 to 25 engineers at an early or mid-stage company.',
    'Your domain boundaries are still changing as the product matures.',
    'Your features need ACID database transactions with low operational overhead.',
    'Your team prioritizes fast feature delivery over scaling one component independently.',
  ],
  whenToAvoid: [
    'An engineering organization has more than 50 engineers who block each other on shared release schedules.',
    'One workload requires different hardware than the rest of the backend, for example GPU video transcoding alongside standard CRUD endpoints.',
    'Compliance rules require physical network isolation between subsystems.',
  ],
  scenario: {
    company: 'PulseBoard',
    domain: 'B2B Team Project Management SaaS',
    teamSize: '5 full-stack and backend engineers',
    trafficProfile: 'Steady weekday business traffic at about 40 requests per second',
    story:
      'PulseBoard helps small agencies track projects, tasks, team permissions, and monthly subscriptions. Two months ago, the team planned to split the backend into 6 microservices. They stopped after realizing Kubernetes maintenance and network retries would take half of every work week away from customer features.',
    whyThisArchitecture:
      'Five engineers deploy one TypeScript API split into four isolated modules for Auth, Projects, Billing, and Notifications. They ship daily and run local tests in seconds. If one module later outgrows the shared process, the team can extract it into a standalone service.',
  },
  diagram: {
    normalSummary:
      'Requests enter one HTTP server and route to isolated domain modules. Modules call each other through public TypeScript interfaces and never query another module\'s database tables.',
    failureTitle: 'What happens if a module throws an unhandled error or leaks memory?',
    failureSummary:
      'All modules share one process, so a memory leak or unhandled crash in one module can take down the entire application. Error boundaries and multiple stateless replicas limit user impact.',
    nodes: [
      {
        id: 'client',
        label: 'Web App',
        sublabel: 'Browser / Mobile',
        kind: 'client',
        x: 75,
        y: 170,
        beginnerSummary: 'The client sends HTTPS requests to one backend API URL.',
        failureNote: 'Users receive 502 or 503 errors if the process crashes without healthy replicas.',
      },
      {
        id: 'router',
        label: 'HTTP Router',
        sublabel: 'Express / Fastify',
        kind: 'gateway',
        x: 245,
        y: 170,
        beginnerSummary: 'The router authenticates incoming requests and dispatches them to the matching domain module.',
        failureNote: 'The router runs inside the same Node.js process as the modules behind it.',
      },
      {
        id: 'projects',
        label: 'Projects Module',
        sublabel: 'Public API + Logic',
        kind: 'module',
        x: 455,
        y: 75,
        beginnerSummary: 'This module owns boards and tasks. It calls Billing through BillingApi and never queries billing tables directly.',
        failureNote: 'Caught errors stay local to the request, but an unhandled crash stops the shared process.',
      },
      {
        id: 'billing',
        label: 'Billing Module',
        sublabel: 'Plans & Quotas',
        kind: 'module',
        x: 455,
        y: 170,
        beginnerSummary: 'This module owns subscription limits, invoices, and plan upgrades.',
        failureNote: 'A memory leak in Billing starves Projects and Notifications because they share one process.',
      },
      {
        id: 'notifications',
        label: 'Notifications',
        sublabel: 'In-Process Listener',
        kind: 'module',
        x: 455,
        y: 265,
        beginnerSummary: 'This module subscribes to internal domain events, such as TaskAssigned, to send emails.',
        failureNote: 'Slow email retries inside the web process consume memory unless a background queue handles them.',
      },
      {
        id: 'db',
        label: 'Shared Postgres',
        sublabel: 'Separate Schemas',
        kind: 'database',
        x: 690,
        y: 170,
        beginnerSummary: 'One PostgreSQL server stores all data, separated into private schemas like projects.* and billing.* for each module.',
        failureNote: 'One slow unindexed query in Projects can saturate connections and slow down Billing queries on the same DB.',
      },
    ],
    edges: [
      { from: 'client', to: 'router', label: 'HTTPS' },
      { from: 'router', to: 'projects', label: 'In-process' },
      { from: 'router', to: 'billing', label: 'In-process', failsInFailureMode: true },
      { from: 'projects', to: 'billing', label: 'Module API', failsInFailureMode: true },
      { from: 'projects', to: 'notifications', label: 'Domain Event', async: true },
      { from: 'projects', to: 'db', label: 'projects.*' },
      { from: 'billing', to: 'db', label: 'billing.*', failsInFailureMode: true },
    ],
  },
  deepDiveConcepts: [
    {
      id: 'mm-in-process-reliability',
      badge: 'Reliability caveat',
      title: 'In-process events versus persistent job queues',
      summary:
        'An in-process event bus decouples modules inside one Node.js server. Events held only in RAM disappear if the server crashes or restarts during a deploy.',
      bulletPoints: [
        'Use in-process events for non-critical work like local cache updates, audit logs, or lightweight UI notifications.',
        'Use a persistent queue such as BullMQ, pg-boss, or a PostgreSQL Outbox table for billing receipts, password reset emails, and webhook deliveries that must survive restarts.',
      ],
      keyTakeaway:
        'A Modular Monolith paired with one Redis or PostgreSQL job queue handles durable background work without microservices.',
    },
    {
      id: 'mm-event-loop',
      badge: 'Node.js runtime',
      title: 'Protecting the shared event loop',
      summary:
        'All modules share one Node.js process. CPU-heavy work in one module, such as large CSV exports, PDF rendering, or synchronous cryptography, blocks incoming HTTP requests for every module.',
      bulletPoints: [
        'Keep HTTP request handlers I/O-bound and short.',
        'Move heavy CPU jobs to a separate worker process from the same repository or to Node Worker Threads.',
      ],
      keyTakeaway:
        'A shared process shares CPU spikes and memory leaks across modules. Isolate heavy compute in background worker processes.',
    },
    {
      id: 'mm-boundary-enforcement',
      badge: 'CI and architecture hygiene',
      title: 'Enforcing boundaries and background workers',
      summary:
        'Teams skip manual conventions under deadline pressure. Production Modular Monoliths keep module boundaries intact because CI blocks invalid imports and a separate worker process runs heavy jobs from the same repository.',
      bulletPoints: [
        'Configure `eslint-plugin-boundaries`, `dependency-cruiser`, or TypeScript project references so CI rejects any import that bypasses another module\'s `publicApi.ts`.',
        'Run two processes from the same codebase, using `node dist/web.js` for HTTP traffic and `node dist/worker.js` for scheduled reports, email batches, and heavy exports.',
      ],
      keyTakeaway:
        'Automated CI boundary checks and separate web and worker processes keep a Modular Monolith maintainable as the codebase grows.',
    },
    {
      id: 'mm-bounded-contexts',
      badge: 'Domain modeling',
      title: 'Drawing module boundaries with Bounded Contexts',
      summary:
        'Group code into modules by business capability and change frequency rather than by database table. Each Bounded Context owns the data and logic for one business area.',
      bulletPoints: [
        'Let each module model only the user fields it owns. Auth stores credentials and MFA, Billing tracks seat counts and invoice contacts, and Projects stores assignee names.',
        'Merge folders that change together in the same pull requests into one module. Split code owned by different teams on different release schedules into separate modules.',
      ],
      keyTakeaway:
        'Draw module boundaries around independent business capabilities instead of CRUD tables so cross-module calls stay rare.',
    },
  ],
  codeComparisons: [
    {
      id: 'mm-cross-module-db',
      title: 'Cross-module database coupling versus a module public API',
      subtitle: 'Keep each module\'s database tables private behind an explicit interface.',
      context:
        'When a user creates a new project in PulseBoard, the Projects module checks whether the workspace plan allows more projects.',
      problemTitle: 'Querying Billing\'s SQL tables directly',
      problemFile: 'src/modules/projects/createProject.ts',
      problemCode: `import { db } from '../../shared/db';

export async function createProject(orgId: string, name: string) {
  // Directly querying another module's internal tables!
  const sub = await db.query(
    \`SELECT plan_tier, max_projects, status
     FROM billing_subscriptions
     WHERE org_id = $1\`,
    [orgId]
  );

  if (!sub || sub.status !== 'active') {
    throw new Error('Subscription inactive');
  }

  const count = await db.projects.count({ orgId });
  if (count >= sub.max_projects) {
    throw new Error('Upgrade your plan to add more projects');
  }

  return db.projects.insert({ orgId, name });
}`,
      refactoredTitle: 'Calling Billing\'s public contract',
      refactoredFile: 'src/modules/projects/createProject.ts',
      refactoredCode: `import { billingApi } from '../billing/publicApi';
import { projectRepo } from './projectRepo';

export async function createProject(orgId: string, name: string) {
  const currentCount = await projectRepo.countByOrg(orgId);

  // Ask Billing through its public contract — no SQL peeking
  const quota = await billingApi.checkProjectQuota({
    orgId,
    currentProjectCount: currentCount,
  });

  if (!quota.allowed) {
    throw new Error(quota.reason);
  }

  return projectRepo.insert({ orgId, name });
}`,
      annotations: [
        {
          id: 'mm-1-sql-leak',
          label: '1. Hidden table coupling',
          problemLines: [4, 10],
          refactoredLines: [1, 1],
          severity: 'high',
          problemExplanation:
            'The Projects module queries `billing_subscriptions` directly. If the Billing team renames `max_projects` or switches to add-on seats, the Projects module breaks at runtime.',
          refactoredExplanation:
            'Projects imports only `billingApi` from Billing\'s public entrypoint. Billing can refactor its tables or pricing rules without breaking other modules.',
        },
        {
          id: 'mm-1-business-rules',
          label: '2. Duplicated business rules',
          problemLines: [12, 19],
          refactoredLines: [7, 15],
          severity: 'medium',
          problemExplanation:
            'Projects re-implements Billing\'s rules by checking `status === \'active\'` and comparing `max_projects`. Rules like grace periods or enterprise overrides end up duplicated across modules.',
          refactoredExplanation:
            'Billing owns all quota logic inside `checkProjectQuota()`. Projects checks `quota.allowed`. If the team later extracts Billing into a separate service, only `billingApi` changes to an HTTP call.',
        },
      ],
    },
    {
      id: 'mm-god-service',
      title: 'Tangled side effects versus in-process domain events',
      subtitle: 'Prevent circular imports by decoupling secondary reactions from core writes.',
      context:
        'When a PulseBoard task is marked complete, the backend notifies watchers, updates weekly team stats, and triggers Slack integrations.',
      problemTitle: 'One function importing every other module',
      problemFile: 'src/modules/projects/completeTask.ts',
      problemCode: `import { emailService } from '../notifications/emailService';
import { slackClient } from '../integrations/slackClient';
import { analyticsRepo } from '../analytics/analyticsRepo';
import { taskRepo } from './taskRepo';

export async function completeTask(taskId: string, userId: string) {
  const task = await taskRepo.markDone(taskId);

  // Every new feature keeps bloating this core function
  await emailService.sendTaskCompleted(task.assigneeEmail, task.title);
  await slackClient.postMessage(task.channelId, \`Done: \${task.title}\`);
  await analyticsRepo.incrementCompleted(task.orgId, userId);

  return task;
}`,
      refactoredTitle: 'Publishing a typed in-process domain event',
      refactoredFile: 'src/modules/projects/completeTask.ts',
      refactoredCode: `import { domainEvents } from '../../shared/domainEvents';
import { taskRepo } from './taskRepo';

export async function completeTask(taskId: string, userId: string) {
  const task = await taskRepo.markDone(taskId);

  // Projects only announces a fact; listeners subscribe independently
  domainEvents.publish('task.completed', {
    taskId: task.id,
    orgId: task.orgId,
    completedBy: userId,
    title: task.title,
  });

  return task;
}`,
      annotations: [
        {
          id: 'mm-2-imports',
          label: '1. Tangled cross-module imports',
          problemLines: [1, 3],
          refactoredLines: [1, 1],
          severity: 'high',
          problemExplanation:
            'Projects imports internals from Notifications, Integrations, and Analytics. Once Analytics imports Projects, circular dependencies form and tests slow down.',
          refactoredExplanation:
            'Projects depends only on the typed `domainEvents` bus. Other modules subscribe to `task.completed` independently while Projects stays unaware of its listeners.',
        },
        {
          id: 'mm-2-fragility',
          label: '2. Fragile inline side effects',
          problemLines: [9, 12],
          refactoredLines: [7, 13],
          severity: 'medium',
          problemExplanation:
            'If Slack\'s API times out on line 11, `completeTask()` throws an error and Analytics never updates even though the task write already succeeded.',
          refactoredExplanation:
            'Each listener handles its own errors independently. For work that must survive server crashes or restarts, persist these events in a job queue like BullMQ or pg-boss instead of memory.',
        },
      ],
      howToImplement: [
        {
          id: 'mm-isolated-event-bus',
          label: 'Isolate listener errors in eventBus.ts',
          summary:
            'A standard Node `EventEmitter` can crash the process or skip remaining subscribers when one listener throws. Wrap every handler call with `Promise.allSettled`.',
          steps: [
            'Store listeners in a `Map<eventName, Handler[]>` inside `shared/domainEvents.ts`.',
            'Run every listener inside `Promise.allSettled(...)` when `publish()` executes so a failure in Slack notifications does not break `completeTask()` or block Analytics.',
            'Log each rejected listener with the event name and `correlationId` so failures stay visible.',
          ],
          code: {
            filename: 'src/shared/domainEvents.ts',
            snippet: `export async function publish(eventName: string, payload: unknown) {
  const handlers = listeners.get(eventName) ?? [];
  const results = await Promise.allSettled(handlers.map((fn) => fn(payload)));

  results.forEach((res, idx) => {
    if (res.status === 'rejected') {
      logger.error({ eventName, handlerIdx: idx, err: res.reason }, 'Domain listener failed');
    }
  });
}`,
          },
        },
      ],
    },
    {
      id: 'mm-event-loop-blocking',
      title: 'Blocking the shared event loop versus a background worker queue',
      subtitle: 'One CPU-heavy route inside a Node.js monolith blocks every other module.',
      context:
        'A PulseBoard enterprise customer exports 80,000 tasks to CSV while other teams log in and update boards.',
      problemTitle: 'Synchronous loop blocking the shared Node.js thread',
      problemFile: 'src/modules/reports/exportReport.ts',
      problemCode: `import { taskRepo } from '../projects/taskRepo';

export async function exportOrgReport(orgId: string) {
  const tasks = await taskRepo.findAllForOrg(orgId); // 80,000 rows

  // Synchronous CPU-heavy loop blocks Node's single event loop!
  let csv = 'id,title,status,hash\\n';
  for (const t of tasks) {
    const digest = slowSyncHash(t.notes); // blocks main thread
    csv += \`\${t.id},"\${t.title}",\${t.status},\${digest}\\n\`;
  }

  // Auth, Billing & Projects ALL freeze for 4 seconds while this runs!
  return csv;
}`,
      refactoredTitle: 'Enqueueing heavy work onto a persistent background worker',
      refactoredFile: 'src/modules/reports/exportReport.ts',
      refactoredCode: `import { reportQueue } from '../../shared/jobQueue';

export async function requestOrgReport(orgId: string, requestedBy: string) {
  // Enqueue into a persistent worker queue (e.g. BullMQ / pg-boss)
  const job = await reportQueue.add('export-org-csv', {
    orgId,
    requestedBy,
  });

  // Main HTTP event loop stays responsive (<10ms) for all modules!
  return {
    jobId: job.id,
    status: 'queued',
  };
}`,
      annotations: [
        {
          id: 'mm-3-blocking',
          label: '1. Event-loop starvation',
          problemLines: [6, 11],
          refactoredLines: [4, 8],
          severity: 'high',
          problemExplanation:
            'Node.js runs JavaScript on one main thread. Hashing 80,000 rows synchronously for 4 seconds blocks incoming HTTP requests across Auth, Billing, and Projects.',
          refactoredExplanation:
            'Enqueuing a small job payload onto a persistent queue moves heavy CPU work to a separate background worker process from the same repository. Incoming web requests stay responsive.',
        },
        {
          id: 'mm-3-fast-reply',
          label: '2. Crash-safe async response',
          problemLines: [13, 14],
          refactoredLines: [10, 14],
          severity: 'medium',
          problemExplanation:
            'If the user closes the browser or the server restarts mid-export, the export fails and may leak memory.',
          refactoredExplanation:
            'Returning `{ jobId, status: "queued" }` replies in milliseconds, survives server restarts, and lets the worker notify the user when the file is ready.',
        },
      ],
    },
    {
      id: 'mm-concurrency-race',
      title: 'Read-modify-write race condition versus an atomic conditional update',
      subtitle: 'Checking state in JavaScript and updating SQL in two separate queries allows double-booking under concurrency.',
      context:
        'Two PulseBoard workspace admins click "Claim Last Promo Seat" at the same time for the same seat pool.',
      problemTitle: 'Checking seats in JavaScript before updating in a second query',
      problemFile: 'src/modules/billing/claimPromoSeat.ts',
      problemCode: `export async function claimPromoSeat(orgId: string, seatPoolId: string) {
  // Read-Modify-Write Race: two concurrent users both see remaining = 1!
  const pool = await db.queryOne(
    'SELECT id, seats_remaining FROM seat_pools WHERE id = $1',
    [seatPoolId]
  );
  if (!pool || pool.seats_remaining < 1) {
    throw new Error('No seats left');
  }

  // Both requests decrement and succeed -> oversold (-1 seats)!
  await db.query(
    'UPDATE seat_pools SET seats_remaining = $1 WHERE id = $2',
    [pool.seats_remaining - 1, seatPoolId]
  );
  return { claimed: true, orgId };
}`,
      refactoredTitle: 'Atomic conditional SQL update with tenant scope',
      refactoredFile: 'src/modules/billing/claimPromoSeat.ts',
      refactoredCode: `export async function claimPromoSeat(orgId: string, seatPoolId: string) {
  // Atomic conditional update: DB enforces concurrency & tenant scope in 1 step
  const updated = await db.queryOne(
    \`UPDATE seat_pools
     SET seats_remaining = seats_remaining - 1, version = version + 1
     WHERE id = $1 AND org_id = $2 AND seats_remaining >= 1
     RETURNING id, seats_remaining, version\`,
    [seatPoolId, orgId]
  );
  if (!updated) throw new Error('No seats left (or invalid tenant)');

  // For multi-field edits, pair with Optimistic Locking:
  // UPDATE ... SET ..., version = version + 1 WHERE id = $1 AND version = $expected
  return { claimed: true, remaining: updated.seats_remaining };
}`,
      annotations: [
        {
          id: 'mm-4-race',
          label: '1. Read-modify-write race window',
          problemLines: [2, 9],
          refactoredLines: [2, 10],
          severity: 'high',
          problemExplanation:
            'Between the `SELECT` on line 3 and the `UPDATE` on line 12, a second request reads the same `seats_remaining = 1` value. Both requests pass the `if` check and oversell the seat pool.',
          refactoredExplanation:
            'Placing `AND seats_remaining >= 1` and `AND org_id = $2` in one atomic SQL `UPDATE ... RETURNING` lets PostgreSQL serialize the row write and blocks cross-tenant IDOR bugs.',
        },
        {
          id: 'mm-4-tenant-check',
          label: '2. Optimistic concurrency and tenant ownership',
          problemLines: [11, 16],
          refactoredLines: [12, 15],
          severity: 'medium',
          problemExplanation:
            'Writing back a JavaScript-computed value, `pool.seats_remaining - 1`, overwrites concurrent updates and ignores `orgId` ownership on the row.',
          refactoredExplanation:
            'Incrementing a `version` column supports Optimistic Locking with `WHERE version = $expected` for multi-field edits. HTTP `Idempotency-Key` headers prevent duplicate mutations from client network retries.',
        },
      ],
    },
  ],
  bestPractices: [
    {
      title: 'Organize folders by domain instead of technical layer',
      detail:
        'Group files under `modules/billing/*` and `modules/projects/*` rather than placing every controller in one `controllers/` folder.',
    },
    {
      title: 'Enforce module boundaries in CI',
      detail:
        'Configure ESLint import rules such as `eslint-plugin-boundaries` so CI fails whenever a module imports another module\'s internal files.',
    },
    {
      title: 'Assign each module its own database schema or table prefix',
      detail:
        'Inside one PostgreSQL instance, separate schemas like `billing.*` and `projects.*` make table ownership explicit and simplify future extraction.',
    },
    {
      title: 'Use a persistent queue for critical background work',
      detail:
        'In-memory events disappear on restart. Back emails, reports, and webhooks with a persistent queue like BullMQ or pg-boss, and run heavy CPU jobs in a separate worker process.',
    },
    {
      title: 'Return plain DTOs across module boundaries',
      detail:
        'Expose plain TypeScript data objects from `publicApi.ts` instead of raw ORM entities with lazy-loaded database handles that leak persistence coupling.',
    },
    {
      title: 'Route heavy reporting queries to a read replica',
      detail:
        'Send analytics dashboards and bulk CSV exports to a read replica so expensive read queries do not starve transactional writes. Keep post-write user reads on the primary database to avoid replication lag.',
    },
    {
      title: 'Scope every query and cache key by tenant ID',
      detail:
        'In B2B SaaS monoliths, enforce `org_id` or `tenant_id` with PostgreSQL RLS and prefix Redis keys with `tenant:{id}:*` so a missing `WHERE` filter cannot leak another customer\'s data.',
    },
  ],
  pitfalls: [
    {
      title: 'Drift into a tangled monolith',
      symptom: 'Developers take shortcuts under deadline pressure and import helpers or repositories across module folders.',
      fix: 'Expose one `publicApi.ts` file per module and block deep cross-module imports in your linter.',
      howToImplement: {
        id: 'mm-eslint-boundaries',
        label: 'Enforce boundaries in ESLint',
        summary:
          'Configure `eslint-plugin-boundaries` or `no-restricted-imports` so CI fails whenever one module imports past another module\'s `publicApi.ts`.',
        steps: [
          'Keep each module\'s public functions in `src/modules/<name>/publicApi.ts` and internal repositories or helpers in sibling files.',
          'Add an import restriction rule in `eslint.config.js` that blocks deep imports into `../<other-module>/*` except `publicApi`.',
          'Run ESLint in CI on every pull request so boundary violations fail the build.',
        ],
        code: {
          filename: 'eslint.config.js',
          snippet: `// Block importing any module's private files from outside that module
rules: {
  'no-restricted-imports': ['error', {
    patterns: [{
      group: ['../**/repo', '../**/repo.*', '../**/*Repo', '../**/internal/*'],
      message: 'Import another module only through its publicApi.ts contract.',
    }],
  }],
}`,
        },
      },
    },
    {
      title: 'Missing tenant isolation and IDOR leaks',
      symptom: 'A user changes `/api/projects/104` to `/api/projects/105` and views another organization\'s records or cached response.',
      fix: 'Require `tenantId` from the verified auth context in every repository call, enable PostgreSQL RLS, and include `tenantId` in cache keys.',
    },
    {
      title: 'Offset pagination and unbounded list queries',
      symptom: 'Endpoints like `GET /tasks?page=500` with `OFFSET 25000` scan tens of thousands of rows and spike database CPU as tables grow.',
      fix: 'Use cursor or keyset pagination with `WHERE created_at < $cursor LIMIT 50` and enforce a maximum page size.',
    },
    {
      title: 'Blocking the shared event loop',
      symptom: 'One heavy report export or image resize causes login and unrelated endpoints to time out for every user.',
      fix: 'Move CPU-intensive tasks out of the HTTP process into background worker processes or Worker Threads.',
    },
    {
      title: 'Losing in-process events on crash or deploy',
      symptom: 'Welcome emails or billing syncs disappear whenever a container restarts during a rolling deploy.',
      fix: 'Persist critical events in a database Outbox table or durable job queue instead of fire-and-forget in-memory emitters.',
    },
    {
      title: 'Shared oversized ORM models',
      symptom: 'Every module imports one 40-column `User` or `Organization` ORM class with cascading relations, so any schema change forces edits across the repository.',
      fix: 'Keep each module\'s persistence model scoped to its own columns and pass lightweight DTOs across module boundaries.',
    },
    {
      title: 'Cross-module long transactions and DB locks',
      symptom: 'Wrapping calls across 4 modules inside one long database transaction causes lock contention, slow checkouts, and deadlocks.',
      fix: 'Keep SQL transactions short and scoped to one module\'s tables. Trigger secondary side effects after commit through events or a job queue.',
      howToImplement: {
        id: 'mm-db-timeouts-indexes',
        label: 'Guard shared PostgreSQL with query budgets',
        summary:
          'Protect healthy modules from one slow unindexed query or stuck transaction on the shared database.',
        steps: [
          'Set a default `statement_timeout`, for example `5000ms`, on the web DB pool so runaway queries cancel instead of pinning connections.',
          'Run `EXPLAIN ANALYZE` on any query over 100ms and add composite indexes matching the `WHERE` and `ORDER BY` columns, such as `(org_id, created_at DESC)`.',
          'Avoid external HTTP calls to Stripe, Slack, or email providers inside an open `db.transaction()`. Commit first, then enqueue the side effect.',
        ],
        code: {
          filename: 'src/shared/db.ts',
          snippet: `export const webPool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  statement_timeout: 5_000, // kill runaway queries before they starve Billing
});`,
        },
      },
    },
    {
      title: 'Premature extraction to microservices',
      symptom: 'A 3-developer team splits a working monolith into 8 network services before hitting a team or scaling bottleneck.',
      fix: 'Wait until a specific module needs independent deploys or dedicated scaling before extracting it.',
    },
  ],
  miniChecks: [
    {
      id: 'mm-check-1',
      prompt:
        'A 4-person startup is building an MVP for a veterinary clinic scheduling and invoicing application with a 10-week launch deadline.',
      isGoodFit: true,
      explanation:
        'A Modular Monolith gives a 4-person team fast feature delivery, simple local debugging, and ACID transactions across appointments and invoices. Module boundaries keep the codebase organized as the product grows.',
    },
    {
      id: 'mm-check-2',
      prompt:
        'An international bank has 90 backend engineers across 12 autonomous teams working in Java, Go, and Python who must deploy independently dozens of times a day.',
      isGoodFit: false,
      betterAlternative: 'microservices',
      explanation:
        'At 90 engineers and three programming languages, one deployable monolith becomes a release bottleneck. Microservices match this team structure better.',
    },
  ],
  practiceProjects: [
    {
      id: 'proj-mm-habits',
      architectureId: 'modular-monolith',
      title: 'Personal habit and streak tracker API',
      difficulty: 'starter',
      estimatedTime: '2 to 4 hours',
      summary:
        'Build one TypeScript REST API organized into three isolated modules: Users, Habits, and Streaks.',
      suggestedStack: ['Node.js and TypeScript', 'Fastify or Express', 'SQLite with better-sqlite3 or Prisma', 'ESLint boundaries'],
      folderStructure: `habit-tracker/
├── src/
│   ├── shared/
│   │   ├── db.ts
│   │   └── eventBus.ts
│   ├── modules/
│   │   ├── users/       (publicApi.ts, repo.ts, routes.ts)
│   │   ├── habits/      (publicApi.ts, repo.ts, routes.ts)
│   │   └── streaks/     (publicApi.ts, listener.ts, repo.ts)
│   └── server.ts`,
      milestones: [
        {
          id: 'mm-p1-m1',
          title: 'Set up the 3 domain module folders',
          detail: 'Create `users`, `habits`, and `streaks` folders, each with its own `publicApi.ts` entrypoint.',
        },
        {
          id: 'mm-p1-m2',
          title: 'Implement habit check-ins in the `habits` module',
          detail: 'Expose `POST /habits/:id/check-in` and save check-ins into a `habits_checkins` table.',
        },
        {
          id: 'mm-p1-m3',
          title: 'Decouple streak calculation with an in-process event',
          detail: 'Emit `habit.checkedIn` on `shared/eventBus.ts` so `streaks` updates streak counts without `habits` importing `streaks`.',
        },
        {
          id: 'mm-p1-m4',
          title: 'Test boundary linting and listener error logs',
          detail: 'Temporarily import `streaks/repo.ts` from `habits` to verify ESLint fails. Next, throw an error inside the streak listener and confirm structured logs capture it without failing check-in.',
        },
      ],
      architectureRules: [
        'Import another module only through `publicApi.ts` and never import its `repo.ts` directly.',
        'Prefix every table with its module name, such as `users_*`, `habits_*`, and `streaks_*`, and forbid cross-module SQL JOINs.',
      ],
      starterHints: [
        {
          id: 'mm-proj-hint-bus',
          label: 'Safe in-process event bus',
          summary:
            'Use `Promise.allSettled` inside `eventBus.ts` so an error in `streaks/listener.ts` logs without failing `POST /habits/:id/check-in`.',
          steps: [
            'Keep a `Map<string, Array<(payload: any) => Promise<void> | void>>` in `src/shared/eventBus.ts`.',
            'Loop through listeners with `Promise.allSettled` and log rejected outcomes as structured JSON.',
          ],
          code: {
            filename: 'src/shared/eventBus.ts',
            snippet: `const handlers = new Map<string, Array<(p: unknown) => unknown>>();
export const eventBus = {
  on: (event: string, fn: (p: unknown) => unknown) =>
    handlers.set(event, [...(handlers.get(event) ?? []), fn]),
  async emit(event: string, payload: unknown) {
    const res = await Promise.allSettled((handlers.get(event) ?? []).map((fn) => fn(payload)));
    for (const r of res) {
      if (r.status === 'rejected') {
        console.error(JSON.stringify({ event, err: String(r.reason) }));
      }
    }
  },
};`,
          },
        },
      ],
    },
    {
      id: 'proj-mm-library',
      architectureId: 'modular-monolith',
      title: 'Neighborhood library and book-lending portal',
      difficulty: 'stretch',
      estimatedTime: '1 weekend',
      summary:
        'Manage book inventory, member accounts, borrowing periods, and automatic late fines across four bounded modules.',
      suggestedStack: ['Node.js and TypeScript', 'Fastify', 'PostgreSQL with separate schemas', 'Vitest'],
      folderStructure: `library-monolith/
├── src/
│   ├── shared/
│   │   └── domainEvents.ts
│   ├── modules/
│   │   ├── catalog/     (books & copies)
│   │   ├── members/     (cards & standing)
│   │   ├── loans/       (checkout & returns)
│   │   └── fines/       (overdue calculation)
│   └── app.ts`,
      milestones: [
        {
          id: 'mm-p2-m1',
          title: 'Model private schemas for Catalog and Members',
          detail: 'Expose `catalogApi.reserveCopy()` and `membersApi.isEligibleToBorrow()` as explicit module contracts.',
        },
        {
          id: 'mm-p2-m2',
          title: 'Orchestrate book checkout inside the Loans module',
          detail: 'Check member eligibility and reserve a book copy through module interfaces without direct table reads.',
        },
        {
          id: 'mm-p2-m3',
          title: 'Trigger overdue fines with a `loan.returnedLate` event',
          detail: 'Have the Fines module subscribe to late returns, create a fine record, and expose unpaid totals to Members.',
        },
        {
          id: 'mm-p2-m4',
          title: 'Add an automated boundary check test',
          detail: 'Write a Vitest test or ESLint rule that verifies no file imports another module\'s private internals.',
        },
        {
          id: 'mm-p2-m5',
          title: 'Simulate a slow report and inspect latency logs',
          detail: 'Add a 2-second delay to a fines summary query, log request durations with a correlation ID, and observe why heavy reporting belongs in a worker or read replica.',
        },
      ],
      architectureRules: [
        'Loans may call `catalogApi` and `membersApi`, while Catalog and Members must never import from Loans.',
        'All four modules deploy as one Node.js server with one `npm start` command.',
      ],
    },
  ],
  comparisonProfile: {
    idealTeamSize: '1 to 25 engineers',
    deploymentUnit: 'Single app binary or container',
    scalingStyle: 'Replicate the full app horizontally',
    opsComplexity: 'Low',
    devVelocityEarly: 'High',
    faultIsolation: 'Moderate',
    costAtIdle: 'Fixed (Low)',
    dataConsistency: 'Strong (ACID)',
    typicalDatastore: 'Single PostgreSQL instance with separate module schemas and optional Redis',
    bestFor: 'Startups, SaaS MVPs, evolving domains, and fast shipping with low operational overhead',
  },
};
