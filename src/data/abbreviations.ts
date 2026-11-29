import { TECHNOLOGIES } from './technologies';

export type TermCategory =
  | 'architecture'
  | 'data'
  | 'networking'
  | 'security'
  | 'reliability'
  | 'ops'
  | 'technology'
  | 'general';

export interface TermLink {
  label: string;
  url: string;
}

export interface TermDrawerGuide {
  plainEnglish: string;
  howItsUsed: string[];
  example?: {
    filename: string;
    snippet: string;
  };
  watchOut?: string;
  relatedTerms?: string[];
  officialLinks?: TermLink[];
}

export interface AbbreviationEntry {
  id: string;
  term: string;
  aliases?: string[];
  fullName: string;
  shortTooltip: string;
  category: TermCategory;
  drawer?: TermDrawerGuide;
}

const BASE_ABBREVIATIONS: AbbreviationEntry[] = [
  // =========================================================================
  // ARCHITECTURE & SYSTEM PATTERNS
  // =========================================================================
  {
    id: 'api',
    term: 'API',
    aliases: ['APIs'],
    fullName: 'Application Programming Interface',
    shortTooltip: 'An API defines the endpoints or functions that software calls to interact with another service.',
    category: 'architecture',
    drawer: {
      plainEnglish:
        'An API lists the allowed requests a backend accepts, such as `GET /books` or `billingApi.checkQuota()`. Callers depend on that contract without knowing how the database or internal code works.',
      howItsUsed: [
        'Web and mobile frontends call HTTP APIs to read and update server state.',
        'Modules and microservices call public APIs instead of reading shared database tables.',
      ],
      example: {
        filename: 'src/routes/books.ts',
        snippet: `app.get('/api/books/:id', async (req, res) => {
  const book = await catalogRepo.findById(req.params.id);
  if (!book) return res.status(404).json({ error: 'Book not found' });
  return res.status(200).json({ id: book.id, title: book.title, priceCents: book.priceCents });
});`,
      },
      relatedTerms: ['rest', 'grpc', 'dto', 'http'],
    },
  },
  {
    id: 'eda',
    term: 'EDA',
    fullName: 'Event-Driven Architecture',
    shortTooltip: 'Producers publish past-tense events to a broker, and independent consumers react asynchronously.',
    category: 'architecture',
    drawer: {
      plainEnglish:
        'Service A publishes one immutable event, such as `TripCompleted`, to a broker instead of calling five downstream services synchronously. Any number of consumers then read and process that event independently.',
      howItsUsed: [
        'Teams use EDA for fan-out workflows where one action triggers emails, billing, analytics, and loyalty updates.',
        'High-throughput streams for IoT devices or delivery tracking stay responsive even when one consumer slows down.',
      ],
      example: {
        filename: 'src/events/tripCompleted.ts',
        snippet: `// Producer emits a past-tense fact (via Outbox) — doesn't know who listens
await outbox.save('trip.completed', {
  eventId: crypto.randomUUID(),
  tripId: 'trip_42',
  fareCents: 1850,
});`,
      },
      watchOut: 'Pair EDA with idempotent consumers because message brokers deliver events at least once.',
      relatedTerms: ['dlq', 'cqrs', 'cdc', 'sqs'],
    },
  },
  {
    id: 'bff',
    term: 'BFF',
    fullName: 'Backend-for-Frontend',
    shortTooltip: 'A thin aggregation layer sits behind one UI client and batches calls to internal microservices.',
    category: 'architecture',
    drawer: {
      plainEnglish:
        'A BFF sits between one frontend client, such as a mobile app or an admin web app, and your internal microservices. It fetches data from multiple services in parallel and returns one payload tailored to that UI.',
      howItsUsed: [
        'A BFF replaces sequential browser requests with one server-side batched request.',
        'The BFF sets per-service timeouts and returns fallback data so one failing service does not break the page.',
      ],
      example: {
        filename: 'home-bff/src/getHome.ts',
        snippet: `const [profile, recs] = await Promise.allSettled([
  fetchJsonWithTimeout('http://users-svc/me', 250),
  fetchJsonWithTimeout('http://recs-svc/picks', 250),
]);
return {
  profile: profile.status === 'fulfilled' ? profile.value : null,
  picks: recs.status === 'fulfilled' ? recs.value : TRENDING_FALLBACK,
};`,
      },
      relatedTerms: ['api', 'rest', 'grpc'],
    },
  },
  {
    id: 'cqrs',
    term: 'CQRS',
    fullName: 'Command Query Responsibility Segregation',
    shortTooltip: 'CQRS separates write models for commands from query-optimized read views.',
    category: 'architecture',
    drawer: {
      plainEnglish:
        'CQRS keeps your write database normalized while a separate read table or search index stays pre-joined for fast dashboard queries and filtering.',
      howItsUsed: [
        'Consumers sync events from Billing and Users into one denormalized support dashboard table.',
        'Teams keep heavy full-text search in OpenSearch separate from transactional PostgreSQL writes.',
      ],
      example: {
        filename: 'read-model/src/onInvoicePaid.ts',
        snippet: `// Event consumer updates a pre-joined read table optimized for fast UI queries
await readDb.query(
  \`INSERT INTO invoice_summary_view (invoice_id, user_name, status)
   VALUES ($1, $2, 'PAID')
   ON CONFLICT (invoice_id) DO UPDATE SET status = 'PAID'\`,
  [evt.invoiceId, evt.userName]
);`,
      },
      watchOut: 'You do not need Event Sourcing to use CQRS. Standard PostgreSQL with an asynchronous read view is enough.',
      relatedTerms: ['eda', 'bff', 'cdc'],
    },
  },
  {
    id: 'crud',
    term: 'CRUD',
    fullName: 'Create, Read, Update, Delete',
    shortTooltip: 'CRUD covers the four basic database operations: create, read, update, and delete.',
    category: 'architecture',
    drawer: {
      plainEnglish:
        'CRUD describes standard data-management applications, such as project trackers, invoicing tools, or user profiles. Their endpoints create, read, update, and delete database rows.',
      howItsUsed: [
        'CRUD operations map to HTTP methods: `POST` creates, `GET` reads, `PATCH` or `PUT` updates, and `DELETE` deletes.',
        'Cohesive CRUD applications fit a Modular Monolith better than distributed microservices.',
      ],
      example: {
        filename: 'src/modules/projects/routes.ts',
        snippet: `app.post('/projects', createProject);      // Create
app.get('/projects/:id', getProject);      // Read
app.patch('/projects/:id', updateProject); // Update
app.delete('/projects/:id', deleteProject);// Delete`,
      },
      relatedTerms: ['rest', 'acid', 'sql'],
    },
  },
  {
    id: 'dto',
    term: 'DTO',
    aliases: ['DTOs'],
    fullName: 'Data Transfer Object',
    shortTooltip: 'A DTO is a plain data object passed across module or API boundaries instead of raw database models.',
    category: 'architecture',
    drawer: {
      plainEnglish:
        'A DTO is a plain JSON or TypeScript object, such as `{ id, name, planTier }`, returned from a module or API. It keeps internal database columns, password hashes, and ORM objects inside the module.',
      howItsUsed: [
        'Modules return DTOs from `publicApi.ts` in a Modular Monolith so callers stay decoupled from ORM tables.',
        'Returning explicit DTOs stops endpoints from exposing sensitive columns such as `passwordHash` in HTTP responses.',
      ],
      example: {
        filename: 'src/modules/users/publicApi.ts',
        snippet: `export interface UserSummaryDto {
  id: string;
  displayName: string;
}

export async function getUserSummary(id: string): Promise<UserSummaryDto | null> {
  const row = await userRepo.findById(id);
  return row ? { id: row.id, displayName: row.display_name } : null;
}`,
      },
      relatedTerms: ['orm', 'api', 'pii'],
    },
  },
  {
    id: 'faas',
    term: 'FaaS',
    fullName: 'Function as a Service',
    shortTooltip: 'FaaS runs stateless cloud functions on demand, as in AWS Lambda or Cloudflare Workers.',
    category: 'architecture',
    drawer: {
      plainEnglish:
        'FaaS deploys single functions triggered by HTTP requests, file uploads, or queues. The cloud provider scales instances from zero to hundreds and bills per millisecond of execution.',
      howItsUsed: [
        'Teams use FaaS for spiky or intermittent jobs: image resizing, PDF exports, webhook intake, and scheduled cron tasks.',
        'Long-lived stateful WebSockets and steady 24/7 compute workloads do not fit FaaS well.',
      ],
      example: {
        filename: 'functions/health.ts',
        snippet: `// Stateless handler — never rely on local RAM or /tmp surviving between runs
export async function handler() {
  return {
    statusCode: 200,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ok: true }),
  };
}`,
      },
      relatedTerms: ['sdk', 's3', 'sqs', 'vpc'],
    },
  },
  {
    id: 'adr',
    term: 'ADR',
    aliases: ['ADRs'],
    fullName: 'Architecture Decision Record',
    shortTooltip: 'An ADR is a short document recording why a team made an architecture decision and when to revisit it.',
    category: 'architecture',
    drawer: {
      plainEnglish:
        'An ADR is a short Markdown file committed to your repository. It records the context, the options considered, the final decision, and concrete triggers for revisiting that choice.',
      howItsUsed: [
        'ADRs stop teams from re-debating why they chose a Modular Monolith or Kafka six months later.',
        'Teams write measurable revisit triggers, for example extracting Reports if PDF bursts push checkout p99 above 400 ms.',
      ],
      example: {
        filename: 'docs/ADR-001-architecture.md',
        snippet: `# ADR-001: Start With a Modular Monolith
- Status: Accepted
- Context: 5 engineers, strong ACID billing needs, tight seed budget.
- Decision: Single TypeScript API + Postgres module schemas + BullMQ worker.
- Revisit When: Org exceeds ~30 devs or a slice needs 10x independent scaling.`,
      },
      relatedTerms: ['nfr', 'slo'],
    },
  },
  {
    id: 'nfr',
    term: 'NFR',
    aliases: ['NFRs'],
    fullName: 'Non-Functional Requirement',
    shortTooltip: 'NFRs specify system qualities such as latency, uptime, throughput, security, and cost limits.',
    category: 'architecture',
    drawer: {
      plainEnglish:
        'Functional requirements state what an application does, such as booking an appointment. NFRs state how well it must run, such as keeping p95 under 250 ms, maintaining 99.9% uptime, and isolating tenants.',
      howItsUsed: [
        'NFRs, rather than feature lists, determine whether you need a Monolith, Microservices, Serverless, or EDA.',
        'Teams document NFRs upfront inside every Architecture Decision Record.',
      ],
      example: {
        filename: 'docs/nfr-checklist.md',
        snippet: `- Throughput: ~25 avg QPS, ~150 peak QPS
- Latency: p95 < 250ms for checkout, async < 15s for PDF exports
- Consistency: Strong ACID for payments; eventual OK for emails
- Availability: 99.9% SLO (~43 min/month error budget)`,
      },
      relatedTerms: ['adr', 'qps', 'slo', 'p95'],
    },
  },
  {
    id: 'saas',
    term: 'SaaS',
    fullName: 'Software as a Service',
    shortTooltip: 'SaaS is cloud-hosted subscription software that serves multiple customer organizations from shared infrastructure.',
    category: 'architecture',
    drawer: {
      plainEnglish:
        'A SaaS backend serves multiple paying customer companies, called tenants, from one deployed application. It enforces tenant data isolation and per-customer billing quotas.',
      howItsUsed: [
        'Application code scopes every database query and Redis key by `org_id` or `tenant_id`.',
        'Most SaaS backends start as a Modular Monolith with PostgreSQL Row-Level Security.',
      ],
      example: {
        filename: 'src/repos/projects.ts',
        snippet: `// Always scope SaaS queries by the authenticated tenantId
export function listProjects(tenantId: string) {
  return db.query('SELECT id, name FROM projects WHERE tenant_id = $1', [tenantId]);
}`,
      },
      relatedTerms: ['rls', 'idor', 'rbac'],
    },
  },

  // =========================================================================
  // DATA, DATABASES & STREAMING
  // =========================================================================
  {
    id: 'acid',
    term: 'ACID',
    fullName: 'Atomicity, Consistency, Isolation, Durability',
    shortTooltip: 'ACID transactions guarantee that multi-step database writes either commit together or roll back completely.',
    category: 'data',
    drawer: {
      plainEnglish:
        'ACID transactions are atomic, consistent, isolated, and durable. Every step succeeds or rolls back together, rules stay valid, concurrent writers cannot corrupt each other, and committed data survives power loss.',
      howItsUsed: [
        'Databases use ACID transactions for money transfers, seat bookings, and saving an order with an Outbox row in one step.',
        'A single SQL database provides ACID transactions directly, while split microservice databases require Sagas.',
      ],
      example: {
        filename: 'src/modules/billing/transfer.ts',
        snippet: `await db.transaction(async (tx) => {
  await tx.query('UPDATE accounts SET balance = balance - $1 WHERE id = $2', [amount, fromId]);
  await tx.query('UPDATE accounts SET balance = balance + $1 WHERE id = $2', [amount, toId]);
  // If line 2 fails, line 1 rolls back automatically — zero lost money!
});`,
      },
      relatedTerms: ['sql', 'wal', 'cap'],
    },
  },
  {
    id: 'sql',
    term: 'SQL',
    fullName: 'Structured Query Language',
    shortTooltip: 'SQL is the standard language for querying and updating relational databases such as PostgreSQL and SQLite.',
    category: 'data',
    drawer: {
      plainEnglish:
        'SQL databases store structured data in tables with schemas, indexes, joins, and ACID transactions. PostgreSQL is the default database choice for most backends.',
      howItsUsed: [
        'Teams store core business data in SQL tables: users, orders, billing records, permissions, and transactional Outbox rows.',
        'Pass parameterized placeholders such as `$1` and `$2` instead of interpolating strings to prevent SQL injection.',
      ],
      example: {
        filename: 'src/repos/findOrder.ts',
        snippet: `// Parameterized SQL prevents SQL injection automatically
const order = await db.queryOne(
  'SELECT id, total_cents, status FROM orders WHERE id = $1 AND org_id = $2',
  [orderId, orgId]
);`,
      },
      watchOut: 'Never concatenate user input into SQL strings such as `WHERE id = "${input}"`.',
      relatedTerms: ['acid', 'nosql', 'rls', 'orm'],
    },
  },
  {
    id: 'nosql',
    term: 'NoSQL',
    fullName: 'Non-Relational Database',
    shortTooltip: 'NoSQL databases store non-relational data in key-value, document, wide-column, or graph formats.',
    category: 'data',
    drawer: {
      plainEnglish:
        'NoSQL covers key-value, document, wide-column, and graph databases such as DynamoDB, MongoDB, Redis, and Cassandra. They deliver fast predictable lookups and horizontal scale while giving up ad-hoc SQL joins.',
      howItsUsed: [
        'Teams use NoSQL for high-scale key lookups such as video watch progress, session caches, and IoT time-series data.',
        'Engineers design NoSQL tables around exact query patterns upfront rather than relying on ad-hoc joins.',
      ],
      example: {
        filename: 'playback-svc/src/saveProgress.ts',
        snippet: `// Fast key-value / document write keyed directly by userId + videoId
await dynamo.putItem({
  TableName: 'watch_progress',
  Item: { pk: \`USER#\${userId}\`, sk: \`VIDEO#\${videoId}\`, positionSec: 842 },
});`,
      },
      relatedTerms: ['sql', 'kv', 'cap'],
    },
  },
  {
    id: 'db',
    term: 'DB',
    aliases: ['DBs'],
    fullName: 'Database',
    shortTooltip: 'A database is the persistent storage engine that holds an application\'s durable state.',
    category: 'data',
    drawer: {
      plainEnglish:
        'A database stores durable state outside stateless application containers. Restarts, crashes, and horizontal scaling do not lose user data.',
      howItsUsed: [
        'Use a connection pool such as `Pool` so requests reuse TCP connections instead of reconnecting on every call.',
        'Keep ownership clear by assigning per-module schemas in a Modular Monolith or private databases per microservice.',
      ],
      example: {
        filename: 'src/shared/db.ts',
        snippet: `import { Pool } from 'pg';

export const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  statement_timeout: 5_000,
});`,
      },
      relatedTerms: ['sql', 'nosql', 'rds', 'acid'],
    },
  },
  {
    id: 'rls',
    term: 'RLS',
    fullName: 'Row-Level Security',
    shortTooltip: 'Row-Level Security is a PostgreSQL feature that filters every query by the current tenant ID.',
    category: 'data',
    drawer: {
      plainEnglish:
        'PostgreSQL RLS enforces multi-tenant isolation inside the database engine. Even if a developer forgets `WHERE tenant_id = $1`, PostgreSQL refuses to return another customer\'s rows.',
      howItsUsed: [
        'Define a `CREATE POLICY` rule that reads `current_setting("app.tenant_id", true)`.',
        'Set the tenant context with transaction-scoped `SET LOCAL` so it does not leak across pooled PgBouncer or RDS Proxy connections.',
      ],
      example: {
        filename: 'src/shared/withTenant.ts',
        snippet: `// Migration: ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
// CREATE POLICY p_tenant ON projects USING (tenant_id = current_setting('app.tenant_id', true)::uuid);

export async function withTenant<T>(tenantId: string, fn: (tx: Db) => Promise<T>) {
  return db.transaction(async (tx) => {
    await tx.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]); // SET LOCAL
    return fn(tx);
  });
}`,
      },
      watchOut: 'Never use session-wide `SET` through transaction-mode poolers. Use `SET LOCAL` inside a transaction instead.',
      relatedTerms: ['saas', 'idor', 'sql', 'rds'],
    },
  },
  {
    id: 'orm',
    term: 'ORM',
    fullName: 'Object-Relational Mapper',
    shortTooltip: 'An ORM library maps relational database tables to typed objects in application code.',
    category: 'data',
    drawer: {
      plainEnglish:
        'An ORM such as Prisma, Drizzle, or TypeORM lets you query SQL tables with TypeScript autocomplete and schema migrations. Watch for hidden N+1 queries and large shared entity models.',
      howItsUsed: [
        'ORMs speed up CRUD development and catch column typos at compile time.',
        'Keep ORM models private inside each module and return plain DTOs across module boundaries.',
      ],
      example: {
        filename: 'src/modules/projects/repo.ts',
        snippet: `// Typed ORM query scoped strictly to one module & tenant
const projects = await prisma.project.findMany({
  where: { orgId },
  select: { id: true, name: true }, // return minimal fields, not full relations
  take: 50,
});`,
      },
      watchOut: 'Do not import one large 40-column ORM `User` model across every module.',
      relatedTerms: ['sql', 'dto', 'fk'],
    },
  },
  {
    id: 'fk',
    term: 'FK',
    aliases: ['FKs'],
    fullName: 'Foreign Key',
    shortTooltip: 'A foreign key is a SQL constraint linking a column in one table to the primary key of another table.',
    category: 'data',
    drawer: {
      plainEnglish:
        'A foreign key enforces referential integrity in SQL, for example requiring `order.user_id` to match an existing row in `users`. Keep foreign keys inside one module, and remove cross-module foreign keys before extracting a microservice.',
      howItsUsed: [
        'Foreign keys keep related tables inside the same domain module consistent.',
        'When splitting databases, replace cross-module foreign keys with plain ID columns validated through APIs or events.',
      ],
      example: {
        filename: 'migrations/002_tasks.sql',
        snippet: `CREATE TABLE projects_tasks (
  id UUID PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES projects_boards(id) ON DELETE CASCADE,
  assignee_user_id UUID NOT NULL -- no cross-module FK to auth.users!
);`,
      },
      relatedTerms: ['sql', 'acid', 'orm'],
    },
  },
  {
    id: 'cdc',
    term: 'CDC',
    fullName: 'Change Data Capture',
    shortTooltip: 'CDC streams committed database inserts and updates from the database log into a message broker.',
    category: 'data',
    drawer: {
      plainEnglish:
        'CDC tools such as Debezium read PostgreSQL\'s Write-Ahead Log and stream committed row changes to Kafka with sub-second latency. This removes polling load from your primary database.',
      howItsUsed: [
        'Teams adopt CDC when scaling past polling an `outbox_events` table.',
        'CDC syncs legacy monolith tables into a new microservice database during a Strangler Fig migration.',
      ],
      example: {
        filename: 'debezium/outbox-connector.json',
        snippet: `{
  "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
  "table.include.list": "public.outbox_events",
  "transforms": "outbox",
  "transforms.outbox.type": "io.debezium.transforms.outbox.EventRouter"
}`,
      },
      relatedTerms: ['wal', 'eda', 'cqrs'],
    },
  },
  {
    id: 'wal',
    term: 'WAL',
    fullName: 'Write-Ahead Log',
    shortTooltip: 'A WAL is an append-only log that databases write to first for crash recovery, replication, and CDC.',
    category: 'data',
    drawer: {
      plainEnglish:
        'Before PostgreSQL modifies table pages on disk, it appends each change to its sequential Write-Ahead Log. That single log powers crash recovery, Read Replicas, point-in-time backups, and Debezium CDC.',
      howItsUsed: [
        'The WAL guarantees durability in ACID transactions if power fails during a write.',
        'PostgreSQL streams the WAL asynchronously to Read Replicas, which creates brief replication lag, and to CDC connectors.',
      ],
      example: {
        filename: 'postgresql.conf',
        snippet: `# Required to stream row changes to Read Replicas & Debezium CDC
wal_level = logical
archive_mode = on   # enables point-in-time recovery (low RPO)`,
      },
      relatedTerms: ['cdc', 'acid', 'rpo'],
    },
  },
  {
    id: 'cap',
    term: 'CAP',
    fullName: 'Consistency, Availability, Partition Tolerance',
    shortTooltip: 'During a network split between nodes, a distributed database must choose consistency or availability.',
    category: 'data',
    drawer: {
      plainEnglish:
        'Networks drop packets, so partition tolerance is mandatory. During a network split, a distributed database must either reject writes to stay accurate under CP mode, or keep accepting writes and reconcile later under AP mode.',
      howItsUsed: [
        'Choose CP for payments, seat inventory, and RBAC permissions where stale writes corrupt business state.',
        'Choose AP for caches, view counters, and social feeds where uptime matters more than instant consistency.',
      ],
      example: {
        filename: 'docs/consistency-matrix.ts',
        snippet: `const CONSISTENCY_BY_FEATURE = {
  payments: 'CP (Primary Postgres ACID — reject if primary unreachable)',
  seatBooking: 'CP (Atomic conditional SQL UPDATE)',
  viewCounters: 'AP (Redis / async batch sync — brief lag is fine)',
};`,
      },
      relatedTerms: ['cp', 'ap', 'acid', 'nosql'],
    },
  },
  {
    id: 'cp',
    term: 'CP',
    fullName: 'Consistency + Partition Tolerance',
    shortTooltip: 'CP mode rejects potentially stale writes during a network split so stored data stays exact.',
    category: 'data',
    drawer: {
      plainEnglish:
        'A CP system chooses data correctness over uptime during a network partition. If nodes cannot confirm quorum or primary agreement, the database returns an error instead of risking double-spends or split-brain writes.',
      howItsUsed: [
        'Teams use CP stores for financial ledgers, promo seat pools, and security permission checks.',
        'Backends implement CP writes with a single primary SQL database or a Raft or Paxos quorum.',
      ],
      example: {
        filename: 'src/billing/debit.ts',
        snippet: `// CP write: strictly hits primary DB; fails closed if primary is unreachable
const row = await primaryDb.queryOne(
  'UPDATE wallets SET cents = cents - $1 WHERE id = $2 AND cents >= $1 RETURNING cents',
  [amountCents, walletId]
);`,
      },
      relatedTerms: ['cap', 'ap', 'acid'],
    },
  },
  {
    id: 'ap',
    term: 'AP',
    fullName: 'Availability + Partition Tolerance',
    shortTooltip: 'AP mode keeps accepting reads and writes during a network split and reconciles replicas later.',
    category: 'data',
    drawer: {
      plainEnglish:
        'An AP system keeps serving requests even when replicas fall out of sync during a network disruption. It accepts eventual consistency to maintain uptime.',
      howItsUsed: [
        'Teams use AP systems for product recommendation carousels, analytics counters, DNS caches, and read replicas.',
        'Pair AP writes with idempotent merges or timestamps so nodes converge once the network recovers.',
      ],
      example: {
        filename: 'src/recs/getPicks.ts',
        snippet: `// AP fallback: serve slightly stale cached list rather than showing a 500 error
const picks = await fetchRecs().catch(() => cache.getStale('trending:global'));`,
      },
      relatedTerms: ['cap', 'cp', 'ttl'],
    },
  },
  {
    id: 'kv',
    term: 'KV',
    fullName: 'Key-Value Store',
    shortTooltip: 'A key-value store maps string keys to values for fast lookups in tools such as Redis or Cloudflare KV.',
    category: 'data',
    drawer: {
      plainEnglish:
        'A key-value store works as a networked hash map with `get(key)` and `set(key, val)` operations and sub-millisecond reads. Backends use it for caches, sessions, rate-limit buckets, and feature flags.',
      howItsUsed: [
        'Teams place a key-value store in front of PostgreSQL as a cache-aside layer with TTLs and jitter.',
        'Horizontally scaled servers share stateless sessions and broadcast events with Redis Pub/Sub.',
      ],
      example: {
        filename: 'src/shared/cache.ts',
        snippet: `// Prefix keys by tenant & domain, and always attach a TTL!
await redis.set(\`tenant:\${orgId}:plan\`, JSON.stringify(plan), 'EX', 300);
const cached = await redis.get(\`tenant:\${orgId}:plan\`);`,
      },
      relatedTerms: ['ttl', 'nosql', 'cdn'],
    },
  },
  {
    id: 'ttl',
    term: 'TTL',
    fullName: 'Time To Live',
    shortTooltip: 'A TTL sets the number of seconds before a cached key or token expires.',
    category: 'data',
    drawer: {
      plainEnglish:
        'TTL tells Redis, CDNs, or DNS how long a cached copy remains valid before expiring. Expiration clears stale entries and caps memory usage.',
      howItsUsed: [
        'Add random jitter such as `300 + random(0..30)` so bulk-loaded keys do not expire at the same second.',
        'Set short TTLs on access JWTs and revocation keys so expired security state clears on schedule.',
      ],
      example: {
        filename: 'src/shared/setWithJitter.ts',
        snippet: `export function setCached(key: string, value: unknown, baseSeconds = 300) {
  const jitter = Math.floor(Math.random() * 30);
  return redis.set(key, JSON.stringify(value), 'EX', baseSeconds + jitter);
}`,
      },
      relatedTerms: ['kv', 'cdn', 'jwt'],
    },
  },
  {
    id: 'dlq',
    term: 'DLQ',
    aliases: ['DLQs'],
    fullName: 'Dead Letter Queue',
    shortTooltip: 'A DLQ is a separate queue that stores messages after repeated failures or schema errors.',
    category: 'reliability',
    drawer: {
      plainEnglish:
        'A DLQ stores messages that fail validation or exhaust their retry limit. Moving broken payloads aside keeps one bad message from stalling a queue partition.',
      howItsUsed: [
        'Route permanent schema errors straight to the DLQ, and retry transient HTTP 503 errors a set number of times first.',
        'Alert whenever `dlq_depth` exceeds zero, fix the consumer bug, and redrive the saved messages.',
      ],
      example: {
        filename: 'src/workers/consume.ts',
        snippet: `try {
  await processOrder(OrderSchema.parse(msg.body));
} catch (err) {
  if (err instanceof ZodError || msg.attempts >= 3) {
    await queue.send('orders.dlq', { original: msg.body, error: String(err) });
    return; // ack so healthy messages keep flowing
  }
  throw err; // retry transient failure
}`,
      },
      relatedTerms: ['eda', 'sqs', 'fifo'],
    },
  },
  {
    id: 'sqs',
    term: 'SQS',
    fullName: 'Amazon Simple Queue Service',
    shortTooltip: 'SQS is a managed AWS message queue that buffers background jobs for worker processes.',
    category: 'data',
    drawer: {
      plainEnglish:
        'SQS is a managed point-to-point job queue. Producers enqueue jobs, workers poll and delete each job after completion, and SQS retries failed jobs before moving them to a Dead Letter Queue.',
      howItsUsed: [
        'SQS buffers spiky workloads in Serverless and Modular Monolith applications without requiring self-hosted brokers.',
        'Use Standard SQS for high throughput with at-least-once delivery, or SQS FIFO when per-entity ordering matters.',
      ],
      example: {
        filename: 'src/shared/enqueue.ts',
        snippet: `await sqs.send(new SendMessageCommand({
  QueueUrl: process.env.JOBS_QUEUE_URL,
  MessageBody: JSON.stringify({ eventId: crypto.randomUUID(), assetId }),
}));`,
      },
      relatedTerms: ['sns', 'fifo', 'dlq', 'faas'],
    },
  },
  {
    id: 'sns',
    term: 'SNS',
    fullName: 'Amazon Simple Notification Service',
    shortTooltip: 'SNS is a managed AWS Pub/Sub topic that broadcasts each event to multiple subscribed queues.',
    category: 'data',
    drawer: {
      plainEnglish:
        'SNS delivers one published event to many subscribers at once. Teams pair SNS with one SQS queue per consumer so each consumer buffers and retries independently.',
      howItsUsed: [
        'SNS with SQS fan-out provides managed event-driven distribution without running a Kafka cluster.',
        'Unlike Kafka, SNS does not retain past events for late subscribers to replay.',
      ],
      example: {
        filename: 'src/events/publishOrder.ts',
        snippet: `// 1 publish fans out to Payments SQS, Receipts SQS, and Analytics SQS
await sns.send(new PublishCommand({
  TopicArn: process.env.ORDER_TOPIC_ARN,
  Message: JSON.stringify({ eventType: 'OrderPlaced', orderId }),
}));`,
      },
      relatedTerms: ['sqs', 'eda', 'dlq'],
    },
  },
  {
    id: 'fifo',
    term: 'FIFO',
    fullName: 'First-In, First-Out',
    shortTooltip: 'FIFO queues deliver messages in the exact order producers sent them within each group.',
    category: 'data',
    drawer: {
      plainEnglish:
        'A FIFO queue preserves message order within each `MessageGroupId`, such as `tripId`. That ordering guarantees a worker processes `TripStarted` before `TripCompleted` for the same ride.',
      howItsUsed: [
        'Set `MessageGroupId` to an entity identifier such as `orderId` or `tripId` so different entities still run in parallel.',
        'Guard state transitions in SQL even on FIFO queues in case an operator redrives an older message from a DLQ.',
      ],
      example: {
        filename: 'src/events/sendFifo.ts',
        snippet: `await sqs.send(new SendMessageCommand({
  QueueUrl: process.env.TRIPS_FIFO_URL,
  MessageGroupId: trip.id,        // ordered per trip, parallel across trips
  MessageDeduplicationId: eventId,
  MessageBody: JSON.stringify(tripEvent),
}));`,
      },
      relatedTerms: ['sqs', 'eda', 'dlq'],
    },
  },
  {
    id: 's3',
    term: 'S3',
    aliases: ['AWS S3', 'R2'],
    fullName: 'Object Storage (AWS S3 / Cloudflare R2)',
    shortTooltip: 'Object storage services such as AWS S3 and Cloudflare R2 store files, backups, and large payloads.',
    category: 'data',
    drawer: {
      plainEnglish:
        'Object storage services such as Amazon S3, Cloudflare R2, and GCS store images, PDFs, and exports outside your application servers. Keeping blobs in object storage keeps app containers stateless and message brokers small.',
      howItsUsed: [
        'Issue presigned URLs so browsers upload large files directly to S3 or R2 and bypass API payload limits.',
        'Use the Claim Check pattern by storing 15 MB files in S3 and passing only the object key through Kafka or SQS.',
      ],
      example: {
        filename: 'src/storage/claimCheck.ts',
        snippet: `const key = \`uploads/\${assetId}.pdf\`;
await s3.putObject({ Bucket: BUCKET, Key: key, Body: pdfBuffer });
// Send tiny storage key in the event — never the 15MB binary!
await queue.send({ type: 'PDF_UPLOADED', assetId, storageKey: key });`,
      },
      watchOut: 'When S3 uploads trigger serverless functions, write processed outputs to a separate prefix such as `processed/` to avoid infinite invocation loops.',
      relatedTerms: ['uri', 'faas', 'eda'],
    },
  },
  {
    id: 'rds',
    term: 'RDS',
    fullName: 'Amazon Relational Database Service',
    shortTooltip: 'RDS is a managed AWS SQL database service with automated backups and Multi-AZ failover.',
    category: 'data',
    drawer: {
      plainEnglish:
        'Managed SQL services such as AWS RDS handle OS patching, automated backups, Read Replicas, and Multi-AZ failover. Pair RDS with RDS Proxy or PgBouncer to pool connections from serverless functions.',
      howItsUsed: [
        'Point serverless functions at a pooled proxy URL such as `RDS Proxy` or `PgBouncer` instead of opening direct TCP connections on every invocation.',
        'Enable Multi-AZ for automatic failover without manual intervention.',
      ],
      example: {
        filename: 'src/shared/dbPool.ts',
        snippet: `const pool = new Pool({
  connectionString: process.env.RDS_PROXY_URL, // pools 500 Lambdas into ~20 DB conns
  max: 2,
});`,
      },
      relatedTerms: ['db', 'rls', 'multi-az', 'vpc'],
    },
  },
  {
    id: 'json',
    term: 'JSON',
    aliases: ['JSONB'],
    fullName: 'JavaScript Object Notation',
    shortTooltip: 'JSON is a human-readable text format for API payloads, structured logs, and event envelopes.',
    category: 'data',
    drawer: {
      plainEnglish:
        'JSON is the standard data format for REST APIs, structured logs, and event messages. `JSONB` is PostgreSQL\'s binary-indexed column type for storing and querying JSON.',
      howItsUsed: [
        'Validate untrusted incoming JSON at API and consumer boundaries with a schema library such as Zod.',
        'Keep JSON schema changes additive by adding optional fields instead of renaming or dropping live fields.',
      ],
      example: {
        filename: 'src/schemas/order.ts',
        snippet: `import { z } from 'zod';

export const CreateOrderSchema = z.object({
  itemId: z.string().uuid(),
  quantity: z.number().int().min(1).max(20),
});`,
      },
      relatedTerms: ['rest', 'api', 'grpc'],
    },
  },

  // =========================================================================
  // NETWORKING, PROTOCOLS & REALTIME
  // =========================================================================
  {
    id: 'http',
    term: 'HTTP',
    aliases: ['HTTPS'],
    fullName: 'Hypertext Transfer Protocol (Secure)',
    shortTooltip: 'HTTP is the request-response web protocol used by APIs and browsers, and HTTPS adds TLS encryption.',
    category: 'networking',
    drawer: {
      plainEnglish:
        'HTTP is the request-response protocol behind web APIs. It defines methods such as `GET`, `POST`, `PATCH`, and `DELETE`, along with status codes such as `200`, `202`, `401`, `409`, `429`, and `503`. HTTPS encrypts HTTP traffic with TLS.',
      howItsUsed: [
        'Return `202 Accepted` when offloading slow jobs to a background queue.',
        'Set explicit timeouts with `AbortSignal.timeout` on every outbound HTTP call between services.',
      ],
      example: {
        filename: 'src/shared/http.ts',
        snippet: `const resp = await fetch('https://api.example.com/v1/orders', {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'idempotency-key': idemKey },
  body: JSON.stringify({ itemId }),
  signal: AbortSignal.timeout(500),
});`,
      },
      relatedTerms: ['rest', 'tls', 'sse', 'cors'],
    },
  },
  {
    id: 'rest',
    term: 'REST',
    fullName: 'Representational State Transfer',
    shortTooltip: 'REST is a resource-oriented HTTP API style that uses standard verbs and JSON payloads.',
    category: 'networking',
    drawer: {
      plainEnglish:
        'REST organizes APIs around resource URLs such as `/invoices` and `/books/:id` with standard HTTP methods and status codes. This convention works with standard tooling and built-in HTTP caching.',
      howItsUsed: [
        'Use REST as the default style for public APIs, web and mobile backends, and internal services.',
        'Version breaking changes with URL prefixes such as `/v1/` and `/v2/`, and keep payload changes additive.',
      ],
      example: {
        filename: 'src/routes/invoices.ts',
        snippet: `app.get('/v1/invoices', listInvoices);        // 200 OK
app.post('/v1/invoices', createInvoice);      // 201 Created (or 202 Accepted)
app.get('/v1/invoices/:id', getInvoice);      // 200 OK or 404 Not Found`,
      },
      relatedTerms: ['http', 'json', 'grpc', 'crud'],
    },
  },
  {
    id: 'grpc',
    term: 'gRPC',
    fullName: 'Google Remote Procedure Call',
    shortTooltip: 'gRPC is a binary RPC protocol over HTTP/2 with Protobuf schemas and built-in deadlines.',
    category: 'networking',
    drawer: {
      plainEnglish:
        'gRPC lets internal microservices call each other as typed functions over HTTP/2 using compact binary Protobuf payloads. It serializes faster than JSON and propagates request deadlines across hops.',
      howItsUsed: [
        'Use gRPC for high-throughput internal calls across services written in Go, TypeScript, or Python.',
        'Browsers do not speak raw gRPC directly, so keep REST or GraphQL at the public edge.',
      ],
      example: {
        filename: 'proto/billing.proto',
        snippet: `syntax = "proto3";
service BillingService {
  rpc GetEntitlement (EntitlementRequest) returns (EntitlementReply);
}
message EntitlementRequest { string user_id = 1; }
message EntitlementReply { string max_quality = 1; }`,
      },
      relatedTerms: ['rpc', 'rest', 'http'],
    },
  },
  {
    id: 'rpc',
    term: 'RPC',
    aliases: ['RPCs'],
    fullName: 'Remote Procedure Call',
    shortTooltip: 'RPC calls a function on a remote server over the network as if it were a local method.',
    category: 'networking',
    drawer: {
      plainEnglish:
        'RPC models network communication as action functions such as `chargeCard()` and `reserveSeat()`. Protocols such as gRPC, tRPC, and JSON-RPC use this style.',
      howItsUsed: [
        'Use RPC for internal service contracts when generated types fit better than REST resource paths.',
        'Unlike a local function call, a remote RPC can hang, time out, or fail after mutating state.',
      ],
      example: {
        filename: 'src/clients/billingRpc.ts',
        snippet: `// Always pass a strict deadline on any remote RPC call
const entitlement = await billingRpc.getEntitlement(
  { userId },
  { deadline: Date.now() + 300 }
);`,
      },
      relatedTerms: ['grpc', 'rest', 'http'],
    },
  },
  {
    id: 'apq',
    term: 'APQ',
    fullName: 'Automatic Persisted Queries',
    shortTooltip: 'APQ lets GraphQL clients send a short query hash over HTTP GET so CDNs can cache responses.',
    category: 'networking',
    drawer: {
      plainEnglish:
        'Standard GraphQL sends large `POST` request bodies that CDNs cannot cache. With APQ, clients send a SHA-256 hash over `GET`, which cuts request size and lets edge CDNs cache the response.',
      howItsUsed: [
        'Enable APQ in GraphQL BFF servers such as Apollo or Yoga alongside `Cache-Control` headers.',
        'Pair APQ with query depth limits and persisted-query allowlists in production.',
      ],
      example: {
        filename: 'graphql-bff/src/server.ts',
        snippet: `const server = new ApolloServer({
  typeDefs,
  resolvers,
  persistedQueries: { ttl: 900 }, // clients query via GET + SHA-256 hash
});`,
      },
      relatedTerms: ['cdn', 'bff', 'sha-256'],
    },
  },
  {
    id: 'sse',
    term: 'SSE',
    fullName: 'Server-Sent Events',
    shortTooltip: 'SSE opens a one-way HTTP stream so a server can push live updates to browsers.',
    category: 'networking',
    drawer: {
      plainEnglish:
        'SSE streams text events from server to browser over plain HTTP with built-in browser reconnection. It requires less infrastructure than WebSockets when only the server pushes updates.',
      howItsUsed: [
        'Teams use SSE for LLM token streaming, live job progress after `202 Accepted`, and notification feeds.',
        'SSE runs over standard HTTP/2 proxies and load balancers.',
      ],
      example: {
        filename: 'src/routes/streamJob.ts',
        snippet: `app.get('/jobs/:id/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.write(\`data: \${JSON.stringify({ status: 'processing', pct: 40 })}\\n\\n\`);
});`,
      },
      relatedTerms: ['ws', 'http', 'ttft', 'llm'],
    },
  },
  {
    id: 'ws',
    term: 'WS',
    fullName: 'WebSockets',
    shortTooltip: 'WebSockets open a persistent two-way TCP connection between client and server for low-latency messaging.',
    category: 'networking',
    drawer: {
      plainEnglish:
        'WebSockets upgrade an HTTP request into a long-lived two-way channel. Both client and server send messages at any time for chat, collaborative cursors, and multiplayer games.',
      howItsUsed: [
        'When running two or more servers, broadcast room messages across instances with Redis Pub/Sub.',
        'Drain sockets in staggered batches during deploys and reconnect clients with jittered backoff.',
      ],
      example: {
        filename: 'src/realtime/roomHub.ts',
        snippet: `// Cross-server fan-out so User A on Pod 1 reaches User B on Pod 2
ws.on('message', (raw) => redisPub.publish(\`room:\${roomId}\`, raw.toString()));
redisSub.on('message', (channel, msg) => broadcastLocalSockets(channel, msg));`,
      },
      relatedTerms: ['sse', 'tcp', 'kv'],
    },
  },
  {
    id: 'cdn',
    term: 'CDN',
    aliases: ['CDNs'],
    fullName: 'Content Delivery Network',
    shortTooltip: 'A CDN caches static files and public GET API responses on edge servers close to users.',
    category: 'networking',
    drawer: {
      plainEnglish:
        'A CDN such as Cloudflare, CloudFront, or Fastly runs edge servers around the world. Users fetch images, JavaScript bundles, and cacheable public GET responses in about 15 ms instead of crossing an ocean.',
      howItsUsed: [
        'Control CDN caching with `Cache-Control` headers such as `public, s-maxage=60, stale-while-revalidate=30`.',
        'Edge caching cuts database load and bandwidth bills for read-heavy public pages.',
      ],
      example: {
        filename: 'src/routes/publicCatalog.ts',
        snippet: `// Public route: CDN caches for 60s
res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=30');
// Private route: ALWAYS prevent shared CDN caching!
// res.setHeader('Cache-Control', 'private, no-store');`,
      },
      watchOut: 'Never let a shared CDN cache authenticated user-specific responses.',
      relatedTerms: ['ttl', 'kv', 'waf', 'http'],
    },
  },
  {
    id: 'dns',
    term: 'DNS',
    fullName: 'Domain Name System',
    shortTooltip: 'DNS translates hostnames such as `billing-svc` or `api.site.com` into server IP addresses.',
    category: 'networking',
    drawer: {
      plainEnglish:
        'DNS maps stable service names to changing container or server IP addresses. Inside Kubernetes or cloud VPCs, internal DNS routes `http://billing-svc` only to pods passing readiness checks.',
      howItsUsed: [
        'Use internal DNS for microservice discovery before adopting a Service Mesh.',
        'DNS records control public failover, Blue-Green cutovers, and regional traffic routing.',
      ],
      example: {
        filename: 'src/clients/billingClient.ts',
        snippet: `// Call the stable cluster DNS name — never hardcode container IP addresses!
const resp = await fetch('http://billing-svc/v1/entitlements/' + userId, {
  signal: AbortSignal.timeout(400),
});`,
      },
      relatedTerms: ['ip', 'lb', 'l7'],
    },
  },
  {
    id: 'l4',
    term: 'L4',
    fullName: 'Layer 4 (Transport Load Balancing)',
    shortTooltip: 'Layer 4 load balancers route TCP and UDP connections without inspecting HTTP paths or headers.',
    category: 'networking',
    drawer: {
      plainEnglish:
        'An L4 Load Balancer operates at the TCP and UDP transport layer. It forwards connections with low latency because it does not parse HTTP URLs, cookies, or JWTs.',
      howItsUsed: [
        'Use L4 load balancing for raw TCP workloads such as databases, Kafka brokers, WebSocket servers, and game servers.',
        'Switch to L7 when you need path routing such as `/api/reports/*` versus `/api/billing/*`.',
      ],
      example: {
        filename: 'infra/lb-choice.md',
        snippet: `# L4 (TCP) -> forwards port 443/5432 directly to healthy targets (fastest)
# L7 (HTTP) -> inspects URL path (/api/reports/*) & headers to route per service`,
      },
      relatedTerms: ['l7', 'lb', 'tcp'],
    },
  },
  {
    id: 'l7',
    term: 'L7',
    fullName: 'Layer 7 (Application Load Balancing)',
    shortTooltip: 'Layer 7 load balancers read HTTP paths, headers, and hosts to route requests to backend services.',
    category: 'networking',
    drawer: {
      plainEnglish:
        'An L7 Load Balancer such as AWS ALB, NGINX, Envoy, or an API Gateway parses HTTP paths and headers. It can route `/api/reports/*` to an extracted worker while sending `/api/*` to your monolith.',
      howItsUsed: [
        'L7 routing powers the Strangler Fig migration pattern by shifting one route at a time without client changes.',
        'L7 load balancers handle Canary percentage splits such as 95% v1 and 5% v2 along with edge TLS termination.',
      ],
      example: {
        filename: 'gateway/nginx.conf',
        snippet: `location /api/reports/ { proxy_pass http://report-worker:3002; }
location /api/         { proxy_pass http://core-monolith:3001; }`,
      },
      relatedTerms: ['l4', 'lb', 'http', 'tls'],
    },
  },
  {
    id: 'lb',
    term: 'LB',
    fullName: 'Load Balancer',
    shortTooltip: 'A load balancer distributes incoming traffic across multiple healthy stateless server instances.',
    category: 'networking',
    drawer: {
      plainEnglish:
        'A Load Balancer sits in front of your backend instances, checks each instance\'s `/readyz` endpoint, and forwards traffic only to healthy replicas. This setup supports horizontal scaling and zero-downtime deploys.',
      howItsUsed: [
        'Load balancers shift traffic all at once during Blue-Green deployments or gradually during Canary rollouts.',
        'Backend servers behind a load balancer must stay stateless, with no local in-memory sessions or disk uploads.',
      ],
      example: {
        filename: 'src/routes/readyz.ts',
        snippet: `// LB stops routing traffic here the moment /readyz returns 503 during deploy
app.get('/readyz', (_req, res) => {
  res.status(isShuttingDown ? 503 : 200).json({ ready: !isShuttingDown });
});`,
      },
      relatedTerms: ['l7', 'l4', 'sigterm'],
    },
  },
  {
    id: 'tcp',
    term: 'TCP',
    fullName: 'Transmission Control Protocol',
    shortTooltip: 'TCP is the reliable byte-stream transport protocol underneath HTTP, WebSockets, and SQL connections.',
    category: 'networking',
    drawer: {
      plainEnglish:
        'TCP guarantees ordered, reliable packet delivery. Opening a new TCP and TLS handshake takes multiple network round-trips lasting 50 to 200 ms, so backends reuse connection pools.',
      howItsUsed: [
        'Reuse HTTP Keep-Alive agents and PostgreSQL connection pools instead of reconnecting on every request.',
        'Connection pooling matters most in serverless functions, where 300 concurrent invocations opening raw TCP sockets will exhaust PostgreSQL.',
      ],
      example: {
        filename: 'functions/dbPool.ts',
        snippet: `// Initialize Pool ONCE at module scope so warm runs reuse TCP sockets
const pool = new Pool({ connectionString: process.env.POOLED_DATABASE_URL, max: 2 });`,
      },
      relatedTerms: ['tls', 'http', 'rds'],
    },
  },
  {
    id: 'tls',
    term: 'TLS',
    fullName: 'Transport Layer Security',
    shortTooltip: 'TLS encrypts network traffic in transit and verifies server identity with certificates.',
    category: 'security',
    drawer: {
      plainEnglish:
        'TLS encrypts data traveling across the internet or internal networks and verifies server identity using digital certificates. Attackers on the network cannot read or modify requests.',
      howItsUsed: [
        'Terminate public HTTPS TLS at your CDN, Load Balancer, or API Gateway.',
        'Use mutual TLS when both the calling service and receiving server must verify certificates.',
      ],
      example: {
        filename: 'src/shared/dbSsl.ts',
        snippet: `const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: true }, // always verify server certificates in prod!
});`,
      },
      relatedTerms: ['mtls', 'http', 'tcp'],
    },
  },
  {
    id: 'mtls',
    term: 'mTLS',
    fullName: 'Mutual Transport Layer Security',
    shortTooltip: 'Mutual TLS requires both the calling microservice and the receiving server to verify each other\'s certificates.',
    category: 'security',
    drawer: {
      plainEnglish:
        'In standard HTTPS and TLS, only the server proves its identity. With mTLS, the calling service also presents a signed client certificate to block unauthorized traffic inside a private network.',
      howItsUsed: [
        'Teams use mTLS through a Service Mesh or internal certificate authority to protect sensitive service-to-service traffic in PCI environments.',
      ],
      example: {
        filename: 'src/clients/mtlsAgent.ts',
        snippet: `import { Agent } from 'undici';

export const mtlsDispatcher = new Agent({
  connect: { cert: clientCertPem, key: clientKeyPem, ca: internalRootCaPem },
});`,
      },
      relatedTerms: ['tls', 'pci', 'iam'],
    },
  },
  {
    id: 'cors',
    term: 'CORS',
    fullName: 'Cross-Origin Resource Sharing',
    shortTooltip: 'CORS headers tell browsers which frontend origins are allowed to read responses from your backend API.',
    category: 'networking',
    drawer: {
      plainEnglish:
        'Browsers block JavaScript on `app.example.com` from reading responses returned by `api.example.com`. The backend must send `Access-Control-Allow-Origin` for approved origins to allow those reads.',
      howItsUsed: [
        'Allow your exact frontend origins instead of `*` whenever requests include cookies or auth headers.',
      ],
      example: {
        filename: 'src/middleware/cors.ts',
        snippet: `app.register(cors, {
  origin: ['https://app.pulseboard.io'],
  credentials: true,
});`,
      },
      relatedTerms: ['http', 'api'],
    },
  },
  {
    id: 'ip',
    term: 'IP',
    fullName: 'Internet Protocol (Address)',
    shortTooltip: 'An IP address is a numeric network identifier assigned to a client or server machine.',
    category: 'networking',
    drawer: {
      plainEnglish:
        'Every device and container communicates over the network using an IP address. Container IPs change on every deploy, so connect to internal services through DNS names and key anonymous rate limits by client IP and user ID.',
      howItsUsed: [
        'Rate-limit anonymous login and public endpoints per client IP to block scrapers and bots.',
        'Configure `trust proxy` carefully so clients cannot spoof `X-Forwarded-For` headers.',
      ],
      example: {
        filename: 'src/middleware/rateLimit.ts',
        snippet: `// Key anonymous rate limits by verified proxy IP (never raw spoofable headers)
const bucketKey = \`rl:ip:\${req.ip}\`;
const count = await redis.incr(bucketKey);
if (count === 1) await redis.expire(bucketKey, 60);
if (count > 100) return res.status(429).json({ error: 'Too many requests' });`,
      },
      relatedTerms: ['dns', 'waf', 'ddos'],
    },
  },
  {
    id: 'uri',
    term: 'URI',
    aliases: ['URL', 'URLs'],
    fullName: 'Uniform Resource Identifier / Locator',
    shortTooltip: 'A URI is an address string pointing to a web endpoint such as `https://...` or a storage object such as `s3://...`.',
    category: 'networking',
    drawer: {
      plainEnglish:
        'A URL is a web address such as `https://api.app.com/v1/orders`. URI is the broader term that also includes storage pointers such as `s3://uploads-bucket/doc_42.pdf` used in the Claim Check pattern.',
      howItsUsed: [
        'Issue short-lived presigned S3 or R2 URLs so browsers upload large files directly to object storage.',
        'Send compact object URIs inside events instead of pushing megabyte files through Kafka.',
      ],
      example: {
        filename: 'src/events/invoiceReady.ts',
        snippet: `await broker.publish('invoice.generated', {
  invoiceId: 'inv_99',
  pdfUri: 's3://invoices-prod/2026/inv_99.pdf', // tiny pointer, not raw PDF bytes
});`,
      },
      relatedTerms: ['s3', 'http', 'rest'],
    },
  },
  {
    id: 'mime',
    term: 'MIME',
    fullName: 'Multipurpose Internet Mail Extensions (Media Type)',
    shortTooltip: 'A MIME type is a media format label such as `application/json` or `image/png` that identifies payload bytes.',
    category: 'networking',
    drawer: {
      plainEnglish:
        'MIME types tell browsers and backends what kind of file or payload a request carries, such as `image/jpeg`, `application/pdf`, or `application/json`. Validate uploaded MIME types against an explicit allowlist.',
      howItsUsed: [
        'Reject unsupported or dangerous file types before signing S3 upload URLs or resizing images.',
      ],
      example: {
        filename: 'src/uploads/validate.ts',
        snippet: `const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
if (!ALLOWED_MIMES.has(contentType)) {
  throw new HttpError(415, 'Unsupported media type');
}`,
      },
      relatedTerms: ['http', 's3'],
    },
  },

  // =========================================================================
  // SECURITY, AUTH & COMPLIANCE
  // =========================================================================
  {
    id: 'jwt',
    term: 'JWT',
    aliases: ['JWTs'],
    fullName: 'JSON Web Token',
    shortTooltip: 'A JWT is a signed stateless token carrying user claims such as `sub`, `role`, and `exp`.',
    category: 'security',
    drawer: {
      plainEnglish:
        'A JWT is a signed Base64 token sent in the `Authorization: Bearer <token>` header. An API Gateway or microservice verifies its signature locally without querying an auth database on every request.',
      howItsUsed: [
        'Keep access JWTs short-lived, around 5 to 15 minutes, and pair them with revocable refresh tokens.',
        'Never store secrets or sensitive PII inside a JWT because Base64 encoding is readable without a key.',
      ],
      example: {
        filename: 'src/middleware/authJwt.ts',
        snippet: `import jwt from 'jsonwebtoken';

const claims = jwt.verify(bearerToken, PUBLIC_KEY, { algorithms: ['RS256'] });
req.auth = { userId: claims.sub, orgId: claims.orgId, role: claims.role };`,
      },
      watchOut: 'Because JWTs are stateless, pair short expirations with a Redis revocation key when your application requires immediate logout or employee offboarding.',
      relatedTerms: ['rbac', 'sso', 'mfa', 'hmac'],
    },
  },
  {
    id: 'hmac',
    term: 'HMAC',
    fullName: 'Hash-Based Message Authentication Code',
    shortTooltip: 'An HMAC is a secret-key cryptographic signature proving a webhook payload was not forged or altered.',
    category: 'security',
    drawer: {
      plainEnglish:
        'Webhook senders such as Stripe and GitHub hash the raw request body with a shared secret key using `HMAC-SHA256` and attach the signature in a header. Your backend recomputes that hash to verify authenticity.',
      howItsUsed: [
        'Hash the exact raw request buffer before parsing JSON.',
        'Compare signatures with `crypto.timingSafeEqual` and reject timestamps older than 5 minutes.',
      ],
      example: {
        filename: 'src/shared/verifyHmac.ts',
        snippet: `import { createHmac, timingSafeEqual } from 'node:crypto';

export function verifyHmac(rawBody: Buffer, sigHex: string, secret: string) {
  const expected = createHmac('sha256', secret).update(rawBody).digest();
  const actual = Buffer.from(sigHex, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}`,
      },
      relatedTerms: ['sha-256', 'jwt', 'tls'],
    },
  },
  {
    id: 'sha-256',
    term: 'SHA-256',
    aliases: ['SHA'],
    fullName: 'Secure Hash Algorithm 256-bit',
    shortTooltip: 'SHA-256 is a one-way cryptographic hash that turns input bytes into a fixed 256-bit fingerprint.',
    category: 'security',
    drawer: {
      plainEnglish:
        'SHA-256 turns any input bytes into a 64-character hex fingerprint where changing one bit alters the entire output. Backends use it for webhook HMACs, GraphQL persisted query hashes, and idempotency payload checks.',
      howItsUsed: [
        'Hash request payloads to verify that a client does not reuse an `Idempotency-Key` with a different body.',
        'Never hash user passwords with bare SHA-256. Use a slow salted password hash such as Argon2id or bcrypt.',
      ],
      example: {
        filename: 'src/shared/hashBody.ts',
        snippet: `import { createHash } from 'node:crypto';

export const sha256Hex = (input: string) =>
  createHash('sha256').update(input).digest('hex');`,
      },
      relatedTerms: ['hmac', 'apq'],
    },
  },
  {
    id: 'idor',
    term: 'IDOR',
    fullName: 'Insecure Direct Object Reference',
    shortTooltip: 'IDOR is an authorization bug where one user accesses another user\'s record by changing an ID in the URL.',
    category: 'security',
    drawer: {
      plainEnglish:
        'IDOR happens when an endpoint verifies that a user is logged in but does not check whether that user or tenant owns invoice 43. Any authenticated user can then read or modify another customer\'s records.',
      howItsUsed: [
        'Pass the verified `orgId` or `userId` from the auth token into every repository `WHERE` clause.',
        'Add PostgreSQL Row-Level Security as a second layer of protection in multi-tenant SaaS applications.',
      ],
      example: {
        filename: 'src/modules/billing/getInvoice.ts',
        snippet: `// SAFE: binds both resource ID and verified auth orgId in SQL
const invoice = await db.queryOne(
  'SELECT * FROM invoices WHERE id = $1 AND org_id = $2',
  [req.params.id, req.auth.orgId]
);
if (!invoice) return res.status(404).json({ error: 'Not found' });`,
      },
      relatedTerms: ['rls', 'rbac', 'saas'],
    },
  },
  {
    id: 'rbac',
    term: 'RBAC',
    fullName: 'Role-Based Access Control',
    shortTooltip: 'RBAC grants permissions based on assigned user roles such as `admin`, `editor`, or `viewer`.',
    category: 'security',
    drawer: {
      plainEnglish:
        'RBAC assigns each user a role within an organization and checks whether that role permits an action, such as deleting a project or managing billing.',
      howItsUsed: [
        'RBAC covers most B2B SaaS authorization needs when combined with tenant ownership checks to prevent IDOR.',
        'Move to ABAC when access rules depend on dynamic attributes such as region, time, or approval amount.',
      ],
      example: {
        filename: 'src/middleware/requireRole.ts',
        snippet: `export const requireRole = (...allowed: string[]) => (req, res, next) => {
  if (!allowed.includes(req.auth.role)) {
    return res.status(403).json({ error: 'Insufficient role permissions' });
  }
  next();
};`,
      },
      relatedTerms: ['abac', 'idor', 'jwt'],
    },
  },
  {
    id: 'abac',
    term: 'ABAC',
    fullName: 'Attribute-Based Access Control',
    shortTooltip: 'ABAC evaluates attributes of the user, resource, and request context to make fine-grained access decisions.',
    category: 'security',
    drawer: {
      plainEnglish:
        'RBAC checks whether a user holds a role such as Manager. ABAC evaluates dynamic rules, for example allowing expense approval only when `expense.department === user.department` and `expense.amount < 5000`.',
      howItsUsed: [
        'Enterprise applications use ABAC for access policies that depend on resource ownership, status, department, or region.',
      ],
      example: {
        filename: 'src/auth/canApproveExpense.ts',
        snippet: `export function canApproveExpense(user: UserCtx, expense: Expense): boolean {
  return user.role === 'manager'
    && user.department === expense.department
    && expense.amountCents <= 500_000;
}`,
      },
      relatedTerms: ['rbac', 'idor'],
    },
  },
  {
    id: 'iam',
    term: 'IAM',
    fullName: 'Identity and Access Management',
    shortTooltip: 'IAM is the cloud permission system controlling which services and functions may access buckets or tables.',
    category: 'security',
    drawer: {
      plainEnglish:
        'Cloud IAM defines machine-to-machine permissions, for example allowing a resize function to read `uploads/*`, write `processed/*`, and access nothing else.',
      howItsUsed: [
        'Follow least privilege by assigning each serverless function its own narrow IAM role instead of sharing one admin role.',
      ],
      example: {
        filename: 'infra/resize-fn-iam.json',
        snippet: `{
  "Effect": "Allow",
  "Action": ["s3:GetObject"],
  "Resource": "arn:aws:s3:::snapresize-bucket/uploads/*"
}`,
      },
      relatedTerms: ['faas', 's3', 'kms'],
    },
  },
  {
    id: 'waf',
    term: 'WAF',
    fullName: 'Web Application Firewall',
    shortTooltip: 'A WAF filters malicious bots, SQL injection payloads, and request floods at the network edge.',
    category: 'security',
    drawer: {
      plainEnglish:
        'A WAF runs in front of your API Gateway or CDN. It drops malicious scrapers, DDoS floods, and known exploit payloads before they invoke serverless functions or reach your database.',
      howItsUsed: [
        'A WAF protects pay-per-request serverless APIs against denial-of-wallet bot floods.',
      ],
      example: {
        filename: 'infra/waf-rate-rule.json',
        snippet: `{
  "Name": "BlockBotFloods",
  "Statement": { "RateBasedStatement": { "Limit": 500, "AggregateKeyType": "IP" } },
  "Action": { "Block": {} }
}`,
      },
      relatedTerms: ['ddos', 'cdn', 'ip'],
    },
  },
  {
    id: 'ddos',
    term: 'DDoS',
    aliases: ['DoS'],
    fullName: 'Distributed Denial of Service',
    shortTooltip: 'A DDoS event floods a backend with requests until it runs out of capacity or drives up cloud bills.',
    category: 'security',
    drawer: {
      plainEnglish:
        'A DoS or DDoS flood exhausts CPU, database connections, or serverless concurrency. Malicious bots, unbounded GraphQL queries, or thin-event consumers calling back into your own API can all cause it.',
      howItsUsed: [
        'Mitigate request floods with edge WAF rules, token-bucket rate limits returning `429`, concurrency caps, and GraphQL query depth limits.',
      ],
      example: {
        filename: 'src/middleware/protect.ts',
        snippet: `// Cap payload size & request rate at the edge before heavy work runs
app.use(express.json({ limit: '100kb' }));
app.use(rateLimit({ windowMs: 60_000, max: 120 }));`,
      },
      relatedTerms: ['waf', 'ip', 'cdn'],
    },
  },
  {
    id: 'pii',
    term: 'PII',
    fullName: 'Personally Identifiable Information',
    shortTooltip: 'PII is personal data such as an email address, phone number, street address, or SSN that identifies a person.',
    category: 'security',
    drawer: {
      plainEnglish:
        'PII is any field that can identify a real person. Keep raw PII out of plain application logs and long-lived immutable Kafka topics where GDPR erasure is hard.',
      howItsUsed: [
        'Emit opaque `userId` values in logs and events, and store PII in an encrypted table or crypto-shredded store.',
      ],
      example: {
        filename: 'src/shared/logger.ts',
        snippet: `// Log opaque IDs — redact emails/tokens automatically
logger.info({ userId: user.id, orderId: order.id }, 'Order confirmed');
// NEVER: logger.info({ email: user.email, card: req.body.cardNumber });`,
      },
      relatedTerms: ['gdpr', 'dek', 'kms', 'dto'],
    },
  },
  {
    id: 'gdpr',
    term: 'GDPR',
    fullName: 'General Data Protection Regulation',
    shortTooltip: 'GDPR is an EU privacy law that gives users the right to erase their personal data.',
    category: 'security',
    drawer: {
      plainEnglish:
        'GDPR requires services to minimize personal data collection and permanently erase or anonymize a user\'s PII on request. Storing raw email addresses in immutable 90-day event logs makes that erasure hard.',
      howItsUsed: [
        'Store PII in mutable encrypted tables, or encrypt event PII with per-user erasable DEKs for crypto-shredding.',
      ],
      example: {
        filename: 'src/modules/privacy/eraseUser.ts',
        snippet: `// Crypto-shredding: deleting the user's DEK renders past encrypted log PII unreadable
await db.transaction(async (tx) => {
  await tx.query('DELETE FROM user_encryption_keys WHERE user_id = $1', [userId]);
  await tx.query("UPDATE users SET email = NULL, name = 'Deleted User' WHERE id = $1", [userId]);
});`,
      },
      relatedTerms: ['pii', 'dek', 'kms'],
    },
  },
  {
    id: 'dek',
    term: 'DEK',
    fullName: 'Data Encryption Key',
    shortTooltip: 'A DEK is a per-record or per-user symmetric key used to encrypt PII and deleted for crypto-shredding.',
    category: 'security',
    drawer: {
      plainEnglish:
        'In envelope encryption, each user receives an AES Data Encryption Key encrypted by your cloud KMS master key. Deleting that user\'s DEK makes all of their encrypted event history unreadable.',
      howItsUsed: [
        'Per-user DEKs enable crypto-shredding for GDPR erasure across immutable event logs and backups.',
      ],
      example: {
        filename: 'src/crypto/encryptField.ts',
        snippet: `import { createCipheriv, randomBytes } from 'node:crypto';

export function encryptWithDek(plaintext: string, dek: Buffer) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', dek, iv);
  const enc = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  return { iv: iv.toString('hex'), tag: cipher.getAuthTag().toString('hex'), data: enc.toString('hex') };
}`,
      },
      relatedTerms: ['kms', 'gdpr', 'pii'],
    },
  },
  {
    id: 'kms',
    term: 'KMS',
    fullName: 'Key Management Service',
    shortTooltip: 'A KMS is a managed cloud key vault such as AWS KMS or GCP KMS that stores master keys and wraps DEKs.',
    category: 'security',
    drawer: {
      plainEnglish:
        'KMS stores your root encryption keys inside tamper-resistant hardware. Master keys never appear in `.env` files or Git repositories.',
      howItsUsed: [
        'KMS generates and unwraps per-user DEKs and encrypts database and S3 secrets at rest.',
      ],
      example: {
        filename: 'src/crypto/kms.ts',
        snippet: `const { Plaintext, CiphertextBlob } = await kms.send(
  new GenerateDataKeyCommand({ KeyId: process.env.KMS_KEY_ID, KeySpec: 'AES_256' })
); // Store CiphertextBlob in DB; use Plaintext DEK in memory only`,
      },
      relatedTerms: ['dek', 'iam', 'gdpr'],
    },
  },
  {
    id: 'pci',
    term: 'PCI',
    fullName: 'Payment Card Industry (PCI-DSS)',
    shortTooltip: 'PCI-DSS is the security compliance standard for systems that store, process, or transmit credit card numbers.',
    category: 'security',
    drawer: {
      plainEnglish:
        'Any server or database that touches raw credit card numbers falls under PCI-DSS audits. Teams reduce PCI scope by tokenizing cards in the browser with Stripe Elements or isolating card storage in one locked-down microservice.',
      howItsUsed: [
        'Let Stripe or Adyen tokenize cards in the browser so raw card numbers never reach your backend.',
        'Large fintech companies isolate card vaults inside dedicated microservices and private network zones.',
      ],
      example: {
        filename: 'src/billing/charge.ts',
        snippet: `// Pass an opaque Stripe paymentMethodId — never raw PAN/CVV numbers!
await stripe.paymentIntents.create(
  { amount: 1999, currency: 'usd', payment_method: paymentMethodId, confirm: true },
  { idempotencyKey }
);`,
      },
      relatedTerms: ['soc2', 'mtls', 'pii'],
    },
  },
  {
    id: 'soc2',
    term: 'SOC2',
    fullName: 'System and Organization Controls 2',
    shortTooltip: 'SOC2 is a B2B security audit covering access controls, encryption, change review, and audit logging.',
    category: 'security',
    drawer: {
      plainEnglish:
        'Enterprise B2B customers request SOC2 reports to verify that your SaaS enforces tenant isolation, least-privilege access, immediate employee offboarding, and tamper-evident audit logs.',
      howItsUsed: [
        'Record security-sensitive actions such as role updates, data exports, and logins in an append-only `audit_logs` table.',
        'Revoke terminated users\' access immediately rather than waiting on slow asynchronous RBAC propagation.',
      ],
      example: {
        filename: 'src/modules/audit/logAction.ts',
        snippet: `await db.query(
  \`INSERT INTO audit_logs (org_id, actor_id, action, target_id)
   VALUES ($1, $2, $3, $4)\`,
  [orgId, actorId, 'ROLE_REVOKED', targetUserId]
);`,
      },
      relatedTerms: ['rbac', 'rls', 'sso', 'pci'],
    },
  },
  {
    id: 'sso',
    term: 'SSO',
    fullName: 'Single Sign-On',
    shortTooltip: 'SSO lets employees sign into your SaaS using a company identity provider such as Okta or Google Workspace.',
    category: 'security',
    drawer: {
      plainEnglish:
        'SSO delegates password and MFA verification to a customer company\'s identity provider, such as Okta, Azure AD, or Google. IT administrators can then revoke a departing employee\'s access from one central dashboard.',
      howItsUsed: [
        'Teams integrate SSO using OIDC or SAML libraries or auth providers such as WorkOS, Auth0, Clerk, or Firebase Auth.',
      ],
      example: {
        filename: 'src/auth/oidcCallback.ts',
        snippet: `// Exchange verified OIDC code for claims, then create a local tenant session
const { sub, email } = await verifyOidcIdToken(code);
const session = await createSession({ providerSub: sub, email, orgId });`,
      },
      relatedTerms: ['jwt', 'mfa', 'soc2'],
    },
  },
  {
    id: 'mfa',
    term: 'MFA',
    fullName: 'Multi-Factor Authentication',
    shortTooltip: 'MFA requires a second proof of identity, such as a passkey or authenticator code, in addition to a password.',
    category: 'security',
    drawer: {
      plainEnglish:
        'MFA protects accounts after a password leak by requiring a second factor, such as a TOTP authenticator code or a WebAuthn passkey. The Auth module owns and verifies those secrets.',
      howItsUsed: [
        'Keep MFA secrets isolated inside the Auth bounded context so Billing and Projects never read them.',
      ],
      example: {
        filename: 'src/modules/auth/verifyMfa.ts',
        snippet: `const valid = verifyTotpCode(userAuth.mfaSecret, req.body.code);
if (!valid) return res.status(401).json({ error: 'Invalid MFA code' });`,
      },
      relatedTerms: ['sso', 'jwt', 'soc2'],
    },
  },

  // =========================================================================
  // RELIABILITY, PERFORMANCE & OPS
  // =========================================================================
  {
    id: 'p95',
    term: 'p95',
    aliases: ['p50', 'p99'],
    fullName: 'Latency Percentiles (p50 / p95 / p99)',
    shortTooltip: 'Latency percentiles show the response time met by 50%, 95%, or 99% of requests and expose tail slowness.',
    category: 'reliability',
    drawer: {
      plainEnglish:
        'An 80 ms average can hide a 4-second delay for 1 in 100 users. `p50` is the median response time, while `p95` and `p99` measure the slowest 5% and 1% of requests.',
      howItsUsed: [
        'Set alerts and performance budgets on `p95` and `p99` latency rather than averages.',
        'Unindexed database queries and serverless cold starts show up immediately in `p99`.',
      ],
      example: {
        filename: 'src/metrics/recordLatency.ts',
        snippet: `const start = performance.now();
await next();
const durationMs = Math.round(performance.now() - start);
// Feed into Prometheus/OpenTelemetry histogram to compute p50/p95/p99
httpDurationHistogram.record(durationMs, { route: req.routePath });`,
      },
      relatedTerms: ['slo', 'qps', 'ttft'],
    },
  },
  {
    id: 'slo',
    term: 'SLO',
    aliases: ['SLOs'],
    fullName: 'Service Level Objective',
    shortTooltip: 'An SLO is an internal reliability target, such as 99.9% uptime, that guides engineering priorities.',
    category: 'reliability',
    drawer: {
      plainEnglish:
        'An SLO defines how reliable a service must be, such as a 99.9% success rate or `p95` under 250 ms. The remaining 0.1%, about 43 minutes per month, is your error budget, and when it runs low you pause feature work to fix reliability.',
      howItsUsed: [
        'Availability compounds across synchronous hops. Five sequential 99.9% calls drop combined uptime to about 99.5%.',
      ],
      example: {
        filename: 'src/ops/availabilityMath.ts',
        snippet: `// Compounding availability across N synchronous microservice hops
const combinedAvailability = (perServiceSlo: number, hops: number) =>
  Math.pow(perServiceSlo, hops); // (0.999)^5 = 0.9950 (~3.6 hrs downtime/mo!)`,
      },
      relatedTerms: ['sla', 'p95', 'sre', 'nfr'],
    },
  },
  {
    id: 'sla',
    term: 'SLA',
    aliases: ['SLAs'],
    fullName: 'Service Level Agreement',
    shortTooltip: 'An SLA is a contractual uptime commitment to customers that is usually looser than internal SLOs.',
    category: 'reliability',
    drawer: {
      plainEnglish:
        'An SLA is a legal contract with customers that often carries billing credits if breached. Set your internal SLO stricter than your public SLA so alerts fire before you miss customer commitments.',
      howItsUsed: [
        'Teams often promise customers a 99.5% SLA while targeting an internal 99.9% SLO.',
      ],
      example: {
        filename: 'docs/reliability-targets.md',
        snippet: `- Customer SLA: 99.5% monthly uptime (contractual)
- Internal SLO: 99.9% monthly uptime (triggers reliability sprint before SLA risk)`,
      },
      relatedTerms: ['slo', 'rpo', 'rto', 'sre'],
    },
  },
  {
    id: 'rpo',
    term: 'RPO',
    fullName: 'Recovery Point Objective',
    shortTooltip: 'RPO is the maximum amount of recent data loss, measured in time such as 5 minutes, acceptable in a disaster.',
    category: 'reliability',
    drawer: {
      plainEnglish:
        'RPO defines how many minutes of recent writes a system can afford to lose if the primary database fails. Nightly backups give a 24-hour RPO, while continuous WAL archiving achieves a near-zero RPO.',
      howItsUsed: [
        'RPO targets determine backup frequency and whether you need synchronous or asynchronous database replication.',
      ],
      example: {
        filename: 'infra/backup-policy.md',
        snippet: `- RPO = 5 min -> Continuous Postgres WAL archiving to off-site S3
- Verify quarterly by restoring into a staging database!`,
      },
      relatedTerms: ['rto', 'wal', 'multi-az'],
    },
  },
  {
    id: 'rto',
    term: 'RTO',
    fullName: 'Recovery Time Objective',
    shortTooltip: 'RTO is the maximum acceptable downtime, such as 30 minutes, to restore service after a major outage.',
    category: 'reliability',
    drawer: {
      plainEnglish:
        'RTO defines how fast engineers must restore service after a major outage. Automated Multi-AZ failover achieves a 1 to 2 minute RTO, while restoring a large backup manually can take hours.',
      howItsUsed: [
        'Verify your actual RTO with regular restore drills because an untested backup cannot be trusted during an outage.',
      ],
      example: {
        filename: 'infra/dr-drill.md',
        snippet: `# Quarterly DR Drill
1. Restore latest snapshot + WAL into isolated staging RDS
2. Measure elapsed time (must stay < 30 min RTO)
3. Run smoke tests on login & checkout`,
      },
      relatedTerms: ['rpo', 'multi-az', 'slo'],
    },
  },
  {
    id: 'multi-az',
    term: 'Multi-AZ',
    aliases: ['AZ'],
    fullName: 'Multiple Availability Zones',
    shortTooltip: 'Multi-AZ deployments run replicas across separate physical data centers in one region for automatic failover.',
    category: 'reliability',
    drawer: {
      plainEnglish:
        'Cloud regions contain isolated data centers called Availability Zones with independent power and cooling. Running two or more stateless application pods with a Multi-AZ database survives an entire data-center outage.',
      howItsUsed: [
        'Multi-AZ is the standard high-availability setup and costs less than active-active multi-region deployments.',
        'Watch cross-AZ data transfer fees in chatty microservice clusters.',
      ],
      example: {
        filename: 'infra/rds-ha.tf',
        snippet: `resource "aws_db_instance" "primary" {
  engine   = "postgres"
  multi_az = true # synchronous standby in a separate physical data center
}`,
      },
      relatedTerms: ['rto', 'rpo', 'rds', 'lb'],
    },
  },
  {
    id: 'sigterm',
    term: 'SIGTERM',
    fullName: 'Signal Terminate',
    shortTooltip: 'SIGTERM is the OS shutdown signal sent before stopping a container so active requests can finish.',
    category: 'ops',
    drawer: {
      plainEnglish:
        'Before Kubernetes or a cloud host replaces a container during a deploy, it sends `SIGTERM` and waits about 30 seconds. Handling `SIGTERM` lets your server finish active payments and queue jobs instead of cutting off live connections.',
      howItsUsed: [
        'When `SIGTERM` arrives, return `503` from `/readyz`, stop accepting new HTTP connections, finish in-flight work, close database pools, and exit with code `0`.',
      ],
      example: {
        filename: 'src/shutdown.ts',
        snippet: `process.on('SIGTERM', async () => {
  isShuttingDown = true; // /readyz now returns 503
  await new Promise((done) => server.close(done));
  await db.end();
  process.exit(0);
});`,
      },
      relatedTerms: ['lb', 'ws'],
    },
  },
  {
    id: 'ci-cd',
    term: 'CI/CD',
    aliases: ['CI', 'CD'],
    fullName: 'Continuous Integration / Continuous Delivery',
    shortTooltip: 'CI/CD pipelines automate linting, testing, contract checks, and deployments on every code change.',
    category: 'ops',
    drawer: {
      plainEnglish:
        'CI runs typechecks, unit tests, contract tests, and module boundary lints on every pull request. CD automates Rolling, Blue-Green, or Canary rollouts to production.',
      howItsUsed: [
        'CI enforces Modular Monolith import boundaries with ESLint and runs Event Schema Registry checks before merge.',
        'Microservices need independent CI/CD pipelines per service so teams deploy without blocking each other.',
      ],
      example: {
        filename: '.github/workflows/ci.yml',
        snippet: `steps:
  - run: npm ci
  - run: npm run lint       # blocks cross-module boundary leaks
  - run: npm run typecheck
  - run: npm test           # unit + contract tests`,
      },
      relatedTerms: ['sre', 'adr'],
    },
  },
  {
    id: 'qps',
    term: 'QPS',
    fullName: 'Queries Per Second',
    shortTooltip: 'QPS measures how many requests or queries arrive at a backend every second.',
    category: 'ops',
    drawer: {
      plainEnglish:
        'QPS measures traffic throughput by dividing daily requests by 86,400 seconds. Multiply average QPS by a peak factor of 3x to 10x when sizing your backend, since most early applications stay well under 200 peak QPS.',
      howItsUsed: [
        'Estimating average and peak QPS helps teams size databases and compute before adding distributed infrastructure.',
      ],
      example: {
        filename: 'scripts/estimateQps.ts',
        snippet: `const dailyRequests = dau * requestsPerUserPerDay;
const avgQps = dailyRequests / 86_400;
const peakQps = avgQps * 5; // plan for 5x rush-hour spikes`,
      },
      relatedTerms: ['dau', 'rpm', 'nfr'],
    },
  },
  {
    id: 'dau',
    term: 'DAU',
    fullName: 'Daily Active Users',
    shortTooltip: 'DAU is the count of unique users who interact with an application during a typical day.',
    category: 'ops',
    drawer: {
      plainEnglish:
        'DAU is the starting number for capacity planning. Multiply DAU by average requests per user per day and divide by 86,400 seconds to calculate average QPS.',
      howItsUsed: [
        'At 25,000 DAU and 40 requests per user per day, an application handles 1 million requests per day, or about 11.6 average QPS, which fits one Modular Monolith.',
      ],
      example: {
        filename: 'scripts/sizing.ts',
        snippet: `const avgQps = (25_000 * 40) / 86_400; // ~11.6 req/sec`,
      },
      relatedTerms: ['qps', 'nfr'],
    },
  },
  {
    id: 'rpm',
    term: 'RPM',
    fullName: 'Requests Per Minute',
    shortTooltip: 'RPM is a rate-limit unit counting requests per minute, commonly enforced by LLM and CRM APIs.',
    category: 'ops',
    drawer: {
      plainEnglish:
        'External APIs such as OpenAI, HubSpot, and Stripe cap how many requests your workers can send per minute. Unthrottled bursts trigger HTTP `429 Too Many Requests` responses.',
      howItsUsed: [
        'Configure your worker queue rate limiter to match the provider\'s RPM quota, and delay `429` retries using the `Retry-After` header.',
      ],
      example: {
        filename: 'src/workers/llmQueue.ts',
        snippet: `// BullMQ worker capped to respect a 300 RPM (5 req/sec) LLM quota
const worker = new Worker('embed-docs', processDoc, {
  limiter: { max: 5, duration: 1_000 },
});`,
      },
      relatedTerms: ['qps', 'llm', 'dlq'],
    },
  },
  {
    id: 'ttft',
    term: 'TTFT',
    fullName: 'Time To First Token',
    shortTooltip: 'TTFT measures how quickly an AI endpoint returns the first streamed token to the user.',
    category: 'reliability',
    drawer: {
      plainEnglish:
        'In LLM chat applications, waiting 15 seconds for a full response blocks the user from reading anything until generation finishes. Streaming tokens over SSE brings TTFT under 1 second while the rest of the response arrives live.',
      howItsUsed: [
        'Serve interactive AI chat with Server-Sent Events on a dedicated web or streaming service.',
      ],
      example: {
        filename: 'src/routes/chatStream.ts',
        snippet: `res.setHeader('Content-Type', 'text/event-stream');
for await (const chunk of llm.stream(prompt)) {
  res.write(\`data: \${JSON.stringify({ token: chunk.text })}\\n\\n\`);
}
res.end();`,
      },
      relatedTerms: ['sse', 'llm', 'p95'],
    },
  },
  {
    id: 'llm',
    term: 'LLM',
    aliases: ['LLMs'],
    fullName: 'Large Language Model',
    shortTooltip: 'An LLM is a generative AI model such as Gemini or GPT that streams slow responses under strict RPM limits.',
    category: 'architecture',
    drawer: {
      plainEnglish:
        'LLM APIs behave differently from fast SQL queries. Calls take 5 to 40 seconds, stream tokens incrementally, and enforce RPM quotas, which calls for asynchronous worker pipelines and SSE streaming.',
      howItsUsed: [
        'Use event-driven rate-limited workers for batch ingestion steps such as OCR, chunking, and embedding, and use SSE for live chat.',
      ],
      example: {
        filename: 'src/ai/embedWithBackoff.ts',
        snippet: `const resp = await fetch(EMBED_API, { method: 'POST', body: JSON.stringify({ text }) });
if (resp.status === 429) {
  await job.moveToDelayed(Date.now() + Number(resp.headers.get('retry-after') ?? 5) * 1000);
}`,
      },
      relatedTerms: ['sse', 'ttft', 'rpm', 'eda'],
    },
  },
  {
    id: 'ml',
    term: 'ML',
    fullName: 'Machine Learning',
    shortTooltip: 'ML models handle prediction and ranking, often in Python on GPU servers isolated from core web routes.',
    category: 'architecture',
    drawer: {
      plainEnglish:
        'ML services for ranking, fraud detection, or recommendations often run in Python on dedicated CPU or GPU servers. Isolating them behind a short timeout and fallback protects core web latency.',
      howItsUsed: [
        'Wrap non-critical ML calls such as recommendations in a short timeout with a cached fallback list.',
      ],
      example: {
        filename: 'home-bff/src/getPicks.ts',
        snippet: `const picks = await fetchJsonWithTimeout('http://recs-ml-svc/rank', 250)
  .catch(() => TRENDING_FALLBACK);`,
      },
      relatedTerms: ['bff', 'llm'],
    },
  },
  {
    id: 'iot',
    term: 'IoT',
    fullName: 'Internet of Things',
    shortTooltip: 'IoT systems connect physical devices such as sensors and thermostats that emit continuous telemetry.',
    category: 'architecture',
    drawer: {
      plainEnglish:
        'IoT platforms ingest tens of thousands of sensor readings per second. Event-driven streams such as Kafka or Event Hubs partitioned by `deviceId` separate real-time alerting from long-term archival consumers.',
      howItsUsed: [
        'Partition telemetry topics by `deviceId` so readings from each physical device stay in order.',
      ],
      example: {
        filename: 'ingest/src/publishReading.ts',
        snippet: `await kafkaProducer.send({
  topic: 'sensor.readings',
  messages: [{ key: reading.deviceId, value: JSON.stringify(reading) }],
});`,
      },
      relatedTerms: ['eda', 'fifo', 'qps'],
    },
  },
  {
    id: 'io',
    term: 'I/O',
    fullName: 'Input / Output',
    shortTooltip: 'I/O is time spent waiting on networks, databases, or disks, which Node.js handles without blocking.',
    category: 'ops',
    drawer: {
      plainEnglish:
        'Node.js handles thousands of concurrent I/O waits on PostgreSQL, Redis, or HTTP on one thread. Heavy synchronous CPU work such as PDF generation or CSV hashing blocks the event loop for all active requests.',
      howItsUsed: [
        'Keep HTTP routes I/O-bound and move heavy CPU jobs into background worker processes or serverless functions.',
      ],
      example: {
        filename: 'src/routes/export.ts',
        snippet: `// Fast I/O-bound route: enqueues heavy CPU job in <5ms
await reportQueue.add('csv-export', { orgId });
return res.status(202).json({ status: 'queued' });`,
      },
      relatedTerms: ['oom', 'gc', 'faas'],
    },
  },
  {
    id: 'oom',
    term: 'OOM',
    fullName: 'Out of Memory',
    shortTooltip: 'An OOM kill occurs when a process exceeds its RAM limit and the OS terminates it with SIGKILL.',
    category: 'reliability',
    drawer: {
      plainEnglish:
        'When a container loads a 100,000-row export or an unbounded in-memory queue into RAM, the OS terminates the process immediately with `OOMKilled` and drops all active requests.',
      howItsUsed: [
        'Stream large files and CSV exports chunk by chunk, enforce maximum page sizes, and cap queue depths.',
      ],
      example: {
        filename: 'src/workers/streamCsv.ts',
        snippet: `// Stream rows directly to S3 instead of building a huge string in RAM
for await (const row of db.cursor('SELECT id, title FROM tasks WHERE org_id = $1', [orgId])) {
  uploadStream.write(\`\${row.id},\${row.title}\\n\`);
}`,
      },
      relatedTerms: ['gc', 'io', 's3'],
    },
  },
  {
    id: 'gc',
    term: 'GC',
    fullName: 'Garbage Collection',
    shortTooltip: 'Garbage collection reclaims unused memory in Node.js, Java, and Go and can briefly pause execution.',
    category: 'reliability',
    drawer: {
      plainEnglish:
        'Managed runtimes periodically pause execution for milliseconds, or seconds under heavy allocation, to reclaim unused RAM. Those pauses can spike `p99` latency or let a distributed Redis lock expire mid-job.',
      howItsUsed: [
        'Avoid allocating large temporary arrays inside HTTP handlers, and attach fencing tokens when relying on distributed locks.',
      ],
      example: {
        filename: 'src/workers/fencedUpdate.sql',
        snippet: `-- Even if Worker A pauses for GC and its lock expires, stale token writes fail safely
UPDATE jobs SET result = $1, last_token = $2 WHERE id = $3 AND last_token < $2;`,
      },
      relatedTerms: ['oom', 'p95'],
    },
  },
  {
    id: 'vpc',
    term: 'VPC',
    fullName: 'Virtual Private Cloud',
    shortTooltip: 'A VPC is an isolated private cloud network where databases and internal services run off the public internet.',
    category: 'ops',
    drawer: {
      plainEnglish:
        'A VPC keeps private databases such as RDS PostgreSQL unreachable from the public internet. Attach serverless functions to a VPC only when they need direct access to private databases.',
      howItsUsed: [
        'Place databases in private subnets, and place API Gateways and Load Balancers in public subnets.',
      ],
      example: {
        filename: 'infra/vpc-layout.md',
        snippet: `Public Subnet  -> API Gateway / L7 Load Balancer / NAT Gateway
Private Subnet -> App Containers / RDS Postgres / Redis (no public IP)`,
      },
      relatedTerms: ['eni', 'nat', 'rds', 'iam'],
    },
  },
  {
    id: 'eni',
    term: 'ENI',
    fullName: 'Elastic Network Interface',
    shortTooltip: 'An ENI is a virtual network interface attached to cloud instances or VPC-connected serverless functions.',
    category: 'ops',
    drawer: {
      plainEnglish:
        'When a serverless function runs inside a private VPC, the cloud provider connects it through a virtual network interface called an ENI. Keeping non-database functions outside the VPC reduces cold starts and networking overhead.',
      howItsUsed: [
        'AWS Hyperplane ENIs sped up VPC Lambda startup, though skipping unneeded VPC attachments still simplifies networking.',
      ],
      relatedTerms: ['vpc', 'faas', 'nat'],
    },
  },
  {
    id: 'nat',
    term: 'NAT',
    fullName: 'Network Address Translation (Gateway)',
    shortTooltip: 'A NAT gateway lets servers in private cloud subnets make outbound calls to public APIs such as Stripe.',
    category: 'ops',
    drawer: {
      plainEnglish:
        'Containers inside a private VPC subnet have no public IP address. A NAT Gateway routes their outbound calls to external APIs such as Stripe or SendGrid, and cloud providers bill both fixed monthly fees and per-GB transfer charges.',
      howItsUsed: [
        'Include NAT Gateway hourly and data-transfer costs when estimating cloud bills for private-VPC microservices.',
      ],
      relatedTerms: ['vpc', 'ip', 'dns'],
    },
  },
  {
    id: 'sdk',
    term: 'SDK',
    aliases: ['SDKs'],
    fullName: 'Software Development Kit',
    shortTooltip: 'An SDK is an official client library such as AWS SDK v3 or the Stripe SDK for calling external services.',
    category: 'ops',
    drawer: {
      plainEnglish:
        'An SDK wraps raw HTTP authentication, serialization, and retries into typed methods. In serverless functions, import modular AWS SDK v3 sub-packages and initialize clients outside the handler to cut cold-start latency.',
      howItsUsed: [
        'Import modular packages such as `@aws-sdk/client-s3` instead of full bundles, and initialize `new S3Client()` once at module scope.',
      ],
      example: {
        filename: 'functions/upload.ts',
        snippet: `import { S3Client } from '@aws-sdk/client-s3'; // modular v3 import

const s3 = new S3Client({}); // initialized ONCE per warm container!
export async function handler() { /* reuse s3 */ }`,
      },
      relatedTerms: ['faas', 's3', 'api'],
    },
  },
  {
    id: 'sre',
    term: 'SRE',
    fullName: 'Site Reliability Engineering',
    shortTooltip: 'SRE is the engineering practice focused on production uptime, SLOs, observability, and deployment safety.',
    category: 'ops',
    drawer: {
      plainEnglish:
        'SRE applies software engineering to infrastructure operations. SRE teams automate CI/CD, alerting, distributed tracing, and disaster recovery drills. Microservice organizations usually need dedicated SRE or platform engineers.',
      howItsUsed: [
        'SRE teams monitor the four Golden Signals: latency at `p95` and `p99`, traffic in QPS, error rate, and saturation.',
      ],
      relatedTerms: ['slo', 'sla', 'ci-cd', 'p95'],
    },
  },
  {
    id: 'uuid',
    term: 'UUID',
    fullName: 'Universally Unique Identifier',
    shortTooltip: 'A UUID is a 128-bit unique identifier such as `550e8400-...` generated without a central database.',
    category: 'data',
    drawer: {
      plainEnglish:
        'UUIDs generated with `crypto.randomUUID()` or time-sortable UUIDv7 let clients, gateways, and event producers create globally unique values for `eventId`, `Idempotency-Key`, and `x-request-id` without querying a central database.',
      howItsUsed: [
        'Assign every published event an `eventId` from `crypto.randomUUID()` for consumer deduplication.',
        'Use time-ordered UUIDv7 instead of random UUIDv4 for high-write SQL primary keys so B-tree indexes stay compact.',
      ],
      example: {
        filename: 'src/shared/ids.ts',
        snippet: `import { randomUUID } from 'node:crypto';

const requestId = req.headers['x-request-id'] ?? randomUUID();`,
      },
      relatedTerms: ['eda', 'http', 'sql'],
    },
  },

  // =========================================================================
  // TOOLTIP-ONLY EVERYDAY / DOMAIN ABBREVIATIONS (clean hover, zero click clutter)
  // =========================================================================
  {
    id: 'ai',
    term: 'AI',
    fullName: 'Artificial Intelligence',
    shortTooltip: 'AI covers machine-driven reasoning, text generation, and classification systems, including LLMs and ML models.',
    category: 'general',
  },
  {
    id: 'aws',
    term: 'AWS',
    fullName: 'Amazon Web Services',
    shortTooltip: 'AWS is a cloud provider offering managed services including Lambda, S3, SQS, SNS, and RDS.',
    category: 'ops',
  },
  {
    id: 'b2b',
    term: 'B2B',
    fullName: 'Business-to-Business',
    shortTooltip: 'B2B software serves companies and organizations, typically with multi-tenant isolation, roles, and organization billing.',
    category: 'general',
  },
  {
    id: 'cpu',
    term: 'CPU',
    fullName: 'Central Processing Unit',
    shortTooltip: 'The CPU executes application instructions, and heavy synchronous CPU loops block Node.js\'s single event loop.',
    category: 'ops',
  },
  {
    id: 'crm',
    term: 'CRM',
    fullName: 'Customer Relationship Management',
    shortTooltip: 'A CRM platform such as HubSpot or Salesforce tracks sales leads and often syncs with backends through webhooks.',
    category: 'general',
  },
  {
    id: 'csv',
    term: 'CSV',
    fullName: 'Comma-Separated Values',
    shortTooltip: 'CSV is a plain-text spreadsheet format that backends usually generate asynchronously in background export workers.',
    category: 'general',
  },
  {
    id: 'dr',
    term: 'DR',
    fullName: 'Disaster Recovery',
    shortTooltip: 'Disaster recovery covers the backups, failover plans, and restore drills that meet RPO and RTO targets after major outages.',
    category: 'reliability',
  },
  {
    id: 'gb',
    term: 'GB',
    fullName: 'Gigabyte',
    shortTooltip: 'A gigabyte equals about 1 billion bytes, and serverless platforms bill compute usage in GB-seconds.',
    category: 'ops',
  },
  {
    id: 'gpu',
    term: 'GPU',
    fullName: 'Graphics Processing Unit',
    shortTooltip: 'A GPU is parallel compute hardware used for AI inference, ML model training, and video encoding.',
    category: 'ops',
  },
  {
    id: 'hr',
    term: 'HR',
    fullName: 'Human Resources',
    shortTooltip: 'HR software manages employee directories, leave approvals, and payroll workflows.',
    category: 'general',
  },
  {
    id: 'id',
    term: 'ID',
    aliases: ['IDs'],
    fullName: 'Identifier',
    shortTooltip: 'An ID is a unique key such as `userId`, `tripId`, or `eventId` that identifies one record or request.',
    category: 'general',
  },
  {
    id: 'it',
    term: 'IT',
    fullName: 'Information Technology',
    shortTooltip: 'IT teams manage an organization\'s internal systems, access controls, and security operations.',
    category: 'general',
  },
  {
    id: 'js',
    term: 'JS',
    fullName: 'JavaScript',
    shortTooltip: 'JavaScript is the dynamic programming language that runs in web browsers and Node.js backend runtimes.',
    category: 'general',
  },
  {
    id: 'kb',
    term: 'KB',
    fullName: 'Kilobyte',
    shortTooltip: 'A kilobyte equals about 1,024 bytes and is a common unit for measuring API JSON payload sizes.',
    category: 'ops',
  },
  {
    id: 'mvp',
    term: 'MVP',
    fullName: 'Minimum Viable Product',
    shortTooltip: 'An MVP is an initial product release built to validate customer value before investing in heavy scale.',
    category: 'general',
  },
  {
    id: 'npm',
    term: 'NPM',
    fullName: 'Node Package Manager',
    shortTooltip: 'NPM is the package registry and dependency manager for JavaScript and TypeScript projects.',
    category: 'ops',
  },
  {
    id: 'ocr',
    term: 'OCR',
    fullName: 'Optical Character Recognition',
    shortTooltip: 'OCR extracts searchable text from scanned receipts, images, or PDFs in CPU-heavy background jobs.',
    category: 'general',
  },
  {
    id: 'os',
    term: 'OS',
    fullName: 'Operating System',
    shortTooltip: 'An operating system such as Linux runs on cloud servers and is patched by managed serverless platforms.',
    category: 'ops',
  },
  {
    id: 'pdf',
    term: 'PDF',
    aliases: ['PDFs'],
    fullName: 'Portable Document Format',
    shortTooltip: 'PDF is a fixed-layout document format whose CPU-heavy generation belongs in background workers rather than HTTP handlers.',
    category: 'general',
  },
  {
    id: 'png',
    term: 'PNG',
    fullName: 'Portable Network Graphics',
    shortTooltip: 'PNG is a lossless image format often resized or generated by asynchronous media worker functions.',
    category: 'general',
  },
  {
    id: 'pos',
    term: 'POS',
    fullName: 'Point of Sale',
    shortTooltip: 'POS terminal software runs in stores and restaurants and receives live online order updates.',
    category: 'general',
  },
  {
    id: 'ram',
    term: 'RAM',
    fullName: 'Random Access Memory',
    shortTooltip: 'RAM is fast volatile server memory that clears whenever a server crashes or a container restarts.',
    category: 'ops',
  },
  {
    id: 'sam',
    term: 'SAM',
    aliases: ['AWS SAM'],
    fullName: 'AWS Serverless Application Model',
    shortTooltip: 'AWS SAM is an AWS framework and CLI for defining, testing, and deploying Lambda functions, APIs, and queues.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'AWS SAM extends CloudFormation with shorthand resources such as `AWS::Serverless::Function`. You declare Lambda functions, API Gateway routes, SQS queues, and least-privilege IAM policies in one `template.yaml` file.',
      howItsUsed: [
        'Run `sam local start-api` to test Lambda handlers locally in Docker before deploying to AWS.',
      ],
      relatedTerms: ['aws-lambda', 'serverless-framework', 'faas', 'iam'],
      officialLinks: [
        { label: 'AWS SAM Developer Guide', url: 'https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/what-is-sam.html' },
      ],
    },
  },
  {
    id: 'sms',
    term: 'SMS',
    fullName: 'Short Message Service',
    shortTooltip: 'Background consumers send SMS text alerts asynchronously so checkout requests do not wait on mobile carriers.',
    category: 'general',
  },
  {
    id: 'tldr',
    term: 'TL;DR',
    fullName: "Too Long; Didn't Read",
    shortTooltip: 'TL;DR marks a short two-sentence summary of the main takeaway.',
    category: 'general',
  },
  {
    id: 'ts',
    term: 'TS',
    fullName: 'TypeScript',
    shortTooltip: 'TypeScript is a statically typed superset of JavaScript used throughout this course\'s backend examples.',
    category: 'general',
  },
  {
    id: 'tv',
    term: 'TV',
    fullName: 'Television',
    shortTooltip: 'Smart TV and living-room applications consume backend APIs alongside web and mobile clients.',
    category: 'general',
  },
  {
    id: 'uhd',
    term: 'UHD',
    fullName: 'Ultra High Definition (4K)',
    shortTooltip: 'UHD is a high-bitrate 4K video tier that streaming backends verify against user subscription entitlements.',
    category: 'general',
  },
  {
    id: 'ui',
    term: 'UI',
    fullName: 'User Interface',
    shortTooltip: 'The UI consists of the screens and interactive controls users see in a web or mobile application.',
    category: 'general',
  },
  {
    id: 'ux',
    term: 'UX',
    fullName: 'User Experience',
    shortTooltip: 'UX describes how fast, clear, and predictable a product is for end users.',
    category: 'general',
  },
  {
    id: 'vip',
    term: 'VIP',
    fullName: 'Very Important Person',
    shortTooltip: 'A VIP account is a high-tier or enterprise customer that may require dedicated isolation or priority SLAs.',
    category: 'general',
  },
  {
    id: 'vm',
    term: 'VM',
    aliases: ['VMs'],
    fullName: 'Virtual Machine',
    shortTooltip: 'A virtual machine is an always-on cloud server running an operating system and backend processes.',
    category: 'ops',
  },
];

const ABBREVIATION_OFFICIAL_LINKS: Record<string, TermLink[]> = {
  api: [{ label: 'MDN Web APIs & HTTP Overview', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview' }],
  eda: [{ label: 'AWS Event-Driven Architecture Guide', url: 'https://aws.amazon.com/event-driven-architecture/' }],
  bff: [{ label: 'Microsoft Cloud Design Patterns: Backends for Frontends', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/backends-for-frontends' }],
  cqrs: [{ label: 'Microsoft Cloud Design Patterns: CQRS', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs' }],
  crud: [{ label: 'MDN HTTP Request Methods', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods' }],
  dto: [{ label: 'Martin Fowler: Data Transfer Object', url: 'https://martinfowler.com/eaaCatalog/dataTransferObject.html' }],
  faas: [
    { label: 'AWS Lambda Documentation', url: 'https://docs.aws.amazon.com/lambda/' },
    { label: 'Cloudflare Workers Documentation', url: 'https://developers.cloudflare.com/workers/' },
  ],
  adr: [{ label: 'Architectural Decision Records (ADR) Portal', url: 'https://adr.github.io/' }],
  nfr: [{ label: 'AWS Well-Architected Framework', url: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html' }],
  saas: [{ label: 'AWS SaaS Architecture Fundamentals', url: 'https://docs.aws.amazon.com/whitepapers/latest/saas-architecture-fundamentals/welcome.html' }],
  acid: [{ label: 'PostgreSQL Transaction Isolation & ACID Docs', url: 'https://www.postgresql.org/docs/current/transaction-iso.html' }],
  sql: [{ label: 'PostgreSQL SQL Language Reference', url: 'https://www.postgresql.org/docs/current/sql.html' }],
  nosql: [{ label: 'Amazon DynamoDB Core Components', url: 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.CoreComponents.html' }],
  db: [{ label: 'PostgreSQL Official Documentation', url: 'https://www.postgresql.org/docs/current/' }],
  rls: [{ label: 'PostgreSQL Row Security Policies Docs', url: 'https://www.postgresql.org/docs/current/ddl-rowsecurity.html' }],
  orm: [
    { label: 'Prisma Documentation', url: 'https://www.prisma.io/docs' },
    { label: 'Drizzle ORM Documentation', url: 'https://orm.drizzle.team/docs/overview' },
  ],
  fk: [{ label: 'PostgreSQL Foreign Key Constraints Docs', url: 'https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK' }],
  cdc: [{ label: 'Debezium CDC Documentation', url: 'https://debezium.io/documentation/' }],
  wal: [{ label: 'PostgreSQL Write-Ahead Logging (WAL) Docs', url: 'https://www.postgresql.org/docs/current/wal-intro.html' }],
  cap: [{ label: 'Jepsen: Consistency Models & CAP', url: 'https://jepsen.io/consistency' }],
  cp: [{ label: 'Jepsen: Strong Consistency & Linearizability', url: 'https://jepsen.io/consistency/models/linearizable' }],
  ap: [{ label: 'Jepsen: Eventual Consistency', url: 'https://jepsen.io/consistency/models' }],
  kv: [
    { label: 'Redis Data Types Documentation', url: 'https://redis.io/docs/latest/develop/data-types/' },
    { label: 'Cloudflare Workers KV Docs', url: 'https://developers.cloudflare.com/kv/' },
  ],
  ttl: [{ label: 'Redis EXPIRE Command Docs', url: 'https://redis.io/docs/latest/commands/expire/' }],
  dlq: [{ label: 'AWS SQS Dead-Letter Queues Docs', url: 'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html' }],
  sqs: [{ label: 'Amazon SQS Developer Guide', url: 'https://docs.aws.amazon.com/sqs/' }],
  sns: [{ label: 'Amazon SNS Developer Guide', url: 'https://docs.aws.amazon.com/sns/' }],
  fifo: [{ label: 'AWS SQS FIFO Queues Guide', url: 'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues.html' }],
  s3: [
    { label: 'Amazon S3 User Guide', url: 'https://docs.aws.amazon.com/s3/' },
    { label: 'Cloudflare R2 Documentation', url: 'https://developers.cloudflare.com/r2/' },
  ],
  rds: [
    { label: 'Amazon RDS User Guide', url: 'https://docs.aws.amazon.com/rds/' },
    { label: 'Amazon RDS Proxy Guide', url: 'https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.html' },
  ],
  json: [
    { label: 'JSON Official Specification', url: 'https://www.json.org/' },
    { label: 'PostgreSQL JSON & JSONB Types', url: 'https://www.postgresql.org/docs/current/datatype-json.html' },
  ],
  http: [{ label: 'MDN HTTP Documentation', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP' }],
  rest: [{ label: 'RFC 9110: HTTP Semantics', url: 'https://www.rfc-editor.org/rfc/rfc9110.html' }],
  grpc: [{ label: 'gRPC Official Documentation', url: 'https://grpc.io/docs/' }],
  rpc: [{ label: 'gRPC Core Concepts & RPC Life Cycle', url: 'https://grpc.io/docs/what-is-grpc/core-concepts/' }],
  apq: [{ label: 'Apollo Automatic Persisted Queries Docs', url: 'https://www.apollographql.com/docs/apollo-server/performance/apq/' }],
  sse: [{ label: 'MDN Server-Sent Events Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events' }],
  ws: [{ label: 'MDN WebSockets API Documentation', url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API' }],
  cdn: [
    { label: 'MDN HTTP Caching Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching' },
    { label: 'Cloudflare CDN Documentation', url: 'https://developers.cloudflare.com/cache/' },
  ],
  dns: [{ label: 'Kubernetes DNS for Services and Pods', url: 'https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/' }],
  l4: [{ label: 'AWS Network Load Balancer (L4) Docs', url: 'https://docs.aws.amazon.com/elasticloadbalancing/latest/network/introduction.html' }],
  l7: [
    { label: 'AWS Application Load Balancer (L7) Docs', url: 'https://docs.aws.amazon.com/elasticloadbalancing/latest/application/introduction.html' },
    { label: 'NGINX Reverse Proxy Guide', url: 'https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/' },
  ],
  lb: [{ label: 'AWS Elastic Load Balancing Documentation', url: 'https://docs.aws.amazon.com/elasticloadbalancing/' }],
  tcp: [{ label: 'MDN Transmission Control Protocol (TCP)', url: 'https://developer.mozilla.org/en-US/docs/Glossary/TCP' }],
  tls: [{ label: 'MDN Transport Layer Security (TLS)', url: 'https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Transport_Layer_Security' }],
  mtls: [{ label: 'Istio Mutual TLS Security Concepts', url: 'https://istio.io/latest/docs/concepts/security/#mutual-tls-authentication' }],
  cors: [{ label: 'MDN Cross-Origin Resource Sharing (CORS)', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS' }],
  ip: [{ label: 'MDN X-Forwarded-For & Proxy Trust', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Forwarded-For' }],
  uri: [{ label: 'MDN Identifying Resources on the Web (URI/URL)', url: 'https://developer.mozilla.org/en-US/docs/Web/URI' }],
  mime: [{ label: 'MDN MIME Types Reference', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/MIME_types' }],
  jwt: [
    { label: 'RFC 7519: JSON Web Token (JWT)', url: 'https://datatracker.ietf.org/doc/html/rfc7519' },
    { label: 'JWT.io Introduction', url: 'https://jwt.io/introduction' },
  ],
  hmac: [{ label: 'Node.js crypto.createHmac() Docs', url: 'https://nodejs.org/api/crypto.html#cryptocreatehmacalgorithm-key-options' }],
  'sha-256': [{ label: 'Node.js crypto.createHash() Docs', url: 'https://nodejs.org/api/crypto.html#cryptocreatehashalgorithm-options' }],
  idor: [{ label: 'OWASP API1: Broken Object Level Authorization (IDOR)', url: 'https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/' }],
  rbac: [{ label: 'OWASP Authorization Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html' }],
  abac: [{ label: 'NIST Guide to Attribute Based Access Control (ABAC)', url: 'https://csrc.nist.gov/publications/detail/sp/800-162/final' }],
  iam: [{ label: 'AWS IAM Best Practices', url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html' }],
  waf: [
    { label: 'AWS WAF Documentation', url: 'https://docs.aws.amazon.com/waf/' },
    { label: 'Cloudflare WAF Documentation', url: 'https://developers.cloudflare.com/waf/' },
  ],
  ddos: [{ label: 'OWASP Denial of Service Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html' }],
  pii: [{ label: 'OWASP Logging & PII Protection Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html' }],
  gdpr: [{ label: 'Official GDPR Overview & Right to Erasure', url: 'https://gdpr.eu/right-to-be-forgotten/' }],
  dek: [{ label: 'AWS KMS Envelope Encryption Concepts', url: 'https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html#enveloping' }],
  kms: [{ label: 'AWS Key Management Service (KMS) Docs', url: 'https://docs.aws.amazon.com/kms/' }],
  pci: [{ label: 'PCI Security Standards Council', url: 'https://www.pcisecuritystandards.org/' }],
  soc2: [{ label: 'AICPA SOC 2 Trust Services Criteria', url: 'https://www.aicpa-cima.com/topic/audit-assurance/audit-and-assurance-greater-than-soc-2' }],
  sso: [{ label: 'OpenID Connect Overview', url: 'https://openid.net/developers/how-connect-works/' }],
  mfa: [{ label: 'OWASP Multifactor Authentication Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html' }],
  p95: [{ label: 'Google SRE Book: Monitoring Distributed Systems', url: 'https://sre.google/sre-book/monitoring-distributed-systems/' }],
  slo: [{ label: 'Google SRE Book: Service Level Objectives', url: 'https://sre.google/sre-book/service-level-objectives/' }],
  sla: [{ label: 'Google SRE Workbook: Implementing SLOs & SLAs', url: 'https://sre.google/workbook/implementing-slos/' }],
  rpo: [{ label: 'AWS Disaster Recovery Options (RPO & RTO)', url: 'https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/recovery-objectives.html' }],
  rto: [{ label: 'AWS Well-Architected Reliability Pillar', url: 'https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html' }],
  'multi-az': [{ label: 'Amazon RDS Multi-AZ Deployments Docs', url: 'https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html' }],
  sigterm: [{ label: 'Node.js Process Signal Events Docs', url: 'https://nodejs.org/api/process.html#signal-events' }],
  'ci-cd': [{ label: 'GitHub Actions Documentation', url: 'https://docs.github.com/en/actions' }],
  qps: [{ label: 'Google SRE Book: Load Balancing & Capacity Planning', url: 'https://sre.google/sre-book/load-balancing-frontend/' }],
  dau: [{ label: 'AWS Well-Architected Performance Efficiency Pillar', url: 'https://docs.aws.amazon.com/wellarchitected/latest/performance-efficiency-pillar/welcome.html' }],
  rpm: [{ label: 'MDN HTTP 429 Too Many Requests & Retry-After', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429' }],
  ttft: [{ label: 'MDN Server-Sent Events for Streaming Responses', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events' }],
  llm: [{ label: 'Google Gemini API Documentation', url: 'https://ai.google.dev/gemini-api/docs' }],
  ml: [{ label: 'Google ML Rules & Production Systems', url: 'https://developers.google.com/machine-learning/guides/rules-of-ml' }],
  iot: [{ label: 'Apache Kafka Streaming & IoT Use Cases', url: 'https://kafka.apache.org/uses' }],
  io: [{ label: 'Node.js Overview of Blocking vs Non-Blocking I/O', url: 'https://nodejs.org/en/learn/asynchronous-work/overview-of-blocking-vs-non-blocking' }],
  oom: [{ label: 'Node.js Streams Documentation', url: 'https://nodejs.org/api/stream.html' }],
  gc: [{ label: 'V8 Garbage Collection & Memory Overview', url: 'https://v8.dev/blog/trash-talk' }],
  vpc: [{ label: 'Amazon VPC User Guide', url: 'https://docs.aws.amazon.com/vpc/' }],
  eni: [{ label: 'AWS Lambda VPC Networking Guide', url: 'https://docs.aws.amazon.com/lambda/latest/dg/configuration-vpc.html' }],
  nat: [{ label: 'Amazon VPC NAT Gateways Docs', url: 'https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html' }],
  sdk: [{ label: 'AWS SDK for JavaScript v3 Developer Guide', url: 'https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/welcome.html' }],
  sre: [{ label: 'Google Site Reliability Engineering (SRE) Books', url: 'https://sre.google/books/' }],
  uuid: [
    { label: 'RFC 9562: Universally Unique IDentifiers (UUIDs)', url: 'https://www.rfc-editor.org/rfc/rfc9562.html' },
    { label: 'MDN crypto.randomUUID()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID' },
  ],
};

export const ABBREVIATIONS: AbbreviationEntry[] = [
  ...BASE_ABBREVIATIONS.map((entry) => {
    const links = ABBREVIATION_OFFICIAL_LINKS[entry.id];
    if (!entry.drawer || !links || entry.drawer.officialLinks) return entry;
    return {
      ...entry,
      drawer: {
        ...entry.drawer,
        officialLinks: links,
      },
    };
  }),
  ...TECHNOLOGIES,
];

// Fast O(1) lookup by id or exact matched token
export const ABBREVIATION_BY_ID: Record<string, AbbreviationEntry> = {};
export const ABBREVIATION_BY_TOKEN: Record<string, AbbreviationEntry> = {};

const allTokens: string[] = [];

for (const entry of ABBREVIATIONS) {
  ABBREVIATION_BY_ID[entry.id] = entry;
  const tokens = [entry.term, ...(entry.aliases ?? [])];
  for (const token of tokens) {
    ABBREVIATION_BY_TOKEN[token] = entry;
    allTokens.push(token);
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Sort longest-first so CI/CD beats CI, Cloudflare Workers beats Cloudflare, AWS Lambda beats AWS/Lambda, etc.
const sortedTokens = [...new Set(allTokens)].sort((a, b) => b.length - a.length);

// Match tokens only when NOT immediately preceded or followed by an alphanumeric/underscore char
export const ABBREVIATION_REGEX = new RegExp(
  `(?<![A-Za-z0-9_])(${sortedTokens.map(escapeRegExp).join('|')})(?![A-Za-z0-9_])`,
  'g'
);
