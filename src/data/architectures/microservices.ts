import type { ArchitectureModule } from '../../types/course';

export const microservicesModule: ArchitectureModule = {
  id: 'microservices',
  order: 2,
  name: 'Microservices',
  shortName: 'Microservices',
  tagline: 'Independently deployable services where each service owns one business capability and its own database.',
  accentColor: 'sky',
  beginnerSummary:
    'Microservices split a large backend into standalone network services, such as Catalog, Playback, and Billing. Each service has its own codebase, deployment pipeline, and private database. Teams can scale and ship services independently, at the cost of higher networking and operational complexity.',
  whenToUse: [
    'Your organization has 30 or more engineers across autonomous teams that need independent release schedules.',
    'Subsystems have different scaling or hardware requirements, for example CPU-heavy video transcoding alongside lightweight user profile endpoints.',
    'High-availability requirements demand that a failure in recommendations cannot take down core video playback.',
    'Different services need different languages or runtimes, such as Python for machine learning and Node.js or Go for web APIs.',
  ],
  whenToAvoid: [
    'Your team has fewer than 10 developers or is still searching for product-market fit.',
    'Your team lacks platform expertise for distributed tracing, service discovery, and CI/CD automation.',
    'Your workflows require multi-entity ACID database transactions across tightly coupled data.',
  ],
  scenario: {
    company: 'StreamFlix',
    domain: 'Global Video Streaming Platform',
    teamSize: 'More than 120 engineers across 14 autonomous squads',
    trafficProfile: 'Millions of concurrent viewers with Friday-night playback peaks',
    story:
      'StreamFlix has dedicated teams for Video Playback, Personalized Recommendations, Billing, and Content Transcoding. When the Recommendations squad deploys an experimental ML ranking model on Friday afternoon, a bug in that release must not slow down or crash global video playback.',
    whyThisArchitecture:
      'Splitting Playback, Recommendations, and Billing into separate microservices lets Playback scale to hundreds of edge containers on its own. If the Recommendations service goes offline, Playback keeps streaming and the home screen shows a cached "Trending Now" list.',
  },
  diagram: {
    normalSummary:
      'Clients send requests to one API Gateway, which routes traffic to independent services. Each service connects only to its own private database.',
    failureTitle: 'What happens when the Recommendations Service crashes?',
    failureSummary:
      'Playback uses short timeouts and a cached fallback, so a crash in Recommendations stays isolated. Viewers keep watching videos and see a cached "Trending" row instead of personalized picks.',
    nodes: [
      {
        id: 'client',
        label: 'TV / Mobile App',
        sublabel: 'Millions of Viewers',
        kind: 'client',
        x: 70,
        y: 170,
        beginnerSummary: 'The client calls only the API Gateway and never needs internal service addresses.',
        failureNote: 'Playback continues without interruption while the home screen swaps personalized rows for cached Trending titles.',
      },
      {
        id: 'gateway',
        label: 'API Gateway',
        sublabel: 'Auth & Routing',
        kind: 'gateway',
        x: 230,
        y: 170,
        beginnerSummary: 'The gateway validates JWT tokens, applies rate limits, and routes traffic to backend services.',
        failureNote: 'Timeouts and circuit breakers stop one slow service from stalling all gateway connections.',
      },
      {
        id: 'playback',
        label: 'Playback Svc',
        sublabel: 'Auto-scales 50x',
        kind: 'service',
        x: 440,
        y: 75,
        beginnerSummary: 'Playback serves video stream URLs and watch progress, and scales independently from other services.',
        failureNote: 'Playback stays online because it runs in an isolated process with its own database.',
      },
      {
        id: 'recs',
        label: 'Recs Service',
        sublabel: 'ML Ranking',
        kind: 'service',
        x: 440,
        y: 175,
        beginnerSummary: 'Recommendations computes personalized "Because You Watched" rows.',
        failureNote: 'The service is down or slow, so the gateway and callers time out and return a cached fallback list.',
      },
      {
        id: 'billing',
        label: 'Billing Svc',
        sublabel: 'Subscriptions',
        kind: 'service',
        x: 440,
        y: 270,
        beginnerSummary: 'Billing handles plans, card renewals, and entitlement checks.',
        failureNote: 'Billing stays healthy during a Recommendations outage.',
      },
      {
        id: 'db-play',
        label: 'Playback DB',
        sublabel: 'Private NoSQL',
        kind: 'database',
        x: 685,
        y: 75,
        beginnerSummary: 'Only the Playback service accesses this NoSQL database for low-latency resume-timestamp reads.',
        failureNote: 'Playback DB has no contention from other services.',
      },
      {
        id: 'db-recs',
        label: 'Recs Store',
        sublabel: 'Private Vector/Cache',
        kind: 'database',
        x: 685,
        y: 175,
        beginnerSummary: 'Only the Recommendations service accesses this store.',
        failureNote: 'This store is unreachable while the Recommendations service is down, and no other service depends on it.',
      },
      {
        id: 'db-bill',
        label: 'Billing DB',
        sublabel: 'Private Postgres',
        kind: 'database',
        x: 685,
        y: 270,
        beginnerSummary: 'Only the Billing service accesses this strongly consistent SQL database.',
        failureNote: 'Billing DB stays isolated from video streaming traffic spikes.',
      },
    ],
    edges: [
      { from: 'client', to: 'gateway', label: 'HTTPS' },
      { from: 'gateway', to: 'playback', label: 'REST / gRPC' },
      { from: 'gateway', to: 'recs', label: 'Timeout 250ms', failsInFailureMode: true },
      { from: 'gateway', to: 'billing', label: 'REST' },
      { from: 'playback', to: 'db-play', label: 'Private' },
      { from: 'recs', to: 'db-recs', label: 'Private', failsInFailureMode: true },
      { from: 'billing', to: 'db-bill', label: 'Private' },
    ],
  },
  deepDiveConcepts: [
    {
      id: 'ms-sagas',
      badge: 'Distributed transactions',
      title: 'The Saga pattern and compensating actions',
      summary:
        'Each microservice owns its own database, so you cannot wrap Billing, Inventory, and Shipping inside one SQL transaction. Teams coordinate multi-service writes with Sagas instead.',
      bulletPoints: [
        'Each service commits its own local transaction and triggers the next step through events or a central orchestrator.',
        'If step 3 fails, for example when Shipping cannot fulfill an order, the Saga runs compensating actions in reverse to release inventory and issue a refund.',
      ],
      keyTakeaway:
        'Sagas trade instant ACID rollback for eventual consistency. Design explicit undo and refund steps for every multi-service workflow.',
      howToImplement: [
        {
          id: 'ms-durable-saga-state',
          label: 'Persist Saga state for crash-safe rollbacks',
          summary:
            'Do not rely on an in-memory `try/catch` to run refunds. Persist every Saga step in a `saga_runs` table or a durable workflow engine like Temporal or Step Functions so crashes still recover.',
          steps: [
            'Create a `saga_runs (id, state, charge_id, updated_at)` table before calling Step 1.',
            'Update `state` after each remote call, moving from `STARTED` to `CHARGED` to `COMPLETED`, or from `COMPENSATING` to `REFUNDED` on failure.',
            'Run a recovery job every minute to find sagas stuck in `CHARGED` or `COMPENSATING` for more than 2 minutes and enqueue an idempotent refund.',
          ],
          code: {
            filename: 'checkout-orchestrator/src/recoverStuckSagas.ts',
            snippet: `// Recovery worker catches crashes that happened right after charging
const stuck = await db.query(
  \`SELECT id, charge_id FROM saga_runs
   WHERE state IN ('CHARGED', 'COMPENSATING')
     AND updated_at < NOW() - INTERVAL '2 minutes' LIMIT 20\`
);
for (const saga of stuck) {
  await refundQueue.enqueue({ chargeId: saga.charge_id, idempotencyKey: \`\${saga.id}-refund\` });
}`,
          },
        },
      ],
    },
    {
      id: 'ms-cross-queries',
      badge: 'Querying across services',
      title: 'Combining data across separate databases with BFFs and read models',
      summary:
        'Without cross-service SQL JOINs, screens that combine data from multiple services, such as Order History, User Names, and Video Titles, require dedicated read patterns.',
      bulletPoints: [
        'A Backend-for-Frontend, or BFF, is an aggregation service tailored to a web or mobile UI that fetches from multiple services in parallel through batched endpoints.',
        'A local read model, often called CQRS, subscribes to domain events and keeps a denormalized read table optimized for fast search and filtering.',
      ],
      keyTakeaway:
        'Never replace a SQL JOIN with a `for` loop of individual HTTP calls. Use batch APIs, BFF composition, or event-synced read models instead.',
    },
    {
      id: 'ms-circuit-breaker',
      badge: 'Resilience patterns',
      title: 'Circuit breakers and bulkheads to stop cascading failures',
      summary:
        'When a downstream service hangs, timeouts alone still tie up threads on every incoming request. Circuit breakers and bulkheads stop one failing dependency from exhausting healthy services.',
      bulletPoints: [
        'A Circuit Breaker starts Closed for normal traffic, trips Open after repeated failures to return a fallback without calling the failed service, and enters Half-Open to send a few probe requests that test recovery.',
        'A Bulkhead gives each downstream dependency its own capped connection or concurrency pool so a slow Recommendations service cannot exhaust sockets needed by Playback.',
      ],
      keyTakeaway:
        'Failing fast with a cached fallback beats waiting 5 seconds for a timeout and gives a degraded downstream service time to recover.',
      howToImplement: [
        {
          id: 'ms-cb-opossum',
          label: 'Circuit breaker in Node.js',
          summary:
            'Wrap unreliable downstream calls in a library like `opossum` or `cockatiel` with a short timeout and a cached fallback.',
          steps: [
            'Set a per-call timeout such as `250ms`, a failure threshold such as 50 percent errors, and a cooldown `resetTimeout` such as `15_000ms`.',
            'Register a `.fallback()` handler that returns a cached response like `TRENDING_FALLBACK` whenever the breaker is open.',
            'Emit a metric and log entry on `open` and `close` events so your team gets alerted when a dependency degrades.',
          ],
          code: {
            filename: 'home-bff/src/clients/recsBreaker.ts',
            snippet: `import CircuitBreaker from 'opossum';

const recsBreaker = new CircuitBreaker(
  (userId: string) => fetchJsonWithTimeout(\`http://recs-svc/users/\${userId}/picks\`, 250),
  { timeout: 300, errorThresholdPercentage: 50, resetTimeout: 15_000 }
);
recsBreaker.fallback(() => TRENDING_FALLBACK);
recsBreaker.on('open', () => logger.warn('recs-svc breaker OPEN — serving fallback'));`,
          },
        },
        {
          id: 'ms-bulkhead-pool',
          label: 'Bulkhead capped concurrency pool',
          summary:
            'Give each downstream dependency its own connection or concurrency cap so one slow service cannot exhaust all sockets for healthy services.',
          steps: [
            'Create a separate HTTP connection pool, such as `undici.Pool` with `connections: 20`, or a concurrency limiter like `p-limit(20)` for each downstream service.',
            'When `recs-svc` fills its 20-request bulkhead, reject or fall back on the 21st call while `playback-svc` keeps its dedicated 100-connection pool available.',
          ],
          code: {
            filename: 'home-bff/src/clients/bulkheads.ts',
            snippet: `import { Pool } from 'undici';

export const playbackPool = new Pool('http://playback-svc', { connections: 100 });
export const recsPool = new Pool('http://recs-svc', { connections: 20 }); // isolated cap!`,
          },
        },
      ],
    },
    {
      id: 'ms-api-versioning',
      badge: 'Independent deploys',
      title: 'API versioning and backward-compatible contracts',
      summary:
        'Microservices must deploy in any order without a coordinated release window. That works only when internal APIs evolve without breaking existing callers.',
      bulletPoints: [
        'Keep JSON schema changes additive by adding new optional fields instead of renaming or deleting live fields.',
        'Use the Tolerant Reader pattern to ignore unknown fields, and pair OpenAPI schemas with consumer-driven contract tests in CI.',
      ],
      keyTakeaway:
        'Treat every internal service API like a public API. Roll out breaking changes with a versioned endpoint and a deprecation window.',
    },
    {
      id: 'ms-protocols',
      badge: 'Communication protocols',
      title: 'Comparing REST, gRPC, and GraphQL',
      summary:
        'Microservices do not all have to speak REST and JSON. Choose the protocol that fits the caller and the latency budget.',
      bulletPoints: [
        'REST over HTTP with JSON works well for public APIs, browser clients, and simple internal services because tooling and HTTP caching are universal.',
        'gRPC with Protobuf fits high-throughput internal service-to-service hops because it provides binary serialization, generated types, streaming, and built-in deadline propagation.',
        'GraphQL works well as a BFF layer that aggregates multiple microservices for web and mobile clients, though teams must guard against N+1 resolver storms, missing HTTP GET caching, and deep nested queries.',
      ],
      keyTakeaway:
        'Use REST or a GraphQL BFF at the public edge, and use gRPC internally when typed contracts and low-latency binary calls matter.',
      howToImplement: [
        {
          id: 'ms-gql-dataloader',
          label: 'Fix GraphQL N+1 with DataLoader',
          summary:
            'Create a fresh `DataLoader` per incoming GraphQL request to batch field resolver lookups into one batch call.',
          steps: [
            'Instantiate `new DataLoader(batchFn)` inside the GraphQL `context` factory for each request. Never share one DataLoader globally because cached entries will leak across users.',
            'Inside field resolvers such as `Invoice.user`, call `ctx.userLoader.load(invoice.userId)`.',
            'DataLoader waits one event-loop tick, deduplicates IDs, and sends one `POST /users/batch` request.',
          ],
          code: {
            filename: 'graphql-bff/src/context.ts',
            snippet: `import DataLoader from 'dataloader';

export function createContext() {
  return {
    userLoader: new DataLoader(async (ids: readonly string[]) => {
      const users = await postJsonWithTimeout('http://users-svc/users/batch', { ids }, 300);
      const byId = new Map(users.map((u) => [u.id, u]));
      return ids.map((id) => byId.get(id) ?? null); // MUST preserve input order!
    }),
  };
}`,
          },
          watchOut:
            'Return results in the exact order and length of the input `ids` array, or DataLoader will attach User A\'s data to User B\'s invoice.',
        },
        {
          id: 'ms-gql-depth-caching',
          label: 'Fix GraphQL depth DoS and GET caching',
          summary:
            'Block deeply nested queries with depth and complexity caps, and enable CDN caching with Persisted Queries over HTTP GET.',
          steps: [
            'Add a query depth limit, such as `graphql-depth-limit` with max depth `5`, and a complexity budget so callers cannot send `{ user { friends { friends { ... } } } }`.',
            'Enable **Persisted Queries** so clients send a SHA-256 query hash via HTTP `GET /graphql?extensions=...` instead of a large `POST` body. CDNs can then cache public read responses.',
            'In production, enforce a persisted-query allowlist so clients can run only pre-approved queries.',
          ],
          code: {
            filename: 'graphql-bff/src/server.ts',
            snippet: `import depthLimit from 'graphql-depth-limit';

const server = new ApolloServer({
  typeDefs,
  resolvers,
  validationRules: [depthLimit(5)], // blocks deeply nested DoS queries
  persistedQueries: { ttl: 900 },   // enables cacheable GET requests by query hash
});`,
          },
        },
      ],
    },
    {
      id: 'ms-service-discovery-mesh',
      badge: 'Infrastructure reality',
      title: 'Load balancers, service discovery, and service meshes',
      summary:
        'In a dynamic container cluster where IP addresses change on every deploy, services need reliable routing, health checks, and encrypted service-to-service traffic.',
      bulletPoints: [
        'L4 load balancers route raw TCP packets with low overhead, while L7 load balancers inspect HTTP paths, headers, and JWTs to route `/billing/*` separately from `/playback/*`.',
        'Service discovery platforms like Kubernetes DNS let callers target stable hostnames such as `http://billing-svc` that resolve only to pods passing readiness health checks.',
        'A service mesh such as Envoy or Istio injects sidecar proxies for automatic mTLS, tracing, and retries. It pays off at 40 or more services, but adds unnecessary operational overhead for small clusters.',
      ],
      keyTakeaway:
        'Start with platform DNS service discovery and an L7 API Gateway. Adopt a service mesh only when managing dozens of polyglot services justifies the operational overhead.',
    },
    {
      id: 'ms-availability-boundaries',
      badge: 'Availability and boundaries',
      title: 'Compounding availability math and avoiding nano-services',
      summary:
        'Splitting services too finely, such as one service per database table, creates long synchronous call chains that reduce uptime below a monolith.',
      bulletPoints: [
        'If an endpoint synchronously calls 5 microservices that are each 99.9 percent available, combined availability drops to 99.9 percent to the fifth power, or about 99.5 percent. That equals about 3.6 hours of downtime per month instead of 43 minutes.',
        'Align services with autonomous teams and complete business capabilities like Checkout or Playback rather than small entity CRUD wrappers such as `users-svc` and `addresses-svc`.',
      ],
      keyTakeaway:
        'Keep synchronous call chains to 1 or 2 hops, fall back on non-critical calls, and size services around team boundaries.',
    },
  ],
  codeComparisons: [
    {
      id: 'ms-shared-db',
      title: 'Shared database coupling versus database-per-service',
      subtitle: 'Microservices that share one database lose independent deployments.',
      context:
        'StreamFlix\'s Playback Service checks whether a viewer\'s subscription tier allows 4K UHD streaming.',
      problemTitle: 'Playback querying Billing\'s database directly',
      problemFile: 'playback-service/src/checkAccess.ts',
      problemCode: `import { sharedPostgres } from '@streamflix/shared-db';

export async function canStream4K(userId: string): Promise<boolean> {
  // Reaches straight into Billing's private tables over a shared DB!
  const row = await sharedPostgres.queryOne(
    \`SELECT p.allows_4k, s.status
     FROM billing.subscriptions s
     JOIN billing.plans p ON p.id = s.plan_id
     WHERE s.user_id = $1\`,
    [userId]
  );

  return row?.status === 'active' && Boolean(row?.allows_4k);
}`,
      refactoredTitle: 'Local read cache synced through Billing API or events',
      refactoredFile: 'playback-service/src/checkAccess.ts',
      refactoredCode: `import { entitlementCache } from './db/entitlementCache';
import { billingClient } from './clients/billingClient';

export async function canStream4K(userId: string): Promise<boolean> {
  // 1. Fast check against Playback's OWN local entitlement cache
  const cached = await entitlementCache.get(userId);
  if (cached) return cached.maxQuality === '4K';

  // 2. Cache miss: call Billing's versioned HTTP API (not its DB)
  const entitlement = await billingClient.getEntitlement(userId, {
    timeoutMs: 400,
  });

  await entitlementCache.set(userId, entitlement, { ttlSeconds: 300 });
  return entitlement.maxQuality === '4K';
}`,
      annotations: [
        {
          id: 'ms-1-shared-db',
          label: '1. Shared database coupling',
          problemLines: [1, 11],
          refactoredLines: [1, 7],
          severity: 'high',
          problemExplanation:
            'Playback and Billing share one database connection and schema. If Billing migrates `plans` or runs heavy renewal jobs, Playback degrades at Friday peak and behaves like a distributed monolith.',
          refactoredExplanation:
            'Playback owns its own local entitlement cache updated through Billing events or a short TTL. Billing can change its internal database schema without affecting Playback.',
        },
        {
          id: 'ms-1-api-contract',
          label: '2. Versioned API boundary',
          problemLines: [13, 13],
          refactoredLines: [9, 15],
          severity: 'medium',
          problemExplanation:
            'Playback inspects raw billing columns with `status === active` and `allows_4k`, which leaks Billing business logic into another service.',
          refactoredExplanation:
            'On a cache miss, Playback calls Billing\'s versioned `getEntitlement` HTTP endpoint with a 400ms timeout and caches the result locally.',
        },
      ],
    },
    {
      id: 'ms-cascading-failure',
      title: 'Cascading synchronous failures versus timeouts and fallbacks',
      subtitle: 'In distributed systems, every network call will eventually hang or fail.',
      context:
        'The StreamFlix home screen aggregates Continue Watching from Playback and Personalized Picks from Recommendations.',
      problemTitle: 'Unbounded awaits where one slow service breaks the page',
      problemFile: 'home-bff/src/getHomeFeed.ts',
      problemCode: `export async function getHomeFeed(userId: string) {
  // Sequential awaits with NO timeouts!
  const continueWatching = await fetch(
    \`http://playback-svc/users/\${userId}/watching\`
  ).then((r) => r.json());

  // If Recs hangs for 30s or returns 500, the whole Home page fails
  const recommended = await fetch(
    \`http://recs-svc/users/\${userId}/picks\`
  ).then((r) => r.json());

  return { continueWatching, recommended };
}`,
      refactoredTitle: 'Parallel calls with AbortSignal timeouts and a fallback',
      refactoredFile: 'home-bff/src/getHomeFeed.ts',
      refactoredCode: `import { fetchJsonWithTimeout } from './http';
import { TRENDING_FALLBACK } from './fallbacks';

export async function getHomeFeed(userId: string) {
  // Run independent calls in parallel with strict per-call budgets
  const [watchingResult, recsResult] = await Promise.allSettled([
    fetchJsonWithTimeout(\`http://playback-svc/users/\${userId}/watching\`, 300),
    fetchJsonWithTimeout(\`http://recs-svc/users/\${userId}/picks\`, 250),
  ]);

  const continueWatching =
    watchingResult.status === 'fulfilled' ? watchingResult.value : [];

  // Degrade gracefully instead of showing an error screen!
  const recommended =
    recsResult.status === 'fulfilled' ? recsResult.value : TRENDING_FALLBACK;

  return { continueWatching, recommended, degraded: recsResult.status === 'rejected' };
}`,
      annotations: [
        {
          id: 'ms-2-timeouts',
          label: '1. Missing timeouts and sequential waits',
          problemLines: [2, 10],
          refactoredLines: [5, 9],
          severity: 'high',
          problemExplanation:
            'Default `fetch()` calls can hang for minutes when a downstream service is overloaded. Waiting sequentially also adds both latencies together and ties up server sockets until the gateway runs out of capacity.',
          refactoredExplanation:
            '`Promise.allSettled` runs both requests in parallel with 300ms and 250ms timeouts. Response p95 latency stays bounded and predictable.',
        },
        {
          id: 'ms-2-fallback',
          label: '2. Missing fault isolation and fallback',
          problemLines: [7, 12],
          refactoredLines: [14, 18],
          severity: 'high',
          problemExplanation:
            'Recommendations is an optional row, yet an unhandled error there returns HTTP 500 for the entire Home page and prevents users from starting playback.',
          refactoredExplanation:
            'If Recommendations fails or times out, the feed substitutes `TRENDING_FALLBACK` and sets `degraded: true` for monitoring.',
        },
      ],
      howToImplement: [
        {
          id: 'ms-fetch-timeout-helper',
          label: 'Build fetchJsonWithTimeout()',
          summary:
            'Use Node.js\'s built-in `AbortSignal.timeout(ms)` so hung sockets abort without manual `setTimeout` timers.',
          steps: [
            'Pass `signal: AbortSignal.timeout(timeoutMs)` directly into `fetch()`.',
            'Check `resp.ok` on every call because `fetch()` does not reject on HTTP 500 or 503 responses by default.',
            'Forward `x-request-id` so downstream service logs correlate back to this BFF request.',
          ],
          code: {
            filename: 'home-bff/src/http.ts',
            snippet: `export async function fetchJsonWithTimeout<T>(url: string, timeoutMs: number): Promise<T> {
  const resp = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
  if (!resp.ok) {
    throw new Error(\`Upstream \${url} failed with HTTP \${resp.status}\`);
  }
  return resp.json() as Promise<T>;
}`,
          },
        },
      ],
    },
    {
      id: 'ms-n-plus-one-bff',
      title: 'N+1 network calls versus batched BFF composition',
      subtitle: 'Replacing a SQL JOIN with a loop of HTTP calls increases latency and overloads downstream services.',
      context:
        'StreamFlix\'s Support BFF lists the 50 most recent billing invoices along with each subscriber\'s display name from the Users service.',
      problemTitle: 'Fetching user details one by one in a 50-request loop',
      problemFile: 'support-bff/src/getRecentInvoices.ts',
      problemCode: `export async function getRecentInvoicesWithUsers() {
  const invoices = await fetch('http://billing-svc/invoices?limit=50').then((r) => r.json());

  // N+1 Network Call Anti-Pattern: 50 separate HTTP round-trips!
  const enriched = [];
  for (const inv of invoices) {
    const user = await fetch(\`http://users-svc/users/\${inv.userId}\`).then((r) => r.json());
    enriched.push({ ...inv, userName: user.name });
  }

  return enriched;
}`,
      refactoredTitle: 'Single batched lookup inside the BFF with timeouts',
      refactoredFile: 'support-bff/src/getRecentInvoices.ts',
      refactoredCode: `export async function getRecentInvoicesWithUsers() {
  const invoices = await fetchJsonWithTimeout('http://billing-svc/invoices?limit=50', 300);
  const uniqueUserIds = [...new Set(invoices.map((i) => i.userId))];

  // 1 batched HTTP call instead of 50 sequential round-trips!
  const users = await postJsonWithTimeout('http://users-svc/users/batch', {
    ids: uniqueUserIds,
  }, 300);
  const byId = new Map(users.map((u) => [u.id, u]));

  return invoices.map((i) => ({ ...i, userName: byId.get(i.userId)?.name ?? 'Unknown' }));
}`,
      annotations: [
        {
          id: 'ms-3-n-plus-one',
          label: '1. N+1 network call storm',
          problemLines: [4, 9],
          refactoredLines: [5, 9],
          severity: 'high',
          problemExplanation:
            'At 20ms per internal HTTP hop, 50 sequential calls add more than 1,000ms of latency and multiply traffic on `users-svc` by 50 for one page load.',
          refactoredExplanation:
            'One deduplicated `POST /users/batch` request resolves all 50 user names in one 20ms round-trip and joins them in memory with a `Map`.',
        },
        {
          id: 'ms-3-dedupe',
          label: '2. Deduplicate IDs and bound latency',
          problemLines: [1, 2],
          refactoredLines: [2, 3],
          severity: 'medium',
          problemExplanation:
            'If one customer appears on 10 of those 50 invoices, the loop fetches the same user profile 10 times with no timeout.',
          refactoredExplanation:
            'Deduplicating IDs with `Set` shrinks the request payload, and a 300ms timeout keeps the BFF from hanging.',
        },
      ],
    },
    {
      id: 'ms-http-idempotency-saga',
      title: 'Unsafe retries and stranded charges versus idempotency keys and Saga undo',
      subtitle: 'Mutating multi-service HTTP flows require client Idempotency-Keys and compensating undo steps.',
      context:
        'A StreamFlix viewer purchases a live Pay-Per-View bundle on unstable train Wi-Fi. The checkout orchestrator charges Billing and then unlocks the stream in Playback.',
      problemTitle: 'Missing Idempotency-Key and no compensating refund on failure',
      problemFile: 'checkout-orchestrator/src/purchaseBundle.ts',
      problemCode: `export async function purchaseBundle(userId: string, bundleId: string) {
  // No Idempotency-Key: flaky Wi-Fi retry charges the card twice!
  const payment = await fetchJsonWithTimeout('http://billing-svc/charges', 500, {
    method: 'POST',
    body: { userId, bundleId },
  });

  // If entitlement activation fails below, the user's money is stranded!
  await fetchJsonWithTimeout('http://playback-svc/entitlements', 500, {
    method: 'POST',
    body: { userId, bundleId },
  });
  return { chargeId: payment.id };
}`,
      refactoredTitle: 'Idempotency-Key with durable Saga step and refund',
      refactoredFile: 'checkout-orchestrator/src/purchaseBundle.ts',
      refactoredCode: `export async function purchaseBundle(userId: string, bundleId: string, idemKey: string) {
  // 1. Forward client Idempotency-Key so retries never double-charge
  const payment = await postWithRetry('http://billing-svc/charges', {
    headers: { 'Idempotency-Key': idemKey },
    body: { userId, bundleId },
    timeoutMs: 500,
    backoffWithJitter: true,
  });
  // Persist saga step so a crash mid-flight still triggers recovery
  await sagaStore.recordStep(idemKey, 'CHARGED', { chargeId: payment.id });

  try {
    await postWithRetry('http://playback-svc/entitlements', {
      headers: { 'Idempotency-Key': \`\${idemKey}-entitle\` },
      body: { userId, bundleId },
      timeoutMs: 500,
    });
    await sagaStore.recordStep(idemKey, 'COMPLETED');
    return { chargeId: payment.id, status: 'completed' };
  } catch (err) {
    // 2. Durable Saga undo: enqueue idempotent refund (recovery worker catches crashes too)
    await sagaStore.enqueueCompensation(idemKey, { chargeId: payment.id });
    throw err;
  }
}`,
      annotations: [
        {
          id: 'ms-4-idempotency',
          label: '1. Duplicate HTTP charge on retry',
          problemLines: [2, 6],
          refactoredLines: [2, 8],
          severity: 'high',
          problemExplanation:
            'If the mobile app times out and retries `POST /purchase`, Billing receives a second `POST /charges` request and bills the viewer twice.',
          refactoredExplanation:
            'A client-generated `Idempotency-Key` header lets Billing cache and replay the original charge result on retries. Jittered backoff spreads retries out so they do not form a retry storm.',
        },
        {
          id: 'ms-4-saga-undo',
          label: '2. Missing durable Saga compensation',
          problemLines: [8, 13],
          refactoredLines: [9, 24],
          severity: 'high',
          problemExplanation:
            'Billing and Playback own separate databases, so there is no shared SQL rollback. If `playback-svc` returns 503 or this orchestrator crashes mid-flight, the viewer pays for a match they cannot watch.',
          refactoredExplanation:
            'Persisting the `CHARGED` step in `sagaStore` and enqueueing a durable, idempotent refund ensures Step 1 is reversed even if this process crashes before `catch` runs.',
        },
      ],
      howToImplement: [
        {
          id: 'ms-post-with-retry',
          label: 'Build postWithRetry() safely',
          summary:
            'Retry only transient failures such as network errors, 429, 502, 503, and 504 with exponential backoff and full jitter. Never retry 4xx validation or card-declined errors.',
          steps: [
            'Require an `Idempotency-Key` before retrying any `POST` mutation.',
            'Stop on `400`, `401`, `403`, `404`, or `422` responses because retrying permanent client errors wastes capacity and adds latency.',
            'Compute `delay = Math.random() * Math.min(maxMs, baseMs * 2 ** attempt)` so failing callers spread out instead of retrying at the same millisecond.',
          ],
          code: {
            filename: 'checkout-orchestrator/src/httpRetry.ts',
            snippet: `export async function postWithRetry(
  url: string,
  opts: { headers: Record<string, string>; body: unknown; timeoutMs: number }
) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const resp = await fetch(url, {
      method: 'POST', headers: { 'content-type': 'application/json', ...opts.headers },
      body: JSON.stringify(opts.body), signal: AbortSignal.timeout(opts.timeoutMs),
    });
    if (resp.ok) return resp.json();
    if (resp.status < 500 && resp.status !== 429) throw new Error(\`Permanent \${resp.status}\`);
    await new Promise((r) => setTimeout(r, Math.random() * Math.min(2000, 100 * 2 ** attempt)));
  }
  throw new Error('Exhausted retries');
}`,
          },
        },
      ],
    },
  ],
  bestPractices: [
    {
      title: 'Give each service its own database',
      detail:
        'Each service owns its data store. Share data across boundaries through APIs or asynchronous events, never through cross-service SQL queries.',
    },
    {
      title: 'Set timeouts, backoff retries, and fallbacks on every call',
      detail:
        'Treat every internal HTTP or gRPC call as an unreliable network hop that can hang, drop packets, or return 503.',
    },
    {
      title: 'Use batch APIs, BFFs, or read models for cross-service views',
      detail:
        'Aggregate data across services with batched lookups or event-synced read projections instead of per-item request loops.',
    },
    {
      title: 'Add distributed tracing with correlation IDs from day one',
      detail:
        'Pass an `x-request-id` or OpenTelemetry trace ID through every hop so you can trace one request across 5 services.',
    },
    {
      title: 'Treat internal APIs like public contracts',
      detail:
        'Validate payloads at service boundaries, keep JSON schema changes additive, and run contract tests so teams can deploy in any order.',
    },
    {
      title: 'Enforce client idempotency keys on mutating HTTP endpoints',
      detail:
        'Accept an `Idempotency-Key` header on `POST` writes such as charges, orders, and bookings. Make Saga compensating actions idempotent as well so retries never double-bill or double-refund.',
    },
  ],
  pitfalls: [
    {
      title: 'The distributed monolith',
      symptom: 'Shipping one small feature requires coordinating deploys across 4 services in a specific order.',
      fix: 'Use backward-compatible API versioning, remove shared databases, and merge tightly coupled services back together.',
    },
    {
      title: 'Entity-driven nano-services',
      symptom: 'Splitting by database table, such as `users-svc`, `addresses-svc`, and `phones-svc`, creates 6-hop synchronous call chains and lowers combined availability.',
      fix: 'Group related data around business capabilities, known as Bounded Contexts, and team ownership.',
    },
    {
      title: 'N+1 network calls',
      symptom: 'A dashboard endpoint takes 3 seconds because it fetches 40 records and loops over another service\'s `GET /:id` endpoint.',
      fix: 'Expose batch endpoints like `POST /batch`, use a BFF aggregator, or maintain a local event-synced read model.',
    },
    {
      title: 'Shared business-logic NPM packages',
      symptom: 'Publishing an internal `@company/core-logic` package used by 10 services forces all 10 services to bump versions, rebuild, and redeploy together on every rule change.',
      fix: 'Limit shared libraries to small, stable infrastructure helpers like logging and auth parsing, and duplicate small domain helpers instead of coupling deploys.',
    },
    {
      title: 'Microservices at a 3-person startup',
      symptom: 'A small team spends more time debugging Docker, CORS, Kubernetes, and broken local environments than building product features.',
      fix: 'Start with a Modular Monolith and extract individual services only when team size or scaling profiles require it.',
    },
    {
      title: 'Retry storms',
      symptom: 'A degraded service receives 10 times more traffic because upstream services retry failed calls in tight loops.',
      fix: 'Use exponential backoff with jitter and wrap failing dependencies in a Circuit Breaker.',
      howToImplement: {
        id: 'ms-retry-jitter-formula',
        label: 'Exponential backoff with full jitter',
        summary:
          'Randomize retry delays so 500 failed requests do not synchronize and hit a recovering service on the same millisecond.',
        steps: [
          'Cap retries at 2 or 3 attempts on synchronous HTTP requests.',
          'Compute `Math.random() * Math.min(maxDelayMs, baseMs * 2 ** attempt)` for full jitter.',
          'Retry only `502`, `503`, `504`, `429`, and network timeouts. Never retry `400`, `401`, `403`, or `404`.',
        ],
        code: {
          filename: 'shared/backoff.ts',
          snippet: `export function fullJitterDelayMs(attempt: number, baseMs = 100, maxMs = 2000) {
  const cap = Math.min(maxMs, baseMs * 2 ** attempt);
  return Math.floor(Math.random() * cap);
}`,
        },
      },
    },
    {
      title: 'Missing deadline propagation',
      symptom: 'Service A times out after 500ms and returns an error to the user, while Service B and Service C keep running a 10-second query that nobody will read.',
      fix: 'Pass the remaining deadline budget via `x-deadline-ms` or a gRPC deadline down every hop and cancel work once the budget expires.',
      howToImplement: {
        id: 'ms-deadline-prop',
        label: 'Propagate the remaining timeout budget',
        summary:
          'Pass remaining milliseconds rather than wall-clock timestamps, which can suffer from clock skew, down each hop and cancel downstream HTTP and SQL work once the budget expires.',
        steps: [
          'At the edge or BFF, start with a total budget such as `500ms` and record `startedAt = performance.now()`.',
          'Before calling Service C, compute `remaining = budgetMs - (performance.now() - startedAt)`. If `remaining <= 20`, abort without making the call.',
          'Forward `x-timeout-ms: remaining` to `AbortSignal.timeout(remaining)` and set PostgreSQL `SET LOCAL statement_timeout` so DB work stops as well.',
        ],
        code: {
          filename: 'service-b/src/callDownstream.ts',
          snippet: `export async function callServiceC(reqBudgetMs: number, startedAt: number) {
  const remaining = Math.floor(reqBudgetMs - (performance.now() - startedAt));
  if (remaining <= 20) throw new Error('Deadline expired before calling Service C');

  return fetch('http://service-c/query', {
    headers: { 'x-timeout-ms': String(remaining) },
    signal: AbortSignal.timeout(remaining),
  });
}`,
        },
      },
    },
  ],
  miniChecks: [
    {
      id: 'ms-check-1',
      prompt:
        'A growing media company has 60 engineers split into Video Encoding with GPU workloads, Search, and User Billing teams who want to deploy independently.',
      isGoodFit: true,
      explanation:
        'Independent teams and distinct hardware profiles, such as GPU video encoding alongside standard web APIs, are clear reasons to adopt Microservices.',
    },
    {
      id: 'ms-check-2',
      prompt:
        'Two college friends are launching a weekend event-ticketing prototype and have never used Docker or Kubernetes before.',
      isGoodFit: false,
      betterAlternative: 'modular-monolith',
      explanation:
        'Managing multiple repositories, network failures, and distributed deployments will stall a 2-person team. A Modular Monolith, or Serverless for spiky endpoints, lets them ship faster.',
    },
  ],
  practiceProjects: [
    {
      id: 'proj-ms-bookstore',
      architectureId: 'microservices',
      title: 'Mini bookstore backend with two services and a gateway',
      difficulty: 'starter',
      estimatedTime: '3 to 5 hours',
      summary:
        'Build two independent TypeScript services, `catalog-service` and `orders-service`, each with its own SQLite database, behind a Node API Gateway.',
      suggestedStack: ['Node.js and TypeScript', 'Fastify or Express', 'Two separate SQLite DBs', 'Docker Compose'],
      folderStructure: `mini-bookstore/
├── gateway/             (port 3000: routes + timeouts)
├── catalog-service/     (port 3001 + catalog.db)
├── orders-service/      (port 3002 + orders.db)
└── docker-compose.yml`,
      milestones: [
        {
          id: 'ms-p1-m1',
          title: 'Build Catalog Service with its own database',
          detail: 'Expose `GET /books` and `GET /books/:id` backed only by `catalog.db`.',
        },
        {
          id: 'ms-p1-m2',
          title: 'Build Orders Service calling Catalog over HTTP',
          detail: 'When creating an order, verify the book price through `catalog-service` with an `AbortSignal.timeout(500)` call.',
        },
        {
          id: 'ms-p1-m3',
          title: 'Test fault isolation by stopping Catalog Service',
          detail: 'Confirm `orders-service` still lists existing orders while new orders return an HTTP 503 fallback.',
        },
        {
          id: 'ms-p1-m4',
          title: 'Retry POST /orders with an Idempotency-Key',
          detail: 'Send the same `POST /orders` request twice with the same `Idempotency-Key` header. Verify that only one order is created and both requests share an `x-request-id` trace log.',
        },
      ],
      architectureRules: [
        'Keep `orders-service` from opening `catalog.db` and communicate only over HTTP.',
        'Propagate an `x-request-id` header from the Gateway to both services and log it on every request.',
      ],
      starterHints: [
        {
          id: 'ms-p1-hint-idem',
          label: 'Server-side idempotency table in SQLite',
          summary:
            'Store `idempotency_key TEXT UNIQUE` on the `orders` table or a dedicated table so duplicate `POST /orders` calls return the original order.',
          steps: [
            'Read `const key = req.headers["idempotency-key"]` and reject missing keys on `POST /orders` with `400`.',
            'Run `INSERT INTO orders (id, idempotency_key, ...) VALUES (...) ON CONFLICT(idempotency_key) DO NOTHING` and fetch the existing row when `changes === 0`.',
          ],
        },
        {
          id: 'ms-p1-hint-trace',
          label: 'Forwarding x-request-id',
          summary:
            'In the Gateway, generate `req.headers["x-request-id"] ?? crypto.randomUUID()` and pass it inside `fetch(..., { headers: { "x-request-id": id } })`.',
          steps: [
            'Echo `x-request-id` on the HTTP response header so curl and browser logs display it.',
            'Include `{ service, requestId, status }` in every `console.log(JSON.stringify(...))` line.',
          ],
        },
      ],
    },
    {
      id: 'proj-ms-url-shortener',
      architectureId: 'microservices',
      title: 'URL shortener with separate click analytics',
      difficulty: 'stretch',
      estimatedTime: '1 weekend',
      summary:
        'Separate low-latency link redirects in `redirect-service` from click reporting in `analytics-service` so analytics downtime never breaks links.',
      suggestedStack: ['Node.js and TypeScript', 'Redis and SQLite or PostgreSQL', 'Docker Compose', 'OpenTelemetry or Request IDs'],
      folderStructure: `shortlink-microservices/
├── api-gateway/         (rate limiting + routing)
├── redirect-service/    (fast slug lookup + redirect)
├── analytics-service/   (click aggregation + stats API)
└── docker-compose.yml`,
      milestones: [
        {
          id: 'ms-p2-m1',
          title: 'Implement Redirect Service for low-latency lookups',
          detail: 'Support creating short URLs and redirecting `GET /:slug` in under 20ms using its own data store.',
        },
        {
          id: 'ms-p2-m2',
          title: 'Build a separate Analytics Service with its own DB',
          detail: 'Accept click events on `POST /clicks` and expose `GET /stats/:slug` showing counts by referrer and day.',
        },
        {
          id: 'ms-p2-m3',
          title: 'Make click tracking non-blocking on failure',
          detail: 'If `analytics-service` is stopped or slow, `redirect-service` must still redirect the user without waiting.',
        },
        {
          id: 'ms-p2-m4',
          title: 'Inject 2 seconds of Analytics lag and measure p95 redirect latency',
          detail: 'Add a 2,000ms delay inside `analytics-service` and verify `redirect-service` stays under 25ms p95 with circuit-breaker and timeout logs.',
        },
      ],
      architectureRules: [
        'Run each service in its own process or container with independent `package.json` dependencies.',
        'Add a 2-second delay in `analytics-service` and confirm `redirect-service` latency does not increase.',
      ],
      starterHints: [
        {
          id: 'ms-p2-hint-cb',
          label: 'Non-blocking click tracking and mini circuit breaker',
          summary:
            'Send the `302` redirect first, then track clicks with a 150ms timeout and a failure counter that pauses outbound calls for 15 seconds after 3 timeouts.',
          steps: [
            'Send `res.redirect(302, targetUrl)` before awaiting analytics, or run `trackClick(slug).catch(...)` off the critical path.',
            'Track `consecutiveFails` and `openUntil`. Skip `fetch()` while `Date.now() < openUntil` and log `breaker_open`.',
          ],
          code: {
            filename: 'redirect-service/src/trackClick.ts',
            snippet: `let fails = 0, openUntil = 0;
export async function trackClick(slug: string) {
  if (Date.now() < openUntil) {
    console.log(JSON.stringify({ event: 'analytics_breaker_open', slug }));
    return;
  }
  try {
    await fetch('http://localhost:3002/clicks', {
      method: 'POST', body: JSON.stringify({ slug }), signal: AbortSignal.timeout(150),
    });
    fails = 0;
  } catch {
    if (++fails >= 3) openUntil = Date.now() + 15_000;
  }
}`,
          },
        },
      ],
    },
  ],
  comparisonProfile: {
    idealTeamSize: '30 to 500+ engineers',
    deploymentUnit: 'Many independent service containers',
    scalingStyle: 'Scale hot services independently',
    opsComplexity: 'High',
    devVelocityEarly: 'Low',
    faultIsolation: 'Very High',
    costAtIdle: 'Fixed (High)',
    dataConsistency: 'Eventual',
    typicalDatastore: 'Polyglot per service, including PostgreSQL, NoSQL, Redis, and Search',
    bestFor: 'Large multi-team organizations, independent scaling profiles, and fault isolation',
  },
};
