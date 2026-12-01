import type { FoundationBlock } from '../types/course';

export const FOUNDATION_BLOCKS: FoundationBlock[] = [
  {
    id: 'client-http',
    name: 'Client, Server & Sync HTTP',
    icon: 'globe',
    oneLiner: 'A browser or mobile app sends a request and waits for the backend to reply.',
    realWorldAnalogy:
      'You order at a coffee counter and stand there until the barista hands you your cup.',
    howItWorks:
      'Synchronous HTTP with REST and JSON is predictable and easy to debug. At production scale, validate request payloads at the API edge and cap list page sizes with cursor pagination instead of slow `OFFSET 100000` queries. Accept an `Idempotency-Key` header on mutating `POST` requests such as checkout so mobile retries never charge a customer twice.',
    beginnerWatchOut:
      'Running slow work such as PDF generation or video resizing synchronously inside an HTTP request causes timeouts. Retrying a `POST` request without an `Idempotency-Key` creates duplicate orders.',
    relevantArchitectures: ['modular-monolith', 'microservices', 'serverless'],
    howToImplement: [
      {
        id: 'http-server-idempotency',
        label: 'Server-Side Idempotency-Key',
        summary:
          'Store each client-generated `Idempotency-Key` in your database so retried `POST` requests replay the saved result instead of running twice.',
        steps: [
          'Create an `idempotency_keys` table with a `UNIQUE (user_id, key)` constraint, a `status` column set to `IN_PROGRESS` or `DONE`, and a `response_json` column.',
          'At request start, insert the key with `ON CONFLICT DO NOTHING`. If a row already exists with status `DONE`, return the saved JSON.',
          'If an identical key is still `IN_PROGRESS`, return `409 Conflict` so the client retries shortly. Once the mutation finishes, save the response and expire old keys after 24 hours.',
        ],
        code: {
          filename: 'src/middleware/idempotency.ts',
          snippet: `// 1. Atomically claim the key (UNIQUE on user_id + idem_key)
const claimed = await db.queryOne(
  \`INSERT INTO idempotency_keys (user_id, idem_key, status)
   VALUES ($1, $2, 'IN_PROGRESS')
   ON CONFLICT (user_id, idem_key) DO NOTHING RETURNING idem_key\`,
  [userId, idemKey]
);

if (!claimed) {
  const existing = await db.getIdempotencyRecord(userId, idemKey);
  if (existing.status === 'DONE') return res.status(existing.http_status).json(existing.body);
  return res.status(409).json({ error: 'Request already in progress, retry shortly' });
}

// 2. Run mutation once, then persist response_body + status = 'DONE'`,
        },
        watchOut:
          'Hash the request body and reject reuse if a client sends the same `Idempotency-Key` with a different payload. That check stops accidental replays across different orders.',
      },
      {
        id: 'http-cursor-pagination',
        label: 'Cursor Pagination',
        summary:
          'Replace slow `OFFSET` queries with a composite `(created_at, id)` cursor so page 500 runs as fast as page 1.',
        steps: [
          'Include a unique `id` tie-breaker column alongside `created_at` so rows created in the same millisecond are never skipped or duplicated.',
          'Fetch `limit + 1` rows. If the database returns that extra row, encode the last returned item as Base64 JSON in `nextCursor`.',
          'Enforce a server-side cap, for example `Math.min(reqLimit, 100)`, on every list endpoint.',
        ],
        code: {
          filename: 'src/repos/listTasks.sql',
          snippet: `SELECT id, title, created_at
FROM tasks
WHERE org_id = $1
  AND (created_at, id) < ($2, $3) -- composite cursor from previous page
ORDER BY created_at DESC, id DESC
LIMIT 51; -- request 50 + 1 to check if another page exists`,
        },
      },
    ],
  },
  {
    id: 'api-gateway',
    name: 'API Gateway',
    icon: 'shield',
    oneLiner: 'An API Gateway is a single entry point that routes requests, checks auth tokens, and enforces rate limits.',
    realWorldAnalogy:
      'A hotel concierge checks your keycard and directs you to the right elevator so you do not have to memorize floor layouts.',
    howItWorks:
      'Instead of connecting frontend apps directly to 12 internal services or 30 functions, an API Gateway exposes one URL. It validates JWTs, enforces rate limits, and forwards each request to the right backend target.',
    beginnerWatchOut:
      'Do not put business logic inside your API Gateway. Limit it to routing, authentication, and rate limiting.',
    relevantArchitectures: ['microservices', 'serverless'],
  },
  {
    id: 'databases',
    name: 'Databases & Data Ownership',
    icon: 'database',
    oneLiner: 'Databases store persistent application state and define which service or module may read and write each table.',
    realWorldAnalogy:
      'A shared whiteboard works for a 4-person team, but 10 teams erasing each other\'s columns breaks everyone\'s work.',
    howItWorks:
      'In a Modular Monolith, modules share one database engine while keeping table ownership separate. In Microservices, each service owns a private database so teams can change schemas without breaking other services.',
    beginnerWatchOut:
      'Letting two services read and write the same database tables creates a distributed monolith. You pay the operational cost of microservices without independent deployments.',
    relevantArchitectures: ['modular-monolith', 'microservices', 'event-driven'],
  },
  {
    id: 'queues-brokers',
    name: 'Message Queues & Event Brokers',
    icon: 'layers',
    oneLiner: 'Queues hold background work and event brokers broadcast facts so services do not block each other.',
    realWorldAnalogy:
      'A restaurant ticket rail lets waiters clip orders as they arrive while the kitchen cooks them at a steady pace during the dinner rush.',
    howItWorks:
      'A queue such as SQS or BullMQ buffers tasks for workers to process asynchronously. An event broker such as Kafka, RabbitMQ, or EventBridge broadcasts events like "OrderPlaced" so multiple consumers can react on their own schedules.',
    beginnerWatchOut:
      'Queues deliver messages at least once, so the same message can arrive twice. Make every consumer idempotent so retries never charge a user twice.',
    relevantArchitectures: ['event-driven', 'serverless', 'microservices'],
  },
  {
    id: 'sync-vs-async',
    name: 'Synchronous versus Asynchronous',
    icon: 'zap',
    oneLiner: 'Choose synchronous calls when the caller needs a result now, and asynchronous work when confirmation of queuing is enough.',
    realWorldAnalogy:
      'Checking seat availability at the counter is synchronous because you wait for the answer. Receiving your boarding pass by email is asynchronous because it arrives seconds later.',
    howItWorks:
      'Use synchronous calls for login and payment authorization when the user needs the result right away. Use asynchronous workflows for side effects such as emails, analytics, thumbnails, and fraud checks so secondary failures do not break the main action.',
    beginnerWatchOut:
      'Asynchronous systems introduce eventual consistency. Design your UI to show temporary states like "Processing" instead of assuming instant completion.',
    relevantArchitectures: ['event-driven', 'serverless', 'microservices', 'modular-monolith'],
  },
  {
    id: 'stateless-scaling',
    name: 'Statelessness & Scaling',
    icon: 'scale',
    oneLiner: 'Backends scale vertically by running on a larger machine or horizontally by running more stateless copies.',
    realWorldAnalogy:
      'Hiring a faster cashier is vertical scaling. Opening 5 identical checkout lanes is horizontal scaling.',
    howItWorks:
      'To run multiple backend instances behind a load balancer or auto-scale serverless functions, keep server code stateless. Store sessions, files, and caches in external services such as Redis, S3, and your DB rather than in server memory.',
    beginnerWatchOut:
      'Saving uploaded files to local disk or storing login sessions in an in-memory JS Map works on localhost. It fails once you deploy 2 instances or a serverless function restarts.',
    relevantArchitectures: ['serverless', 'microservices', 'modular-monolith'],
  },
  {
    id: 'caching',
    name: 'Caching (CDN & Redis Cache-Aside)',
    icon: 'cpu',
    oneLiner: 'Caching stores frequent read results in fast memory or at the network edge so your database handles fewer queries.',
    realWorldAnalogy:
      'A cafe writes popular menu prices on a chalkboard behind the register instead of walking to the back office each time a customer asks.',
    howItWorks:
      'With the Cache-Aside pattern, your backend checks Redis first. On a cache miss, it queries the database, saves the result in Redis with a TTL expiration, and returns the value. CDNs and browsers use HTTP caching headers such as `Cache-Control`, `ETag`, and `stale-while-revalidate` to serve public GET responses closer to users.',
    beginnerWatchOut:
      'A Cache Stampede happens when a hot key expires and 500 requests hit the DB at once, so add random TTL jitter. Delete stale keys after writes, and never store private user data under a shared public CDN key.',
    relevantArchitectures: ['modular-monolith', 'microservices', 'serverless'],
    howToImplement: [
      {
        id: 'cache-invalidation',
        label: 'Avoid Stale Data on Writes',
        summary:
          'Keep Redis accurate after updates by deleting the affected cache key right after the database commit succeeds.',
        steps: [
          'Write to your primary database first. Never update Redis before the SQL transaction commits.',
          'Run `DEL` on the affected key after commit so the next read loads fresh data. Deleting avoids write races that occur when two writers overwrite Redis out of order.',
          'Keep a fallback TTL, for example 5 minutes, so stale data expires even if a delete fails during a network blip.',
        ],
        code: {
          filename: 'src/modules/catalog/updatePrice.ts',
          snippet: `export async function updateProductPrice(productId: string, priceCents: number) {
  await db.query('UPDATE products SET price_cents = $1 WHERE id = $2', [priceCents, productId]);
  // Delete instead of SET so concurrent writers cannot overwrite newer values
  await redis.del(\`catalog:product:\${productId}\`);
}`,
        },
      },
      {
        id: 'cache-cdn-headers',
        label: 'Safe CDN Headers',
        summary:
          'Mark authenticated responses as `private, no-store` so a CDN edge node never serves User A\'s invoice to User B.',
        steps: [
          'Set `Cache-Control: private, no-store` by default on any route that reads `Authorization` headers or session cookies.',
          'Enable `public, s-maxage=...` only on anonymous shared endpoints such as public catalog pages, blog posts, and static assets.',
          'Add `stale-while-revalidate=30` on public GET routes so the CDN serves cached content while refreshing in the background.',
        ],
        code: {
          filename: 'src/middleware/cacheHeaders.ts',
          snippet: `// Authenticated user/tenant routes — NEVER share on a public CDN
res.setHeader('Cache-Control', 'private, no-store');

// Public catalog GET route — edge caches 60s, refreshes quietly in background
res.setHeader('Cache-Control', 'public, max-age=15, s-maxage=60, stale-while-revalidate=30');`,
        },
      },
      {
        id: 'cache-stampede-singleflight',
        label: 'Hot-Key Stampede Guard',
        summary:
          'TTL jitter spreads out many keys expiring together. Singleflight request coalescing stops 500 requests from rebuilding the same hot key at once.',
        steps: [
          'In a single Node process, store the in-flight DB promise in a `Map<key, Promise>` so 50 concurrent misses await one SQL query.',
          'Across multiple server replicas, acquire a short Redis mutex with `SET lock:key 1 NX PX 3000` or use `stale-while-revalidate` so only 1 replica queries Postgres.',
          'Add random TTL jitter with `300 + Math.random() * 30` so bulk-loaded keys expire at staggered times.',
        ],
        code: {
          filename: 'src/shared/singleflightCache.ts',
          snippet: `const inflight = new Map<string, Promise<unknown>>();

export async function getOrLoad<T>(key: string, loader: () => Promise<T>): Promise<T> {
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached);
  if (!inflight.has(key)) {
    const p = loader().then(async (val) => {
      const ttl = 300 + Math.floor(Math.random() * 30);
      await redis.set(key, JSON.stringify(val), 'EX', ttl);
      return val;
    }).finally(() => inflight.delete(key));
    inflight.set(key, p);
  }
  return inflight.get(key) as Promise<T>;
}`,
        },
      },
    ],
  },
  {
    id: 'rate-limiting-backpressure',
    name: 'Rate Limiting & Backpressure',
    icon: 'gauge',
    oneLiner: 'Rate limiting protects backends from traffic floods, and backpressure stops fast producers from overwhelming slow consumers.',
    realWorldAnalogy:
      'A bouncer lets guests into a club at a steady pace for rate limiting and pauses entry when the room reaches capacity for backpressure.',
    howItWorks:
      'Rate limiters cap requests per user or IP, for example 100 requests per minute with a token bucket, to block scrapers, accidental retry loops, and noisy neighbors. When workers fall behind, backpressure bounds queue depth, slows intake, or drops low-priority load before servers run out of memory.',
    beginnerWatchOut:
      'A queue absorbs temporary spikes, not permanent overload. If producers push 500 jobs per second while workers process 100 jobs per second, the queue grows until delays reach hours or the broker crashes.',
    relevantArchitectures: ['serverless', 'microservices', 'event-driven', 'modular-monolith'],
    howToImplement: [
      {
        id: 'rl-backpressure-shedding',
        label: 'Bounded Queue & Load Shedding',
        summary:
          'Cap queue depth before enqueuing so sustained overload returns HTTP 503 instead of crashing your broker.',
        steps: [
          'For sustained overload where inflow exceeds outflow, autoscale worker replicas first or batch work more efficiently.',
          'Set a maximum queue depth, for example 5,000 waiting jobs, and reject low-priority requests with `503 Service Unavailable` and a `Retry-After` header.',
          'Alert when queue age or depth rises for more than 5 minutes so you spot permanent capacity shortages early.',
        ],
        code: {
          filename: 'src/routes/enqueueExport.ts',
          snippet: `const waiting = await exportQueue.getWaitingCount();
if (waiting >= 5_000) {
  res.setHeader('Retry-After', '30');
  return res.status(503).json({ error: 'Export queue busy — please retry in 30s' });
}
await exportQueue.add('csv-export', { orgId, userId });
return res.status(202).json({ status: 'queued' });`,
        },
      },
      {
        id: 'rl-outbound-429',
        label: 'Outbound 429 Throttling',
        summary:
          'When workers call rate-limited external APIs such as Stripe, HubSpot, or OpenAI, throttle concurrency and honor `Retry-After` so valid jobs do not exhaust retries.',
        steps: [
          'Configure a concurrency or rate limiter on the worker queue to match the vendor RPM quota, for example BullMQ `limiter: { max: 50, duration: 1000 }` or SQS reserved concurrency.',
          'Check for HTTP `429 Too Many Requests` and read the `Retry-After` header in seconds instead of throwing a fatal error.',
          'Reschedule the job with the requested delay plus random jitter without counting the throttle as a poison-pill failure.',
        ],
        code: {
          filename: 'src/workers/callExternalApi.ts',
          snippet: `const resp = await fetch(partnerUrl, { method: 'POST', body: JSON.stringify(job.data) });

if (resp.status === 429) {
  const retrySec = Number(resp.headers.get('retry-after') ?? 5);
  const jitterMs = Math.floor(Math.random() * 1000);
  // Delay job cleanly instead of burning retries into the DLQ
  await job.moveToDelayed(Date.now() + retrySec * 1000 + jitterMs);
  return;
}`,
        },
      },
    ],
  },
  {
    id: 'observability',
    name: 'Observability, Health Checks & Graceful Shutdown',
    icon: 'activity',
    oneLiner: 'Observability shows what your backend is doing in production, and graceful shutdown stops instances without dropping live requests.',
    realWorldAnalogy:
      'An airplane cockpit combines black-box logs, speed and altitude gauges, and flight-path radar so pilots spot problems before an engine stalls.',
    howItWorks:
      'Production observability combines three signals: structured JSON logs with a `correlationId`, distributed traces across services, and metrics covering request rate, error rate, and p50, p95, and p99 latency. Expose a Liveness check to confirm the process responds and a Readiness check to confirm it can accept traffic. Handle `SIGTERM` to finish in-flight HTTP requests and queue jobs before exiting.',
    beginnerWatchOut:
      'Do not rely on average latency alone. An 80 millisecond average can hide a p99 latency of 4.2 seconds for your slowest 1% of users. Killing containers abruptly during a deploy also drops active payments and half-finished queue jobs.',
    relevantArchitectures: ['modular-monolith', 'microservices', 'serverless', 'event-driven'],
    howToImplement: [
      {
        id: 'obs-health-shutdown',
        label: 'Health Checks & SIGTERM Drain',
        summary:
          'Expose separate `/healthz` and `/readyz` routes, then drain in-flight HTTP requests and DB pools on `SIGTERM`.',
        steps: [
          'Make `/healthz` check only that the event loop responds. Never query Postgres inside a Liveness check, or a brief DB blip will restart every container in a loop.',
          'Make `/readyz` return `503` during shutdown or when the DB ping fails so the load balancer stops routing new traffic.',
          'On `SIGTERM`, set `isShuttingDown = true`, wait briefly for the load balancer to drain, call `server.close()`, close worker and DB pools, and exit with code `0`.',
        ],
        code: {
          filename: 'src/serverLifecycle.ts',
          snippet: `let isShuttingDown = false;

app.get('/healthz', (_req, res) => res.status(200).json({ ok: true }));
app.get('/readyz', async (_req, res) => {
  if (isShuttingDown) return res.status(503).json({ ready: false });
  await db.query('SELECT 1'); // short 500ms timeout
  return res.status(200).json({ ready: true });
});

process.on('SIGTERM', async () => {
  isShuttingDown = true;
  await new Promise((r) => server.close(r)); // finish in-flight HTTP calls
  await worker.close();                      // finish active queue jobs
  await db.end();
  process.exit(0);
});`,
        },
      },
      {
        id: 'obs-correlation-id',
        label: 'Propagate x-request-id',
        summary:
          'Generate or forward one `x-request-id` across every log line and downstream HTTP or event call so you can trace a request end to end.',
        steps: [
          'In entry middleware, read `req.headers["x-request-id"]` or create a new `crypto.randomUUID()`.',
          'Store the identifier in `AsyncLocalStorage` or attach it to `req.log` so every structured JSON log line includes `requestId` and `durationMs`.',
          'Pass `headers: { "x-request-id": requestId }` on every outbound `fetch` and include `correlationId` in every emitted event envelope.',
        ],
        code: {
          filename: 'src/middleware/requestId.ts',
          snippet: `import { randomUUID } from 'node:crypto';

export function requestIdMiddleware(req, res, next) {
  const requestId = req.headers['x-request-id'] || randomUUID();
  const start = performance.now();
  req.requestId = requestId;
  res.setHeader('x-request-id', requestId);

  res.on('finish', () => {
    const ms = Math.round(performance.now() - start);
    console.log(JSON.stringify({ requestId, path: req.path, status: res.statusCode, ms }));
  });
  next();
}`,
        },
      },
    ],
  },
  {
    id: 'security-auth',
    name: 'Auth, Trust Boundaries & Webhook Security',
    icon: 'lock',
    oneLiner: 'Auth and trust boundaries verify user identity, internal service calls, secrets, and external webhooks.',
    realWorldAnalogy:
      'A concert venue checks tickets at the front gate for edge auth, issues staff badges for restricted rooms for service auth, and inspects sealed VIP deliveries for webhook signatures.',
    howItWorks:
      'Separate authentication, which verifies who the caller is, from authorization, which checks whether the caller may access a record. Monoliths often use server-side sessions stored in Redis or a DB for instant logout. Microservices and Serverless systems often use short-lived signed JWTs verified at the API Gateway, paired with RBAC or ABAC permission checks on every resource query. Authenticate internal callers with mTLS or service tokens, and load keys from a secrets manager instead of Git. Validate external webhooks with HMAC signatures and timestamp checks.',
    beginnerWatchOut:
      'Checking only whether a user is logged in without verifying resource ownership creates IDOR vulnerabilities. User A can then read User B\'s invoice by changing `/invoices/42` to `/invoices/43`. Skipping HMAC verification on public webhooks lets anyone forge payment events.',
    relevantArchitectures: ['modular-monolith', 'microservices', 'serverless', 'event-driven'],
    howToImplement: [
      {
        id: 'sec-webhook-hmac',
        label: 'Webhook HMAC & Replay Check',
        summary:
          'Verify incoming Stripe or GitHub webhooks using the raw request bytes, a timing-safe comparison, and a 5-minute timestamp window.',
        steps: [
          'Capture the raw request buffer before any JSON body parser runs. Re-stringifying parsed JSON can change whitespace or key order and break the signature.',
          'Reject requests whose signed timestamp header is older than 5 minutes to block captured replay attacks.',
          'Compute `HMAC-SHA256` with your webhook secret and compare signatures with `crypto.timingSafeEqual` instead of `===`.',
        ],
        code: {
          filename: 'src/shared/verifyWebhook.ts',
          snippet: `import { createHmac, timingSafeEqual } from 'node:crypto';

export function verifyWebhook(rawBody: Buffer, sigHex: string, timestampSec: number, secret: string) {
  // 1. Block replay attacks older than 5 minutes
  if (Math.abs(Date.now() / 1000 - timestampSec) > 300) return false;

  // 2. Hash exact raw bytes + timestamp with your secret
  const expected = createHmac('sha256', secret)
    .update(\`\${timestampSec}.\`)
    .update(rawBody)
    .digest();
  const actual = Buffer.from(sigHex, 'hex');

  // 3. Constant-time comparison prevents timing leaks
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}`,
        },
        watchOut:
          'Verify the signature before parsing JSON or enqueuing the job. Deduplicate by webhook event ID because providers retry valid deliveries.',
      },
      {
        id: 'sec-jwt-revocation',
        label: 'Instant JWT Revocation',
        summary:
          'Stateless JWTs remain valid until they expire. Pair short access TTLs with a lightweight revocation check for instant logout or offboarding.',
        steps: [
          'Issue short-lived access JWTs that expire in 5 to 15 minutes, paired with revocable refresh tokens stored in Postgres or Redis.',
          'When an admin revokes a terminated employee or a user logs out of all devices, delete their refresh tokens and set a Redis key `revoked:user:{id}` whose TTL matches the access token lifetime.',
          'Check that Redis key or a `tokenVersion` integer at the API Gateway or on sensitive endpoints so revoked tokens stop working right away.',
        ],
        code: {
          filename: 'src/auth/verifyAccess.ts',
          snippet: `const payload = verifyJwt(token, PUBLIC_KEY); // exp <= 10 min
const revokedBefore = await redis.get(\`revoked:user:\${payload.sub}\`);

if (revokedBefore && payload.iat < Number(revokedBefore)) {
  return res.status(401).json({ error: 'Session revoked — please sign in again' });
}`,
        },
      },
    ],
  },
  {
    id: 'zero-downtime-migrations',
    name: 'Zero-Downtime Database Migrations',
    icon: 'git-branch',
    oneLiner: 'Zero-downtime migrations change live database schemas while old and new backend instances run side by side.',
    realWorldAnalogy:
      'Engineers build a new bridge lane next to the old one, move traffic over, and demolish the old lane only after zero cars use it.',
    howItWorks:
      'Use the Expand-and-Contract pattern across rolling deploys. First, expand the schema by adding the new nullable column or table. Second, dual-write new changes and backfill existing rows while old code still runs. Third, switch reads to the new column in the next deploy. Fourth, drop the obsolete column only after every old server instance has stopped.',
    beginnerWatchOut:
      'Renaming or dropping a live column in one deployment breaks every running server container before the rollout finishes and triggers 500 errors.',
    relevantArchitectures: ['modular-monolith', 'microservices', 'serverless'],
  },
  {
    id: 'testing-strategies',
    name: 'Testing Strategies by Architecture',
    icon: 'flask-conical',
    oneLiner: 'Testing shifts from fast in-process suites to contract tests and failure drills as systems become distributed.',
    realWorldAnalogy:
      'Testing a bicycle takes one ride down the block. Testing an airliner requires inspecting each engine on its own and verifying that the cockpit instruments agree on every signal.',
    howItWorks:
      'In a Modular Monolith, in-process integration tests against a local Postgres or SQLite container verify complete workflows in seconds. In Microservices and Event-Driven systems, running 15 services locally is slow and flaky. Teams instead use Consumer-Driven Contract Tests with OpenAPI, Pact, or JSON Schema to verify producer and consumer payloads alongside unit tests for domain logic.',
    beginnerWatchOut:
      'Mocking every network call and database query produces passing test suites that hide JSON serialization bugs, broken SQL queries, missing timeouts, and duplicate-message crashes.',
    relevantArchitectures: ['modular-monolith', 'microservices', 'serverless', 'event-driven'],
  },
  {
    id: 'concurrency-locking',
    name: 'Concurrency Control & Race Conditions',
    icon: 'key-round',
    oneLiner: 'Concurrency control stops two users at the same time from booking the last seat or spending the same balance twice.',
    realWorldAnalogy:
      'Two travel agents see "1 seat left" on a whiteboard at the same time and both sell it unless the booking desk locks the row or checks a version number before writing.',
    howItWorks:
      'Idempotency stops retries of the same request, while concurrency control handles two different users updating the same record. Start with atomic conditional SQL updates such as `UPDATE stock SET qty = qty - 1 WHERE id = $1 AND qty >= 1`. Use Optimistic Locking with `WHERE version = $expected` and retries for multi-field edits, or Pessimistic Locking with `SELECT ... FOR UPDATE` on short high-contention rows.',
    beginnerWatchOut:
      'Reading a balance in JavaScript with `if (balance >= 50)`, doing work, and writing `balance - 50` creates a read-modify-write race condition. Avoid Redis distributed locks unless you need cross-system coordination, because clock drift and GC pauses can let two workers hold the lock at the same time.',
    relevantArchitectures: ['modular-monolith', 'microservices', 'serverless'],
    howToImplement: [
      {
        id: 'conc-optimistic-locking',
        label: 'Optimistic Locking Retry / 409',
        summary:
          'For multi-field edits, guard your SQL `UPDATE` with `WHERE version = $expected` and handle zero updated rows.',
        steps: [
          'Add an integer `version` column with default `1` to mutable records.',
          'Include `AND version = $expectedVersion` in your `UPDATE` and set `version = version + 1`.',
          'If `rowCount === 0`, another writer updated the row first. Return `409 Conflict` so the UI refreshes, or re-read and retry up to 3 times.',
        ],
        code: {
          filename: 'src/repos/updateInvoice.ts',
          snippet: `const updated = await db.queryOne(
  \`UPDATE invoices
   SET status = $1, total_cents = $2, version = version + 1
   WHERE id = $3 AND org_id = $4 AND version = $5
   RETURNING id, version\`,
  [nextStatus, totalCents, invoiceId, orgId, expectedVersion]
);
if (!updated) {
  throw new HttpError(409, 'Record was modified by another request — refresh and retry');
}`,
        },
      },
      {
        id: 'conc-fencing-tokens',
        label: 'Fencing Tokens (Distributed Locks)',
        summary:
          'When you need a cross-system distributed lock, pair it with a monotonically increasing fencing token checked by storage.',
        steps: [
          'Use a single database row lock or unique constraint first, because most apps do not need Redis locks.',
          'When a lock service such as etcd or a Postgres lease table grants Worker A a lock, have it return an increasing number such as `fencingToken = 33`.',
          'Pass `fencingToken` on every downstream write with `WHERE last_token < $token`. If Worker A pauses for GC and Worker B gets token `34`, storage rejects Worker A\'s stale write with token `33`.',
        ],
        code: {
          filename: 'src/workers/fencedWrite.sql',
          snippet: `-- Downstream storage rejects delayed writes from an expired lock holder
UPDATE shared_resources
SET payload = $1, last_fencing_token = $2
WHERE id = $3 AND last_fencing_token < $2;`,
        },
      },
    ],
  },
  {
    id: 'realtime-push',
    name: 'Real-Time Delivery: Polling, SSE & WebSockets',
    icon: 'radio',
    oneLiner: 'Real-time delivery sends clients updates after a `202 Accepted` response or streams live maps, chat messages, and AI tokens.',
    realWorldAnalogy:
      'Short polling is asking whether dinner is ready every few seconds. SSE is a one-way kitchen pager that buzzes when food is ready, and WebSockets is an open two-way phone call.',
    howItWorks:
      'Match the transport to your update pattern. Short polling calls `GET /jobs/:id` every 2 seconds and fits tasks like PDF exports. Server-Sent Events, or SSE, stream one-way updates over HTTP for LLM token streaming and live notifications. WebSockets provide two-way low-latency connections for chat and live collaboration, and webhooks push server-to-server events to external partners.',
    beginnerWatchOut:
      'Persistent WebSocket connections are stateful. When you run 4 backend servers, User A on Server 1 cannot message User B on Server 2 unless servers broadcast through Redis Pub/Sub or an event broker. Stateless serverless functions also cannot hold long-lived WebSockets without a managed gateway.',
    relevantArchitectures: ['modular-monolith', 'microservices', 'serverless', 'event-driven'],
    howToImplement: [
      {
        id: 'rt-ws-drain-jitter',
        label: 'Graceful WS Drain & Jittered Reconnect',
        summary:
          'Avoid reconnect storms during deploys by closing sockets in staggered batches on the server and reconnecting with jittered backoff on the client.',
        steps: [
          'On `SIGTERM`, stop accepting new WebSockets and close existing sockets in staggered batches over 15 to 30 seconds with close code `1012` for Service Restart.',
          'On `onclose`, do not reconnect in a tight loop. Compute `Math.min(30_000, 500 * 2 ** attempt)` and add random jitter.',
          'Reset `attempt` to `0` once the connection stays open for a few seconds, then fetch missed messages since `lastEventId`.',
        ],
        code: {
          filename: 'src/client/reconnectSocket.ts',
          snippet: `function scheduleReconnect(attempt: number) {
  const baseMs = Math.min(30_000, 500 * 2 ** attempt);
  // Full jitter spreads 250,000 clients smoothly across the backoff window
  const delayMs = Math.floor(Math.random() * baseMs);
  setTimeout(() => connectWebSocket(attempt + 1), delayMs);
}`,
        },
      },
    ],
  },
  {
    id: 'db-choice-scaling',
    name: 'Choosing & Scaling Databases (SQL, NoSQL & Lag)',
    icon: 'hard-drive',
    oneLiner: 'Databases bottleneck before app servers, so pick the right storage engine and scale in stages before sharding.',
    realWorldAnalogy:
      'A well-organized filing cabinet like Postgres handles most offices until you need a dedicated index desk for search, a ticker tape for time-series data, or separate branch offices for sharding.',
    howItWorks:
      'Start with relational SQL such as PostgreSQL for ACID consistency and flexible queries. Add specialized stores such as Redis for KV caching, OpenSearch for full-text search, or DynamoDB and Cassandra for high-volume key lookups only when access patterns require them. Scale in order by fixing indexes and N+1 queries first, scaling vertically and adding caching second, adding Read Replicas third, partitioning large tables fourth, and sharding last.',
    beginnerWatchOut:
      'Read Replicas lag behind the primary by milliseconds to seconds. If a user saves a profile and reloads from a replica right away, they may see stale data unless post-write reads route to the primary. Under CAP trade-offs during a network split, distributed stores must choose between consistency and accepting writes.',
    relevantArchitectures: ['modular-monolith', 'microservices', 'serverless', 'event-driven'],
    howToImplement: [
      {
        id: 'db-read-your-writes',
        label: 'Read-Your-Own-Writes Routing',
        summary:
          'Prevent stale post-write reads without routing 100% of read traffic to your primary database.',
        steps: [
          'Return the updated record directly in the `POST` or `PATCH` response so the frontend updates state without an extra `GET` request.',
          'Route user-critical flows such as checkout, settings, and RBAC permissions to the primary, and send analytics, search, and public feeds to Read Replicas.',
          'If the app redirects right after a write, set a 5-second `read_primary_until` cookie or timestamp so that user\'s next `GET` requests hit the primary.',
        ],
        code: {
          filename: 'src/shared/dbRouter.ts',
          snippet: `export function pickReadDb(req: { cookies?: { read_primary_until?: string } }) {
  const stickUntil = Number(req.cookies?.read_primary_until ?? 0);
  // Sticky primary for 5s after this user wrote; everyone else uses replica
  return Date.now() < stickUntil ? primaryDb : replicaDb;
}`,
        },
      },
      {
        id: 'db-cap-guide',
        label: 'Practical CAP Trade-Off Guide',
        summary:
          'When a network partition splits two database nodes, pick CP to reject stale writes or AP to stay writable and reconcile later.',
        steps: [
          'Choose CP, which favors consistency over availability, for money, inventory counts, and security permissions. Showing a temporary retry error is safer than double-spending or granting revoked access.',
          'Choose AP, which favors availability over consistency, for social feeds, view counters, shopping carts, and read caches where brief staleness is acceptable.',
          'Start most applications with a single primary Postgres instance for strong consistency and Multi-AZ failover. That setup avoids multi-primary split-brain conflicts.',
        ],
      },
    ],
  },
  {
    id: 'safe-deployments',
    name: 'Safe Deployments & Feature Flags',
    icon: 'rocket',
    oneLiner: 'Safe deployments release code gradually with fast rollback and separate code deployment from feature launch.',
    realWorldAnalogy:
      'A restaurant tests a new menu on 5% of tables first in a Canary release, or keeps the old kitchen running until the new kitchen is ready in a Blue-Green deploy.',
    howItWorks:
      'Rolling deploys replace containers a few at a time. Blue-Green deploys run a full new environment and switch load-balancer traffic at once for fast rollback. Canary releases shift live traffic from 1% to 10% and then to 100% while monitoring error rates and p99 latency. Feature Flags separate deployment from release. You push inactive code to production and turn the feature on for selected users without redeploying.',
    beginnerWatchOut:
      'During Rolling and Canary deploys, old and new backend versions run at the same time. Keep database schemas and internal JSON or event payloads backward-compatible across at least two releases.',
    relevantArchitectures: ['modular-monolith', 'microservices', 'serverless', 'event-driven'],
  },
  {
    id: 'multi-tenancy',
    name: 'Multi-Tenancy & Tenant Isolation (B2B SaaS)',
    icon: 'building',
    oneLiner: 'Multi-tenancy serves multiple customer organizations on shared infrastructure while preventing cross-tenant leaks and noisy neighbors.',
    realWorldAnalogy:
      'Shared databases with a `tenant_id` column are apartments in one building. Schema-per-tenant setups are locked wings, and database-per-tenant setups are standalone houses for VIP customers.',
    howItWorks:
      'Most SaaS apps start with a shared database and a `tenant_id` column enforced by PostgreSQL Row-Level Security, or RLS, so a missing `WHERE` clause cannot leak another company\'s data. Regulated enterprise tiers can move to Schema-per-Tenant or dedicated Database-per-Tenant isolation. Scope rate limits, queue fairness, and Redis cache keys such as `tenant:{id}:projects` to each tenant.',
    beginnerWatchOut:
      'One enterprise customer running a large bulk import can starve smaller customers on shared queues or DB pools. Apply per-tenant rate limits and route heavy exports to isolated workers.',
    relevantArchitectures: ['modular-monolith', 'microservices', 'serverless'],
    howToImplement: [
      {
        id: 'mt-postgres-rls-local',
        label: 'Postgres RLS + Pooler Safety (SET LOCAL)',
        summary:
          'Enable Row-Level Security on tenant tables and set tenant context with `SET LOCAL` inside a transaction so connection poolers never leak Tenant A into Tenant B.',
        steps: [
          'Enable RLS and add a policy requiring `tenant_id = current_setting(\'app.tenant_id\', true)::uuid` on every multi-tenant table. Connect with a non-superuser app DB role so PostgreSQL enforces RLS.',
          'Wrap every tenant-scoped query in a transaction and run transaction-scoped `SET LOCAL` instead of connection-scoped `SET`.',
          'Transaction-mode poolers such as PgBouncer and RDS Proxy reuse the same physical connection for another tenant right after commit, and `SET LOCAL` resets when the transaction commits or rolls back.',
        ],
        code: {
          filename: 'src/shared/withTenant.ts',
          snippet: `-- 1. One-time SQL migration:
-- ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY tenant_isolation ON projects
--   USING (tenant_id = current_setting('app.tenant_id', true)::uuid);

// 2. Per-request wrapper (safe with PgBouncer & Serverless!)
export async function withTenant<T>(tenantId: string, fn: (tx: DbClient) => Promise<T>) {
  return db.transaction(async (tx) => {
    await tx.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]); // true = SET LOCAL
    return fn(tx);
  });
}`,
        },
        watchOut:
          'PostgreSQL superusers and table owners bypass RLS by default. Run `ALTER TABLE ... FORCE ROW LEVEL SECURITY` and connect with a restricted application DB role.',
      },
      {
        id: 'mt-queue-fairness',
        label: 'Multi-Tenant Queue Fairness',
        summary:
          'Stop one enterprise tenant uploading 100,000 jobs from stalling smaller customers waiting in the same FIFO queue.',
        steps: [
          'Split queues by workload class so fast interactive jobs such as `emails` and `webhooks` never share a queue with heavy batch jobs such as `bulk-imports` and `csv-exports`.',
          'Use fair or group-based scheduling, for example BullMQ Pro Groups, SQS Fair Queues, or a Redis cap on active jobs per `tenantId`, so workers serve tenants in round-robin order.',
          'Set per-tenant rate limits at intake so noisy tenants stay within their tier quota.',
        ],
      },
    ],
  },
  {
    id: 'availability-dr',
    name: 'High Availability, SLOs & Disaster Recovery',
    icon: 'heart-pulse',
    oneLiner: 'High availability removes single points of failure, and disaster recovery defines acceptable downtime and data loss.',
    realWorldAnalogy:
      'Multi-AZ failover works like carrying a spare tire with roadside assistance, and off-site backups work like storing copies of photos in the cloud. Size both to how fast you need to get back on the road.',
    howItWorks:
      'Remove single points of failure by running at least 2 stateless app replicas and Multi-AZ managed databases with automatic failover before considering costly Multi-Region setups. Define SLOs, for example 99.9% availability or about 43 minutes of downtime per month, backed by an Error Budget. Set an RPO for maximum acceptable data loss, such as 5 minutes of writes, and an RTO for maximum acceptable recovery time, such as 30 minutes. Verify both targets with real restore drills.',
    beginnerWatchOut:
      'Availability compounds downward across synchronous chains. Calling 5 sequential microservices that are each 99.9% available drops combined endpoint availability to about 99.5%, or about 3.6 hours of downtime per month, unless you decouple calls or serve fallback responses. Test every database backup because an untested backup is not reliable.',
    relevantArchitectures: ['modular-monolith', 'microservices', 'serverless', 'event-driven'],
  },
];

export const BEGINNER_GLOSSARY = [
  {
    term: 'Coupling',
    meaning:
      'Coupling measures how tightly two pieces of code or two services depend on each other. High coupling means changing A breaks B.',
  },
  {
    term: 'Idempotency',
    meaning:
      'An idempotent operation produces the same final result whether you run it once or multiple times. Payment webhooks and queue retries depend on this property.',
  },
  {
    term: 'Cold Start',
    meaning:
      'A cold start is the delay of tens to hundreds of milliseconds when a serverless platform starts a new container for an idle function.',
  },
  {
    term: 'Eventual Consistency',
    meaning:
      'After an update occurs, all parts of the system reach the same state after a short delay rather than in the same millisecond.',
  },
  {
    term: 'Blast Radius',
    meaning:
      'Blast radius is the portion of your application that fails when one component crashes or receives a bad deploy.',
  },
  {
    term: 'Distributed Monolith',
    meaning:
      'A distributed monolith splits a system into many microservices that still must deploy together because they remain tightly coupled.',
  },
  {
    term: 'Cache Stampede',
    meaning:
      'A cache stampede happens when a hot cached entry expires and hundreds of concurrent requests miss the cache at once and hit the database.',
  },
  {
    term: 'Backpressure',
    meaning:
      'Backpressure is a mechanism where a busy consumer signals upstream producers to slow down or shed load instead of crashing from an unbounded backlog.',
  },
  {
    term: 'Saga Pattern',
    meaning:
      'A saga is a sequence of local transactions across microservices where each step has a compensating action, such as a refund, to undo work if a later step fails.',
  },
  {
    term: 'Strangler Fig Pattern',
    meaning:
      'The Strangler Fig pattern migrates a legacy monolith by routing one feature at a time to new services instead of rewriting the whole system at once.',
  },
  {
    term: 'p95 / p99 Tail Latency',
    meaning:
      'Tail latency is the response time threshold met by 95% or 99% of requests. It exposes slow worst-case user experiences that averages hide.',
  },
  {
    term: 'Expand-and-Contract Migration',
    meaning:
      'An Expand-and-Contract migration changes a DB schema without downtime. You add new columns first, dual-write and backfill rows, switch reads, and drop old columns in a later deploy.',
  },
  {
    term: 'Circuit Breaker',
    meaning:
      'A circuit breaker transitions from Closed to Open to Half-Open to stop calling a failing dependency so it can recover instead of bringing down your app.',
  },
  {
    term: 'Claim Check Pattern',
    meaning:
      'The Claim Check pattern uploads large files such as PDFs or videos to object storage like S3 and sends only the small file URI or key through a message broker.',
  },
  {
    term: 'Contract Testing',
    meaning:
      'Contract testing uses automated CI checks to verify that a service or event producer sends JSON payloads that match what downstream consumers expect without running all services together.',
  },
  {
    term: 'Deadline Propagation',
    meaning:
      'Deadline propagation passes a request\'s remaining timeout budget across downstream microservice calls so Service C stops work if the caller already timed out at Service A.',
  },
  {
    term: 'Optimistic Locking',
    meaning:
      'Optimistic locking prevents lost concurrent updates by adding a `version` column to your SQL `UPDATE ... WHERE version = $old` statement. If another writer modified the row first, your code retries or rejects the write.',
  },
  {
    term: 'Race Condition',
    meaning:
      'A race condition occurs when two concurrent requests read the same state, for example "1 seat left", and both write updates at the same time. That conflict corrupts balances or double-books inventory.',
  },
  {
    term: 'SSE (Server-Sent Events)',
    meaning:
      'SSE is a one-way HTTP stream that lets a server push real-time updates such as LLM tokens or job progress to a browser without WebSocket complexity.',
  },
  {
    term: 'WebSockets',
    meaning:
      'WebSockets provide a persistent two-way TCP connection between client and server for low-latency features such as chat or live editing. Multi-server deployments require pub/sub fan-out across instances.',
  },
  {
    term: 'Replication Lag',
    meaning:
      'Replication lag is the delay between writing data to a primary database and seeing that change on a read replica. Without careful read routing, lag causes stale read-your-own-writes bugs.',
  },
  {
    term: 'Sharding',
    meaning:
      'Sharding splits one large database horizontally across multiple independent servers by a shard key, for example `tenantId`. It supports extreme scale, but it breaks cross-shard joins and transactions.',
  },
  {
    term: 'Bounded Context',
    meaning:
      'A Bounded Context is a Domain-Driven Design boundary where a business term such as "Account" or "Order" has one clear meaning, data model, and owning team or module.',
  },
  {
    term: 'Conway\'s Law',
    meaning:
      'Conway\'s Law observes that software architectures mirror the communication structure of the teams that build them. Align service boundaries with autonomous team boundaries.',
  },
  {
    term: 'CDC (Change Data Capture)',
    meaning:
      'CDC streams committed database changes from the write-ahead log, for example through Debezium, into an event broker or a new microservice database without polling.',
  },
  {
    term: 'CQRS & Event Sourcing',
    meaning:
      'CQRS separates write models from query-optimized read models, and Event Sourcing stores state as an append-only log of events. Neither pattern is required to use Event-Driven Architecture.',
  },
  {
    term: 'Canary / Blue-Green Deploy',
    meaning:
      'A Canary deploy shifts a small percentage of traffic from 1% to 10% and then to 100% while watching metrics. A Blue-Green deploy switches all traffic between two identical environments for instant rollback.',
  },
  {
    term: 'RPO & RTO',
    meaning:
      'RPO is the Recovery Point Objective, the maximum acceptable data loss such as 5 minutes of writes. RTO is the Recovery Time Objective, the maximum acceptable downtime to restore service.',
  },
  {
    term: 'CAP Theorem',
    meaning:
      'During a network partition between distributed database nodes, a store must choose Consistency or Availability. Consistency rejects writes that could become stale, while Availability accepts writes and reconciles them later.',
  },
  {
    term: 'Postgres RLS (Row-Level Security)',
    meaning:
      'Postgres RLS is a database policy that filters every SQL query by `tenant_id` inside the database engine. Pair it with transaction-scoped `SET LOCAL` when using connection poolers.',
  },
  {
    term: 'Crypto-Shredding',
    meaning:
      'Crypto-shredding encrypts a user\'s PII fields inside immutable event logs with a per-user key stored in a mutable key table. Deleting that key for GDPR erasure makes historical log entries unreadable.',
  },
  {
    term: 'Fencing Token',
    meaning:
      'A fencing token is a monotonically increasing number issued with a distributed lock so downstream databases reject delayed writes from an expired or GC-paused lock holder.',
  },
  {
    term: 'Shadow Reads',
    meaning:
      'Shadow reads query both an old and a new database during a migration and log mismatches in the background while returning the old database\'s response until both match.',
  },
  {
    term: 'DataLoader (Batching)',
    meaning:
      'DataLoader is a per-request batching utility common in GraphQL BFFs. It collects individual `getUser(id)` resolver lookups in one tick and sends one batched `POST /users/batch` query to prevent N+1 query storms.',
  },
];
