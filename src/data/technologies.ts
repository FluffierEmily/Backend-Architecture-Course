import type { AbbreviationEntry } from './abbreviations';

export const TECHNOLOGIES: AbbreviationEntry[] = [
  // =========================================================================
  // DATABASES, CONNECTION POOLS, SEARCH & ORMS
  // =========================================================================
  {
    id: 'postgresql',
    term: 'PostgreSQL',
    aliases: ['Postgres'],
    fullName: 'Open-Source Relational Database',
    shortTooltip: 'Feature-rich ACID SQL database with JSONB, Row-Level Security (RLS), SKIP LOCKED queues, and logical replication.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'PostgreSQL is the default relational database for most modern backends. Beyond rock-solid ACID tables and joins, it ships with Row-Level Security for multi-tenant SaaS, JSONB for semi-structured fields, and logical WAL replication for CDC.',
      howItsUsed: [
        'Primary system of record for Modular Monoliths, billing ledgers, and transactional Outbox tables.',
        'Isolate modules with separate PostgreSQL schemas (`auth.*`, `billing.*`) or separate databases per Microservice.',
      ],
      example: {
        filename: 'migrations/001_module_schemas.sql',
        snippet: `CREATE SCHEMA IF NOT EXISTS billing;
CREATE TABLE billing.invoices (
  id UUID PRIMARY KEY,
  org_id UUID NOT NULL,
  total_cents INT NOT NULL CHECK (total_cents >= 0)
);`,
      },
      watchOut: 'In Serverless workloads, always connect through a connection pooler (PgBouncer, RDS Proxy, or Hyperdrive) so bursty invocations do not exhaust `max_connections`.',
      relatedTerms: ['sql', 'acid', 'rls', 'wal', 'pgbouncer', 'rds-proxy'],
      officialLinks: [
        { label: 'PostgreSQL Official Documentation', url: 'https://www.postgresql.org/docs/current/' },
        { label: 'PostgreSQL Row Security Policies', url: 'https://www.postgresql.org/docs/current/ddl-rowsecurity.html' },
      ],
    },
  },
  {
    id: 'sqlite',
    term: 'SQLite',
    aliases: ['better-sqlite3'],
    fullName: 'Embedded Relational SQL Database',
    shortTooltip: 'Zero-server file-based SQL database ideal for local prototypes, tests, edge apps, and lightweight single-node services.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'SQLite runs directly inside your application process reading a single `.db` file with full ACID transactions and zero network hops—making local development, integration tests, and single-node apps extraordinarily fast.',
      howItsUsed: [
        'Great for local Practice Projects and fast in-process integration tests (`better-sqlite3` in Node.js).',
        'Enable `PRAGMA journal_mode = WAL;` so concurrent reads never block writes.',
      ],
      example: {
        filename: 'src/shared/sqlite.ts',
        snippet: `import Database from 'better-sqlite3';

export const db = new Database('app.db');
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');`,
      },
      watchOut: 'Because SQLite lives on local disk, horizontal multi-server scaling requires moving to PostgreSQL (or using replicated SQLite solutions).',
      relatedTerms: ['sql', 'acid', 'postgresql', 'wal'],
      officialLinks: [
        { label: 'SQLite Official Documentation', url: 'https://www.sqlite.org/docs.html' },
        { label: 'SQLite Write-Ahead Logging (WAL)', url: 'https://www.sqlite.org/wal.html' },
      ],
    },
  },
  {
    id: 'mysql',
    term: 'MySQL',
    fullName: 'Relational SQL Database',
    shortTooltip: 'Widely deployed open-source relational database powering high-volume web applications.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'MySQL is a battle-tested ACID relational database (InnoDB engine) known for fast read-heavy web workloads and broad managed cloud support across AWS RDS, Google Cloud SQL, and PlanetScale.',
      howItsUsed: [
        'Transactional OLTP workloads with primary/read-replica scaling.',
        'Supports `SELECT ... FOR UPDATE SKIP LOCKED` (MySQL 8+) for safe transactional Outbox relays.',
      ],
      relatedTerms: ['sql', 'acid', 'rds', 'postgresql'],
      officialLinks: [
        { label: 'MySQL Official Documentation', url: 'https://dev.mysql.com/doc/' },
      ],
    },
  },
  {
    id: 'redis',
    term: 'Redis',
    aliases: ['Redis Streams'],
    fullName: 'In-Memory Data Store, Cache & Streams',
    shortTooltip: 'Sub-millisecond RAM store powering Cache-Aside lookups, rate limiters, Pub/Sub fan-out, BullMQ jobs, and Redis Streams.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Redis keeps data in memory for ~1–2ms reads and atomic counters. Beyond simple caching, its built-in data structures power sliding-window rate limiters, cross-pod WebSocket Pub/Sub, BullMQ job queues, and append-only Redis Streams.',
      howItsUsed: [
        'Cache-Aside layer in front of PostgreSQL with randomized TTL jitter to prevent cache stampedes.',
        'Lightweight event streaming (`Redis Streams`) or durable job queues (`BullMQ`) before adopting Kafka.',
      ],
      example: {
        filename: 'src/shared/redisStream.ts',
        snippet: `// Append an event to a Redis Stream (durable log with consumer groups)
await redis.xadd('orders:stream', '*', 'eventType', 'OrderPlaced', 'orderId', orderId);`,
      },
      watchOut: 'Always set a TTL on cache keys and configure an eviction policy (`allkeys-lru`) so Redis never runs out of memory.',
      relatedTerms: ['kv', 'ttl', 'bullmq', 'ws', 'postgresql'],
      officialLinks: [
        { label: 'Redis Official Documentation', url: 'https://redis.io/docs/latest/' },
        { label: 'Redis Streams Introduction', url: 'https://redis.io/docs/latest/develop/data-types/streams/' },
      ],
    },
  },
  {
    id: 'dynamodb',
    term: 'DynamoDB',
    fullName: 'Amazon DynamoDB (Managed NoSQL)',
    shortTooltip: 'Serverless AWS key-value & document database offering single-digit-millisecond reads over HTTP with zero connection pools.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'DynamoDB is AWS’s fully managed NoSQL store accessed over stateless HTTPS requests—making it a natural fit for high-concurrency AWS Lambda functions because it never suffers from TCP connection-pool exhaustion.',
      howItsUsed: [
        'High-scale key-access data like video playback progress, session tokens, and idempotency lock tables.',
        'Pairs natively with DynamoDB Streams to trigger downstream event-driven Lambdas.',
      ],
      watchOut: 'Model your exact partition/sort key access patterns upfront—DynamoDB does not support arbitrary SQL JOINs.',
      relatedTerms: ['nosql', 'kv', 'aws-lambda', 'faas'],
      officialLinks: [
        { label: 'Amazon DynamoDB Documentation', url: 'https://docs.aws.amazon.com/dynamodb/' },
        { label: 'DynamoDB Best Practices', url: 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/best-practices.html' },
      ],
    },
  },
  {
    id: 'mongodb',
    term: 'MongoDB',
    fullName: 'Document NoSQL Database',
    shortTooltip: 'JSON-like document database designed for flexible, nested schemas and horizontal sharding.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'MongoDB stores records as flexible BSON/JSON documents inside collections—handy when data is naturally tree-shaped (like CMS blocks or product catalogs with wildly varying attributes) and rarely joined across tables.',
      howItsUsed: [
        'Document-centric catalog, content management, or activity-log microservices.',
        'Keep strict document validation schemas (e.g., Zod + JSON Schema) so documents do not drift into inconsistent shapes.',
      ],
      relatedTerms: ['nosql', 'json', 'postgresql'],
      officialLinks: [
        { label: 'MongoDB Official Documentation', url: 'https://www.mongodb.com/docs/' },
      ],
    },
  },
  {
    id: 'cassandra',
    term: 'Cassandra',
    fullName: 'Apache Cassandra (Wide-Column NoSQL)',
    shortTooltip: 'Massively write-scalable distributed NoSQL database built for multi-region uptime and time-series workloads.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Apache Cassandra distributes data across a leaderless ring of nodes with tunable consistency—excelling at huge append-heavy workloads (telemetry, chat history, watch progress) where writes must stay available across data centers.',
      howItsUsed: [
        'High-volume append-only writes partitioned by entity + time bucket.',
        'Favors AP (Availability) by default, with tunable quorum reads/writes when stronger consistency is needed.',
      ],
      relatedTerms: ['nosql', 'cap', 'ap', 'iot'],
      officialLinks: [
        { label: 'Apache Cassandra Documentation', url: 'https://cassandra.apache.org/doc/latest/' },
      ],
    },
  },
  {
    id: 'pgbouncer',
    term: 'PgBouncer',
    fullName: 'Lightweight PostgreSQL Connection Pooler',
    shortTooltip: 'Proxy that multiplexes thousands of short-lived app/serverless connections into a small pool of Postgres sessions.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'PostgreSQL allocates a separate OS process per client connection, so 500 concurrent Serverless functions can crush it. PgBouncer sits in front of Postgres in transaction-pooling mode so 500 callers safely share ~20 real DB connections.',
      howItsUsed: [
        'Essential in front of PostgreSQL whenever running Serverless functions or large fleets of app containers.',
        'Always use transaction-scoped `SET LOCAL` (not session `SET`) when pairing PgBouncer with RLS.',
      ],
      relatedTerms: ['postgresql', 'rds-proxy', 'rls', 'tcp'],
      officialLinks: [
        { label: 'PgBouncer Official Documentation', url: 'https://www.pgbouncer.org/' },
        { label: 'PgBouncer Configuration Guide', url: 'https://www.pgbouncer.org/config.html' },
      ],
    },
  },
  {
    id: 'rds-proxy',
    term: 'RDS Proxy',
    fullName: 'Amazon RDS Proxy',
    shortTooltip: 'Fully managed AWS database connection pooler protecting RDS Postgres/MySQL from Lambda connection storms.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'AWS RDS Proxy sits between your AWS Lambda functions (or containers) and Amazon RDS, pooling TCP connections and absorbing automatic Multi-AZ database failovers with minimal dropped requests.',
      howItsUsed: [
        'Point serverless `DATABASE_URL` at the RDS Proxy endpoint instead of the raw RDS host.',
        'Pairs with IAM authentication so functions connect without static database passwords.',
      ],
      relatedTerms: ['rds', 'pgbouncer', 'aws-lambda', 'multi-az'],
      officialLinks: [
        { label: 'Amazon RDS Proxy User Guide', url: 'https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.html' },
      ],
    },
  },
  {
    id: 'hyperdrive',
    term: 'Hyperdrive',
    fullName: 'Cloudflare Hyperdrive',
    shortTooltip: 'Global edge connection pooler & query cache that accelerates Cloudflare Workers talking to regional Postgres/MySQL.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Cloudflare Hyperdrive eliminates repeated cross-ocean TCP/TLS handshakes by pooling regional database connections at Cloudflare’s edge and caching eligible read queries close to users.',
      howItsUsed: [
        'Connect Cloudflare Workers to existing regional PostgreSQL/MySQL databases without exhausting connection limits.',
      ],
      relatedTerms: ['cloudflare-workers', 'postgresql', 'pgbouncer'],
      officialLinks: [
        { label: 'Cloudflare Hyperdrive Docs', url: 'https://developers.cloudflare.com/hyperdrive/' },
      ],
    },
  },
  {
    id: 'prisma',
    term: 'Prisma',
    fullName: 'TypeScript ORM & Schema Migration Toolkit',
    shortTooltip: 'Declarative schema-first TypeScript ORM generating type-safe database clients and SQL migrations.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Prisma generates a strongly typed database client directly from a declarative `schema.prisma` file, catching missing columns and type mismatches at compile time.',
      howItsUsed: [
        'Fast CRUD velocity in TypeScript Modular Monoliths and API services.',
        'Keep Prisma calls encapsulated inside each module’s repository and return plain DTOs from `publicApi.ts`.',
      ],
      watchOut: 'Avoid importing one giant shared `User` model across every domain module—and watch serverless bundle sizes.',
      relatedTerms: ['orm', 'typescript', 'postgresql', 'dto', 'drizzle'],
      officialLinks: [
        { label: 'Prisma Official Documentation', url: 'https://www.prisma.io/docs' },
      ],
    },
  },
  {
    id: 'drizzle',
    term: 'Drizzle',
    fullName: 'Drizzle ORM (SQL-First TypeScript ORM)',
    shortTooltip: 'Lightweight, zero-dependency TypeScript ORM with SQL-like syntax and tiny serverless bundle footprint.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Drizzle lets you define tables directly in TypeScript and write strongly typed queries that map 1-to-1 to real SQL—with near-zero cold-start overhead for Serverless and Edge functions.',
      howItsUsed: [
        'Popular choice for Serverless functions (AWS Lambda, Cloudflare Workers) where bundle size drives cold-start latency.',
      ],
      relatedTerms: ['orm', 'sql', 'typescript', 'prisma'],
      officialLinks: [
        { label: 'Drizzle ORM Documentation', url: 'https://orm.drizzle.team/docs/overview' },
      ],
    },
  },
  {
    id: 'typeorm',
    term: 'TypeORM',
    fullName: 'TypeScript Object-Relational Mapper',
    shortTooltip: 'Decorator-based TypeScript ORM supporting Active Record and Data Mapper patterns across SQL databases.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'TypeORM maps TypeScript entity classes to SQL tables using decorators and repositories—frequently paired with NestJS and Express backends.',
      howItsUsed: [
        'Always prefer explicit migrations over `synchronize: true` in production to prevent accidental column drops.',
      ],
      relatedTerms: ['orm', 'typescript', 'sql', 'prisma'],
      officialLinks: [
        { label: 'TypeORM Documentation', url: 'https://typeorm.io/' },
      ],
    },
  },
  {
    id: 'elasticsearch',
    term: 'Elasticsearch',
    fullName: 'Distributed Full-Text Search & Analytics Engine',
    shortTooltip: 'Inverted-index search engine built for fuzzy text search, faceted filtering, and log analytics.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Relational SQL `LIKE "%term%"` scans entire tables slowly. Elasticsearch builds inverted indexes so autocomplete, typo-tolerant search, and multi-facet filtering return in milliseconds.',
      howItsUsed: [
        'Keep PostgreSQL as the transactional source of truth and sync documents to Elasticsearch asynchronously via Outbox/CDC (CQRS read model).',
      ],
      relatedTerms: ['opensearch', 'cqrs', 'cdc', 'postgresql'],
      officialLinks: [
        { label: 'Elasticsearch Official Guide', url: 'https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html' },
      ],
    },
  },
  {
    id: 'opensearch',
    term: 'OpenSearch',
    fullName: 'Open-Source Search & Log Analytics Suite',
    shortTooltip: 'Apache-2.0 licensed search and observability engine forked from Elasticsearch for full-text search and logs.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'OpenSearch provides full-text search, faceted filtering, vector search, and centralized log analytics under an open-source license—commonly used as a CQRS search projection synced from Postgres events.',
      howItsUsed: [
        'Powers fast search bars and log dashboards without overloading your primary OLTP database.',
      ],
      relatedTerms: ['elasticsearch', 'cqrs', 'cdc', 'opentelemetry'],
      officialLinks: [
        { label: 'OpenSearch Documentation', url: 'https://opensearch.org/docs/latest/' },
      ],
    },
  },

  // =========================================================================
  // MESSAGING, QUEUES, STREAMING & ORCHESTRATION
  // =========================================================================
  {
    id: 'kafka',
    term: 'Kafka',
    fullName: 'Apache Kafka (Distributed Event Log)',
    shortTooltip: 'High-throughput, partitioned, replayable event streaming platform with independent consumer group offsets.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Unlike traditional queues that delete messages once read, Kafka appends events to durable, partitioned log topics retained for days or weeks—letting multiple independent consumer groups read at their own pace and replay history anytime.',
      howItsUsed: [
        'Set the message key (`tripId`, `deviceId`) so related events land on the same partition in strict order.',
        'Best for high-volume streaming, multi-consumer fan-out, and event replay; overkill for a 5-person startup’s email queue.',
      ],
      example: {
        filename: 'src/events/kafkaProducer.ts',
        snippet: `await producer.send({
  topic: 'trips.completed',
  messages: [{ key: trip.id, value: JSON.stringify(eventPayload) }],
});`,
      },
      watchOut: 'Managed Kafka clusters carry meaningful fixed baseline costs—use BullMQ, pg-boss, or SNS+SQS if you only need simple background jobs.',
      relatedTerms: ['eda', 'redpanda', 'debezium', 'schema-registry', 'dlq'],
      officialLinks: [
        { label: 'Apache Kafka Documentation', url: 'https://kafka.apache.org/documentation/' },
        { label: 'Kafka Introduction & Core Concepts', url: 'https://kafka.apache.org/intro' },
      ],
    },
  },
  {
    id: 'redpanda',
    term: 'Redpanda',
    fullName: 'Kafka-Compatible Streaming Platform',
    shortTooltip: 'Single-binary C++ event streaming engine compatible with Kafka clients, with no JVM or ZooKeeper overhead.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Redpanda implements the exact Apache Kafka protocol in a lean single binary—giving teams Kafka’s replayable partitioned log semantics with lower tail latency and simpler local/cloud operations.',
      howItsUsed: [
        'Drop-in Kafka replacement for local Docker development or managed event-driven production streams.',
      ],
      relatedTerms: ['kafka', 'eda', 'docker'],
      officialLinks: [
        { label: 'Redpanda Documentation', url: 'https://docs.redpanda.com/' },
      ],
    },
  },
  {
    id: 'rabbitmq',
    term: 'RabbitMQ',
    fullName: 'AMQP Message Broker',
    shortTooltip: 'Battle-tested message broker with flexible topic/fan-out exchanges, acknowledgments, and built-in Dead Letter Exchanges.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'RabbitMQ excels at flexible message routing: producers publish to an Exchange, which copies messages into each consumer’s own durable Queue with per-message ACKs, retries, and dead-letter routing.',
      howItsUsed: [
        'Reliable work queues and topic-based Event-Driven fan-out when you do not need Kafka-style multi-week log replay.',
        'Easy to run locally in Docker Compose for practicing EDA patterns.',
      ],
      relatedTerms: ['eda', 'dlq', 'kafka', 'sqs'],
      officialLinks: [
        { label: 'RabbitMQ Official Documentation', url: 'https://www.rabbitmq.com/docs' },
        { label: 'RabbitMQ Tutorials', url: 'https://www.rabbitmq.com/tutorials' },
      ],
    },
  },
  {
    id: 'bullmq',
    term: 'BullMQ',
    fullName: 'Redis-Backed Node.js Job Queue',
    shortTooltip: 'TypeScript background job queue on Redis supporting retries, exponential backoff, rate limiting, and delayed jobs.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'BullMQ is the go-to async worker library for Node.js Modular Monoliths—giving you crash-safe background PDF exports, email retries, and per-minute API rate limiting using Redis you already run.',
      howItsUsed: [
        'Offloads slow CPU or third-party HTTP work off the HTTP request path so routes reply `202 Accepted` in milliseconds.',
        'Supports built-in worker rate limiters to stay inside external LLM or CRM RPM quotas.',
      ],
      example: {
        filename: 'src/workers/exportWorker.ts',
        snippet: `import { Queue, Worker } from 'bullmq';

export const exportQueue = new Queue('pdf-exports', { connection });
new Worker('pdf-exports', async (job) => renderPdf(job.data), {
  connection,
  concurrency: 4,
});`,
      },
      relatedTerms: ['redis', 'nodejs', 'pg-boss', 'rpm', 'dlq'],
      officialLinks: [
        { label: 'BullMQ Documentation', url: 'https://docs.bullmq.io/' },
      ],
    },
  },
  {
    id: 'pg-boss',
    term: 'pg-boss',
    fullName: 'PostgreSQL-Backed Node.js Job Queue',
    shortTooltip: 'Zero-extra-infra job queue built on PostgreSQL SKIP LOCKED — enqueue jobs inside the same ACID transaction.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'pg-boss turns your existing PostgreSQL database into a reliable job queue using `FOR UPDATE SKIP LOCKED`, letting you enqueue background jobs inside the exact same SQL transaction as your domain write—zero Redis required!',
      howItsUsed: [
        'Ideal for lean Modular Monoliths wanting transactional Outbox / background workers without adding another broker.',
      ],
      relatedTerms: ['postgresql', 'acid', 'bullmq', 'nodejs'],
      officialLinks: [
        { label: 'pg-boss Official Repository & Docs', url: 'https://github.com/timgit/pg-boss' },
      ],
    },
  },
  {
    id: 'debezium',
    term: 'Debezium',
    fullName: 'Open-Source Change Data Capture (CDC) Platform',
    shortTooltip: 'Streams committed row changes directly from Postgres/MySQL WAL logs into Kafka with sub-second latency.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Debezium tails your database’s internal transaction log (WAL) and publishes every committed insert/update as an event—eliminating dual-write bugs and outbox polling queries at high scale.',
      howItsUsed: [
        'Routes `outbox_events` rows straight to Kafka topics using its built-in Outbox Event Router.',
        'Keeps a newly extracted microservice database synced with legacy monolith tables during Strangler Fig migrations.',
      ],
      relatedTerms: ['cdc', 'wal', 'kafka', 'postgresql'],
      officialLinks: [
        { label: 'Debezium Documentation', url: 'https://debezium.io/documentation/' },
        { label: 'Debezium Outbox Event Router', url: 'https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html' },
      ],
    },
  },
  {
    id: 'eventbridge',
    term: 'EventBridge',
    fullName: 'Amazon EventBridge (Serverless Event Bus)',
    shortTooltip: 'Managed AWS event router matching JSON domain events by content rules to Lambda, SQS, or Step Functions.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'EventBridge acts as a serverless central event bus: services publish structured domain events once, and declarative JSON filter rules route matching events to any number of downstream queues, functions, or SaaS targets.',
      howItsUsed: [
        'Serverless Event-Driven fan-out and scheduled cron triggers without managing brokers.',
        'Includes a Schema Registry and event archive/replay capability.',
      ],
      relatedTerms: ['eda', 'aws-lambda', 'sqs', 'sns', 'step-functions'],
      officialLinks: [
        { label: 'Amazon EventBridge Documentation', url: 'https://docs.aws.amazon.com/eventbridge/' },
      ],
    },
  },
  {
    id: 'kinesis',
    term: 'Kinesis',
    fullName: 'Amazon Kinesis Data Streams',
    shortTooltip: 'Managed AWS real-time sharded data streaming service for high-volume telemetry, clickstreams, and IoT.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Kinesis Data Streams is AWS’s managed, shard-partitioned event log—similar in mental model to Kafka partitions, tightly integrated with AWS Lambda event source mappings.',
      howItsUsed: [
        'Ingesting continuous IoT sensor readings, clickstreams, and real-time analytics pipelines on AWS.',
      ],
      relatedTerms: ['kafka', 'eda', 'iot', 'aws-lambda'],
      officialLinks: [
        { label: 'Amazon Kinesis Data Streams Docs', url: 'https://docs.aws.amazon.com/kinesis/' },
      ],
    },
  },
  {
    id: 'event-hubs',
    term: 'Event Hubs',
    fullName: 'Azure Event Hubs',
    shortTooltip: 'Managed Azure big-data event streaming platform with built-in Apache Kafka protocol compatibility.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Azure Event Hubs ingests millions of telemetry and domain events per second into partitioned streams—and exposes a Kafka-compatible endpoint so standard Kafka clients work out of the box.',
      howItsUsed: [
        'IoT ingestion and Event-Driven backbones in Azure cloud environments.',
      ],
      relatedTerms: ['kafka', 'eda', 'iot'],
      officialLinks: [
        { label: 'Azure Event Hubs Documentation', url: 'https://learn.microsoft.com/en-us/azure/event-hubs/' },
      ],
    },
  },
  {
    id: 'upstash-qstash',
    term: 'Upstash QStash',
    aliases: ['Upstash', 'QStash'],
    fullName: 'HTTP-Based Serverless Queue & Scheduler',
    shortTooltip: 'Serverless message queue that delivers jobs, retries, and schedules via signed HTTP POST callbacks.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Upstash QStash is built specifically for Serverless/Edge functions (Vercel, Cloudflare Workers): you enqueue jobs over HTTP, and QStash calls your worker endpoint back with automatic retries, backoff, and Dead Letter Queue handling.',
      howItsUsed: [
        'Decouples webhook intake from slow processing on serverless platforms that do not run long-lived worker loops.',
      ],
      relatedTerms: ['faas', 'vercel', 'cloudflare-workers', 'dlq', 'hmac'],
      officialLinks: [
        { label: 'Upstash QStash Documentation', url: 'https://upstash.com/docs/qstash/overall/getstarted' },
      ],
    },
  },
  {
    id: 'temporal',
    term: 'Temporal',
    fullName: 'Durable Workflow Execution Engine',
    shortTooltip: 'Code-first workflow orchestrator that persists multi-step Sagas, timers, and retries across crashes.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Temporal lets you write multi-step, long-running workflows (like order Sagas with compensating refunds or 7-day onboarding drips) as ordinary TypeScript/Go code whose execution state survives server crashes and deploys.',
      howItsUsed: [
        'Orchestrating complex multi-service Sagas where every step needs deterministic retries and compensation tracking.',
        'Replaces fragile glue scripts and scattered cron tables when workflows span hours or days.',
      ],
      relatedTerms: ['inngest', 'step-functions', 'eda'],
      officialLinks: [
        { label: 'Temporal Official Documentation', url: 'https://docs.temporal.io/' },
        { label: 'Temporal TypeScript SDK Guide', url: 'https://docs.temporal.io/develop/typescript' },
      ],
    },
  },
  {
    id: 'inngest',
    term: 'Inngest',
    fullName: 'Event-Driven Durable Functions Platform',
    shortTooltip: 'TypeScript-friendly durable workflow engine supporting `step.run`, `step.sleep`, rate limits, and retries on serverless.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Inngest adds durable multi-step execution, sleep timers, concurrency caps, and automatic retries directly to standard HTTP/Serverless endpoints without managing queues or state machines by hand.',
      howItsUsed: [
        'Multi-step AI/document pipelines (OCR → Chunk → Embed) and delayed follow-ups in Serverless apps.',
      ],
      relatedTerms: ['temporal', 'step-functions', 'faas', 'eda'],
      officialLinks: [
        { label: 'Inngest Documentation', url: 'https://www.inngest.com/docs' },
      ],
    },
  },
  {
    id: 'step-functions',
    term: 'Step Functions',
    aliases: ['AWS Step Functions'],
    fullName: 'AWS Serverless Workflow Orchestrator',
    shortTooltip: 'Managed AWS state-machine service coordinating multi-step Lambda workflows, parallel branches, retries, and rollbacks.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'AWS Step Functions coordinates chains of Serverless functions cleanly outside individual Lambda timeouts—letting a workflow pause for hours, branch in parallel, and execute compensating rollback steps if a step fails.',
      howItsUsed: [
        'Replaces fragile synchronous Lambda-calling-Lambda chains with observable, crash-safe state machines.',
      ],
      relatedTerms: ['aws-lambda', 'temporal', 'inngest', 'eventbridge'],
      officialLinks: [
        { label: 'AWS Step Functions Documentation', url: 'https://docs.aws.amazon.com/step-functions/' },
      ],
    },
  },
  {
    id: 'cloudflare-workflows',
    term: 'Cloudflare Workflows',
    fullName: 'Durable Execution Engine on Cloudflare Workers',
    shortTooltip: 'Built-in durable multi-step execution and sleep timers for Cloudflare Workers.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Cloudflare Workflows lets Cloudflare Workers run multi-step durable tasks that automatically retry individual steps and sleep for minutes or days without holding open compute.',
      howItsUsed: [
        'Coordinating multi-step webhooks, billing checks, and async pipelines directly on Cloudflare’s edge.',
      ],
      relatedTerms: ['cloudflare-workers', 'durable-objects', 'inngest', 'temporal'],
      officialLinks: [
        { label: 'Cloudflare Workflows Docs', url: 'https://developers.cloudflare.com/workflows/' },
      ],
    },
  },
  {
    id: 'schema-registry',
    term: 'Schema Registry',
    fullName: 'Central Event Contract Registry',
    shortTooltip: 'Versioned catalog (Avro / Protobuf / JSON Schema) that blocks breaking event payload changes in CI/CD.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'A Schema Registry stores every version of your event schemas and enforces compatibility rules (like Backward Compatibility) so a producer cannot silently rename or drop a field that breaks downstream consumers.',
      howItsUsed: [
        'Checked automatically in CI/CD before deploying producer changes in Event-Driven architectures.',
      ],
      relatedTerms: ['kafka', 'avro', 'protobuf', 'eda', 'ci-cd'],
      officialLinks: [
        { label: 'Confluent Schema Registry Overview', url: 'https://docs.confluent.io/platform/current/schema-registry/index.html' },
      ],
    },
  },

  // =========================================================================
  // RUNTIMES, LANGUAGES & WEB / API FRAMEWORKS
  // =========================================================================
  {
    id: 'nodejs',
    term: 'Node.js',
    fullName: 'JavaScript Backend Runtime (V8 Event Loop)',
    shortTooltip: 'Non-blocking event-driven JS/TS runtime ideal for high-concurrency I/O APIs, BFFs, and serverless functions.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Node.js runs JavaScript/TypeScript on the server using a single-threaded non-blocking event loop—handling thousands of concurrent HTTP/database I/O calls effortlessly as long as heavy CPU tasks stay off the main thread.',
      howItsUsed: [
        'Powers fast Modular Monoliths, BFF aggregation layers, and low-cold-start Serverless handlers.',
        'Always offload heavy synchronous CPU work (PDF rendering, image resizing, large CSVs) to background workers.',
      ],
      relatedTerms: ['typescript', 'io', 'fastify', 'express', 'sigterm'],
      officialLinks: [
        { label: 'Node.js Official Documentation', url: 'https://nodejs.org/docs/latest/api/' },
        { label: 'Node.js Event Loop Guide', url: 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick' },
      ],
    },
  },
  {
    id: 'typescript',
    term: 'TypeScript',
    fullName: 'Statically Typed JavaScript',
    shortTooltip: 'Typed superset of JavaScript that enforces API contracts, DTOs, and module boundaries at compile time.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'TypeScript adds static types to JavaScript so mismatched DTO fields, missing error cases, and broken internal module interfaces fail at build time rather than in production.',
      howItsUsed: [
        'Pairs with Zod to validate untrusted runtime JSON and infer exact TypeScript types automatically.',
        'Enables safe refactoring across large Modular Monolith codebases.',
      ],
      relatedTerms: ['nodejs', 'zod', 'dto', 'eslint'],
      officialLinks: [
        { label: 'TypeScript Official Handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html' },
      ],
    },
  },
  {
    id: 'python',
    term: 'Python',
    fullName: 'High-Level Language for APIs, Data & AI/ML',
    shortTooltip: 'Dominant language for ML/AI inference, data pipelines, and rapid backend APIs (FastAPI, Django).',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Python is the undisputed ecosystem leader for Machine Learning, LLM orchestration, OCR, and data science—one of the most legitimate reasons a TypeScript/Go team extracts a dedicated polyglot microservice.',
      howItsUsed: [
        'Isolated ML/recommendation/fraud services or GPU workers communicating via HTTP/gRPC or event queues.',
      ],
      relatedTerms: ['ml', 'llm', 'grpc'],
      officialLinks: [
        { label: 'Python Official Documentation', url: 'https://docs.python.org/3/' },
        { label: 'FastAPI Documentation', url: 'https://fastapi.tiangolo.com/' },
      ],
    },
  },
  {
    id: 'go-lang',
    term: 'Go',
    fullName: 'Go (Golang) Compiled Backend Language',
    shortTooltip: 'Fast, statically compiled language with lightweight goroutines prized for proxies, high-QPS services, and infra tools.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Go compiles to tiny, fast single binaries with low memory usage and simple concurrency primitives (goroutines)—powering Docker, Kubernetes, and high-throughput backend microservices.',
      howItsUsed: [
        'High-throughput API gateways, low-latency microservices, and compute-heavy concurrent workers.',
      ],
      relatedTerms: ['rust', 'grpc', 'kubernetes', 'docker'],
      officialLinks: [
        { label: 'Go Official Documentation', url: 'https://go.dev/doc/' },
      ],
    },
  },
  {
    id: 'rust',
    term: 'Rust',
    fullName: 'Systems Programming Language',
    shortTooltip: 'Memory-safe compiled language with zero garbage-collection pauses for ultra-low-latency & CPU-heavy services.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Rust delivers C-level speed with compile-time memory safety and zero garbage-collection pauses—ideal when a specific realtime engine, proxy, or media processor hits hard p99 latency or CPU limits.',
      howItsUsed: [
        'Specialized hot-path services (realtime engines, high-frequency routers, media/crypto workers) in polyglot orgs.',
      ],
      relatedTerms: ['gc', 'p95', 'go-lang'],
      officialLinks: [
        { label: 'Rust Official Documentation', url: 'https://doc.rust-lang.org/' },
      ],
    },
  },
  {
    id: 'java',
    term: 'Java',
    fullName: 'Enterprise JVM Backend Language',
    shortTooltip: 'Mature, strongly typed JVM language widely used for large-scale financial and enterprise microservices.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Java (and the Spring Boot ecosystem) powers huge enterprise and banking backends with strong multi-threaded throughput, rich observability tooling, and decades of production battle-testing.',
      howItsUsed: [
        'Large multi-squad enterprise microservices and high-throughput Kafka stream processors.',
      ],
      relatedTerms: ['kafka', 'gc', 'go-lang'],
      officialLinks: [
        { label: 'Oracle Java Documentation', url: 'https://docs.oracle.com/en/java/' },
        { label: 'Spring Boot Reference', url: 'https://docs.spring.io/spring-boot/' },
      ],
    },
  },
  {
    id: 'fastify',
    term: 'Fastify',
    fullName: 'High-Performance Node.js Web Framework',
    shortTooltip: 'Low-overhead Node.js HTTP framework with built-in JSON schema validation, plugin encapsulation, and structured Pino logging.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Fastify is a fast, modern Node.js web framework whose plugin encapsulation model maps cleanly onto Modular Monolith boundaries—complete with built-in schema validation and fast JSON logging.',
      howItsUsed: [
        'Register each domain module as an encapsulated Fastify plugin (`app.register(billingRoutes, { prefix: "/billing" })`).',
      ],
      example: {
        filename: 'src/server.ts',
        snippet: `import Fastify from 'fastify';

const app = Fastify({ logger: true });
app.get('/healthz', async () => ({ ok: true }));
await app.listen({ port: 3000, host: '0.0.0.0' });`,
      },
      relatedTerms: ['nodejs', 'express', 'typescript', 'rest'],
      officialLinks: [
        { label: 'Fastify Official Documentation', url: 'https://fastify.dev/docs/latest/' },
      ],
    },
  },
  {
    id: 'express',
    term: 'Express',
    aliases: ['Express.js'],
    fullName: 'Minimalist Node.js Web Framework',
    shortTooltip: 'The classic, ubiquitous Node.js HTTP router and middleware framework.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Express provides a tiny, familiar middleware and routing layer (`app.get`, `app.post`, `app.use`) with the largest library ecosystem in Node.js.',
      howItsUsed: [
        'Great for quick APIs and Modular Monoliths—pair with explicit body size limits, Zod validation, and centralized error middleware.',
      ],
      relatedTerms: ['nodejs', 'fastify', 'rest', 'cors'],
      officialLinks: [
        { label: 'Express Official Documentation', url: 'https://expressjs.com/' },
      ],
    },
  },
  {
    id: 'graphql',
    term: 'GraphQL',
    fullName: 'Typed API Query Language & Runtime',
    shortTooltip: 'API layer letting clients request exact nested fields in one round-trip — great for BFFs, needs depth limits & DataLoader.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'GraphQL exposes a strongly typed schema so web and mobile clients fetch exactly the fields they need in a single query—eliminating over-fetching and chatty REST waterfalls.',
      howItsUsed: [
        'Popular inside a BFF aggregating several backend modules or microservices.',
        'Always pair with DataLoader (to prevent N+1 queries), query depth/cost limits, and Automatic Persisted Queries (APQ) for CDN caching.',
      ],
      watchOut: 'Without query complexity/depth caps, a single malicious nested query can trigger an accidental DoS against your database.',
      relatedTerms: ['apq', 'bff', 'apollo', 'rest', 'ddos'],
      officialLinks: [
        { label: 'GraphQL Official Learn Guide', url: 'https://graphql.org/learn/' },
      ],
    },
  },
  {
    id: 'apollo',
    term: 'Apollo',
    fullName: 'Apollo GraphQL Server & Federation',
    shortTooltip: 'Popular TypeScript GraphQL server toolkit supporting persisted queries, caching plugins, and federated subgraphs.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Apollo Server powers production GraphQL APIs and BFFs in Node.js/TypeScript, offering built-in Automatic Persisted Queries (APQ), tracing plugins, and Apollo Federation for multi-team microservice schemas.',
      howItsUsed: [
        'Common GraphQL runtime for BFF layers aggregating multiple REST/gRPC microservices.',
      ],
      relatedTerms: ['graphql', 'apq', 'bff', 'nodejs'],
      officialLinks: [
        { label: 'Apollo Server Documentation', url: 'https://www.apollographql.com/docs/apollo-server/' },
      ],
    },
  },
  {
    id: 'trpc',
    term: 'tRPC',
    fullName: 'End-to-End Typesafe TypeScript RPC',
    shortTooltip: 'Zero-codegen RPC framework sharing TypeScript types directly between backend procedures and frontend clients.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'tRPC lets TypeScript monorepos call backend functions from the frontend with full autocomplete and compile-time type safety—no OpenAPI/GraphQL code generation step required.',
      howItsUsed: [
        'Ideal when both frontend and backend live in the same TypeScript repo; stick to REST/OpenAPI for external or polyglot consumers.',
      ],
      relatedTerms: ['rpc', 'typescript', 'zod', 'rest'],
      officialLinks: [
        { label: 'tRPC Official Documentation', url: 'https://trpc.io/docs' },
      ],
    },
  },
  {
    id: 'zod',
    term: 'Zod',
    fullName: 'TypeScript-First Runtime Schema Validator',
    shortTooltip: 'Validates untrusted JSON payloads, webhooks, and events at runtime while inferring exact TypeScript types.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'TypeScript types vanish at runtime. Zod checks incoming HTTP bodies, environment variables, and queue events at runtime so malformed payloads are rejected (`400` or DLQ) before corrupting your database.',
      howItsUsed: [
        'Validate every API route input and every Event-Driven consumer payload before processing.',
      ],
      example: {
        filename: 'src/schemas/webhook.ts',
        snippet: `import { z } from 'zod';

export const WebhookEventSchema = z.object({
  eventId: z.string().uuid(),
  type: z.enum(['invoice.paid', 'invoice.failed']),
});`,
      },
      relatedTerms: ['typescript', 'json', 'dlq'],
      officialLinks: [
        { label: 'Zod Official Documentation', url: 'https://zod.dev/' },
      ],
    },
  },
  {
    id: 'openapi',
    term: 'OpenAPI',
    fullName: 'OpenAPI Specification (formerly Swagger)',
    shortTooltip: 'Standard YAML/JSON specification for describing REST endpoints, schemas, auth, and generating typed SDKs.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'OpenAPI documents every REST route, request/response shape, and error status in a machine-readable spec—powering interactive docs, contract validation, and auto-generated client SDKs across polyglot teams.',
      howItsUsed: [
        'Prevents breaking API changes between microservices and frontend/mobile teams.',
      ],
      relatedTerms: ['rest', 'api', 'json', 'pact'],
      officialLinks: [
        { label: 'OpenAPI Specification', url: 'https://spec.openapis.org/oas/latest.html' },
        { label: 'OpenAPI Initiative Guide', url: 'https://www.openapis.org/' },
      ],
    },
  },
  {
    id: 'protobuf',
    term: 'Protobuf',
    fullName: 'Protocol Buffers (Google Binary Serialization)',
    shortTooltip: 'Compact, strongly typed binary schema format powering gRPC and backward-compatible Kafka events.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Protocol Buffers compile `.proto` schemas into fast, compact binary encoders across Go, TypeScript, Java, and Python—using numbered field tags so additive schema evolution stays safe across deployments.',
      howItsUsed: [
        'Default wire format for internal gRPC calls and strict Schema Registry event topics.',
      ],
      relatedTerms: ['grpc', 'avro', 'schema-registry'],
      officialLinks: [
        { label: 'Protocol Buffers Documentation', url: 'https://protobuf.dev/' },
      ],
    },
  },
  {
    id: 'avro',
    term: 'Avro',
    fullName: 'Apache Avro (Binary Data Serialization)',
    shortTooltip: 'Compact schema-based binary format widely paired with Apache Kafka and Schema Registry for safe event evolution.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Apache Avro serializes events tightly using a separate JSON schema stored in a Schema Registry—giving Kafka streams low wire overhead and strict backward/forward compatibility checks.',
      howItsUsed: [
        'Standard event payload format for large Kafka analytics and Event-Driven enterprise backbones.',
      ],
      relatedTerms: ['kafka', 'schema-registry', 'protobuf', 'eda'],
      officialLinks: [
        { label: 'Apache Avro Documentation', url: 'https://avro.apache.org/docs/' },
      ],
    },
  },

  // =========================================================================
  // SERVERLESS, EDGE & CLOUD PLATFORMS
  // =========================================================================
  {
    id: 'aws-lambda',
    term: 'AWS Lambda',
    aliases: ['Lambda'],
    fullName: 'AWS Function-as-a-Service (Serverless Compute)',
    shortTooltip: 'Event-driven AWS serverless runtime that scales from zero to thousands of concurrent executions automatically.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'AWS Lambda runs your stateless handler functions in response to API Gateway requests, S3 uploads, SQS batches, or EventBridge rules—billing strictly per request and GB-second used.',
      howItsUsed: [
        'Initialize SDK clients and pooled DB clients at module scope so warm containers reuse them.',
        'Set reserved concurrency caps and alarms to avoid runaway costs or downstream DB overload.',
      ],
      watchOut: 'Never chain Lambdas synchronously (`A awaits B awaits C`)—double-billing idle wait time and compounding cold starts.',
      relatedTerms: ['faas', 'sqs', 's3', 'rds-proxy', 'step-functions', 'sam'],
      officialLinks: [
        { label: 'AWS Lambda Developer Guide', url: 'https://docs.aws.amazon.com/lambda/latest/dg/welcome.html' },
        { label: 'Lambda Best Practices', url: 'https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html' },
      ],
    },
  },
  {
    id: 'cloudflare-workers',
    term: 'Cloudflare Workers',
    fullName: 'Global V8 Isolate Edge Compute',
    shortTooltip: 'Ultra-low cold-start (~0–5ms) serverless functions running across 300+ global edge locations.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Instead of booting full Linux containers, Cloudflare Workers run lightweight V8 isolates directly on Cloudflare’s global edge—giving near-zero cold starts for auth checks, redirects, webhooks, and edge caching.',
      howItsUsed: [
        'Best for edge routing, JWT checks, webhook verification, and geo-distributed reads (pair with Hyperdrive for regional SQL).',
      ],
      watchOut: 'Avoid running multi-query relational writes from Tokyo against a single `us-east-1` Postgres DB—co-locate DB-heavy routes regionally!',
      relatedTerms: ['faas', 'cloudflare', 'hyperdrive', 'durable-objects', 'cloudflare-workflows'],
      officialLinks: [
        { label: 'Cloudflare Workers Documentation', url: 'https://developers.cloudflare.com/workers/' },
      ],
    },
  },
  {
    id: 'cloudflare',
    term: 'Cloudflare',
    aliases: ['Cloudflare KV', 'Cloudflare R2'],
    fullName: 'Global Edge Network, CDN, WAF & Storage',
    shortTooltip: 'Edge cloud platform providing CDN caching, DDoS/WAF protection, zero-egress R2 storage, KV, and Workers.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Cloudflare sits in front of backends worldwide to absorb DDoS attacks, cache public GET responses at the edge, store files in S3-compatible zero-egress R2 buckets, and run edge Workers.',
      howItsUsed: [
        'Edge WAF & rate limiting in front of Serverless or Monolith APIs.',
        'Cloudflare R2 as a zero-egress-fee alternative to AWS S3 for media and PDF downloads.',
      ],
      relatedTerms: ['cdn', 'waf', 's3', 'cloudflare-workers', 'kv'],
      officialLinks: [
        { label: 'Cloudflare Developer Docs', url: 'https://developers.cloudflare.com/' },
        { label: 'Cloudflare R2 Documentation', url: 'https://developers.cloudflare.com/r2/' },
      ],
    },
  },
  {
    id: 'durable-objects',
    term: 'Durable Objects',
    fullName: 'Cloudflare Stateful Edge Actors',
    shortTooltip: 'Globally unique, single-threaded stateful edge instances ideal for WebSocket rooms, rate limiters, and locks.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Standard serverless functions are stateless and ephemeral. Cloudflare Durable Objects give each room, document, or tenant a single strongly consistent stateful actor with attached storage and WebSocket hibernation.',
      howItsUsed: [
        'Collaborative rooms, live chat channels, and strongly consistent per-tenant rate limiters without running persistent Node servers.',
      ],
      relatedTerms: ['cloudflare-workers', 'ws', 'cloudflare-workflows'],
      officialLinks: [
        { label: 'Cloudflare Durable Objects Docs', url: 'https://developers.cloudflare.com/durable-objects/' },
      ],
    },
  },
  {
    id: 'vercel',
    term: 'Vercel',
    aliases: ['Vercel Functions'],
    fullName: 'Frontend Cloud & Serverless Functions Platform',
    shortTooltip: 'Zero-config hosting and Serverless/Edge Function platform integrated with Git deployments and global CDN.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Vercel deploys web apps alongside Serverless API functions automatically on every Git push—great for fast MVPs, webhook endpoints, and lightweight BFF routes.',
      howItsUsed: [
        'Choose regional function execution co-located with your primary Postgres DB for multi-query API routes.',
        'Pair with Upstash QStash or Inngest when background work exceeds HTTP function timeouts.',
      ],
      relatedTerms: ['faas', 'cdn', 'upstash-qstash', 'inngest'],
      officialLinks: [
        { label: 'Vercel Functions Documentation', url: 'https://vercel.com/docs/functions' },
      ],
    },
  },
  {
    id: 'serverless-framework',
    term: 'Serverless Framework',
    fullName: 'Infrastructure-as-Code CLI for Serverless',
    shortTooltip: 'Declarative `serverless.yml` toolkit for deploying AWS Lambda functions, HTTP routes, queues, and IAM roles.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Serverless Framework packages your functions, API Gateway routes, SQS triggers, and per-function IAM permissions into one version-controlled `serverless.yml` file.',
      howItsUsed: [
        'Keeps serverless infrastructure reproducible across dev, staging, and production environments.',
      ],
      relatedTerms: ['aws-lambda', 'sam', 'iam', 'faas'],
      officialLinks: [
        { label: 'Serverless Framework Docs', url: 'https://www.serverless.com/framework/docs' },
      ],
    },
  },
  {
    id: 'firebase',
    term: 'Firebase',
    fullName: 'Google Managed Backend & App Platform',
    shortTooltip: 'Google developer platform offering Authentication, Cloud Firestore, Cloud Functions, and global Hosting.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Firebase bundles managed authentication (OIDC/SSO/email), real-time NoSQL/SQL backends, serverless Cloud Functions, and global static/SSR hosting so small teams ship fast with minimal ops.',
      howItsUsed: [
        'Authentication (`Firebase Auth`) verifying signed JWTs, static/SPA Hosting, and managed serverless triggers.',
      ],
      relatedTerms: ['jwt', 'sso', 'faas'],
      officialLinks: [
        { label: 'Firebase Official Documentation', url: 'https://firebase.google.com/docs' },
      ],
    },
  },
  {
    id: 'cloudfront',
    term: 'CloudFront',
    fullName: 'Amazon CloudFront (Global CDN)',
    shortTooltip: 'AWS Content Delivery Network caching static assets, media, and public API responses at global edge locations.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Amazon CloudFront sits in front of S3 buckets, Load Balancers, and API Gateways to serve cached files and public GET responses close to users while reducing origin load and egress latency.',
      howItsUsed: [
        'Pairs with S3 for image/video delivery and AWS WAF for edge bot/DDoS filtering.',
      ],
      relatedTerms: ['cdn', 's3', 'waf', 'ttl'],
      officialLinks: [
        { label: 'Amazon CloudFront Documentation', url: 'https://docs.aws.amazon.com/cloudfront/' },
      ],
    },
  },
  {
    id: 'fastly',
    term: 'Fastly',
    fullName: 'Programmable Edge Cloud & CDN',
    shortTooltip: 'High-speed edge CDN with instant cache purging (~150ms) and WebAssembly edge compute.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Fastly is an edge CDN popular for APIs and high-traffic media sites that need instant global cache invalidation and programmable VCL/Wasm logic at the edge.',
      howItsUsed: [
        'Caches public catalog/media GET responses with surrogate keys for instant targeted purges on update.',
      ],
      relatedTerms: ['cdn', 'ttl', 'http'],
      officialLinks: [
        { label: 'Fastly Official Documentation', url: 'https://www.fastly.com/documentation/' },
      ],
    },
  },

  // =========================================================================
  // CONTAINERS, PROXIES, MESH & OBSERVABILITY
  // =========================================================================
  {
    id: 'docker',
    term: 'Docker',
    aliases: ['Docker Compose'],
    fullName: 'Container Runtime & Local Multi-Service Orchestration',
    shortTooltip: 'Packages backend apps and dependencies into portable containers; Docker Compose boots local DBs/brokers with one command.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Docker guarantees your backend runs identically on your laptop and in production by bundling code and runtime into an immutable image. Docker Compose spins up Postgres, Redis, RabbitMQ, and your API together locally.',
      howItsUsed: [
        'Standard packaging format for Modular Monoliths, Microservices, and background worker containers.',
        'Always handle `SIGTERM` inside Docker containers for zero-downtime rolling restarts.',
      ],
      relatedTerms: ['kubernetes', 'sigterm', 'ci-cd'],
      officialLinks: [
        { label: 'Docker Official Documentation', url: 'https://docs.docker.com/' },
        { label: 'Docker Compose Overview', url: 'https://docs.docker.com/compose/' },
      ],
    },
  },
  {
    id: 'kubernetes',
    term: 'Kubernetes',
    aliases: ['K8s'],
    fullName: 'Container Orchestration Platform',
    shortTooltip: 'Automates container scheduling, autoscaling, rolling deploys, readiness probes, and cluster DNS across servers.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Kubernetes manages fleets of Docker containers—restarting crashed pods, rolling out new versions gradually using `/readyz` checks, scaling replicas on CPU/queue depth, and wiring internal service DNS.',
      howItsUsed: [
        'Core platform for medium-to-large Microservices fleets; usually unnecessary ops overhead for a 5-person startup.',
      ],
      watchOut: 'Running Kubernetes for a tiny MVP burns time and baseline cloud spend—wait until multi-service scale justifies it.',
      relatedTerms: ['docker', 'dns', 'sigterm', 'istio', 'sre'],
      officialLinks: [
        { label: 'Kubernetes Official Documentation', url: 'https://kubernetes.io/docs/home/' },
      ],
    },
  },
  {
    id: 'nginx',
    term: 'NGINX',
    fullName: 'High-Performance L7 Reverse Proxy & Load Balancer',
    shortTooltip: 'Lightweight HTTP reverse proxy used for TLS termination, path-based Strangler Fig routing, and load balancing.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'NGINX sits in front of your backend processes to terminate HTTPS, spread traffic across replicas, and route specific URL prefixes (like `/api/reports/*`) to newly extracted services during Strangler Fig migrations.',
      howItsUsed: [
        'Simple, reliable L7 routing layer in front of Modular Monoliths and hybrid architectures.',
      ],
      relatedTerms: ['l7', 'lb', 'tls', 'envoy'],
      officialLinks: [
        { label: 'NGINX Official Documentation', url: 'https://nginx.org/en/docs/' },
      ],
    },
  },
  {
    id: 'envoy',
    term: 'Envoy',
    fullName: 'Cloud-Native L7 Edge & Service Proxy',
    shortTooltip: 'Modern C++ proxy powering API gateways and Service Meshes with retries, circuit breaking, and OpenTelemetry tracing.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Envoy is an observability-first L7 proxy designed for dynamic microservice clusters—handling canary traffic splits, automatic retries, circuit breaking, and mTLS sidecars (used under the hood by Istio).',
      howItsUsed: [
        'Edge API gateway or sidecar proxy in large Kubernetes microservice platforms.',
      ],
      relatedTerms: ['istio', 'l7', 'mtls', 'opentelemetry'],
      officialLinks: [
        { label: 'Envoy Proxy Documentation', url: 'https://www.envoyproxy.io/docs' },
      ],
    },
  },
  {
    id: 'istio',
    term: 'Istio',
    fullName: 'Kubernetes Service Mesh',
    shortTooltip: 'Injects Envoy sidecars across microservices for automatic mTLS, distributed tracing, and Canary traffic shifting.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Istio automates cross-cutting microservice networking—mutually encrypted mTLS, traffic mirroring, and fine-grained Canary splits—by placing an Envoy proxy next to every pod.',
      howItsUsed: [
        'Valuable at 20+ microservices with platform engineers; skip it early and rely on plain cluster DNS + OpenTelemetry.',
      ],
      relatedTerms: ['envoy', 'kubernetes', 'mtls', 'dns'],
      officialLinks: [
        { label: 'Istio Official Documentation', url: 'https://istio.io/latest/docs/' },
      ],
    },
  },
  {
    id: 'opentelemetry',
    term: 'OpenTelemetry',
    fullName: 'Vendor-Neutral Observability Standard (Traces, Metrics, Logs)',
    shortTooltip: 'Open standard SDKs that propagate a single `traceId` across HTTP, queues, and SQL queries end-to-end.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'OpenTelemetry (OTel) instruments your backend once to emit distributed traces, latency histograms (p95/p99), and correlated logs to any backend (Grafana, Datadog, Jaeger, Honeycomb) without vendor lock-in.',
      howItsUsed: [
        'Essential in Microservices and Event-Driven systems so you can trace one user checkout across 5 services and 2 queues.',
        'Propagate W3C `traceparent` headers over HTTP and inside event metadata envelopes.',
      ],
      relatedTerms: ['p95', 'prometheus', 'sre', 'uuid'],
      officialLinks: [
        { label: 'OpenTelemetry Documentation', url: 'https://opentelemetry.io/docs/' },
        { label: 'OpenTelemetry JS / Node.js Getting Started', url: 'https://opentelemetry.io/docs/languages/js/getting-started/nodejs/' },
      ],
    },
  },
  {
    id: 'prometheus',
    term: 'Prometheus',
    fullName: 'Open-Source Metrics & Alerting System',
    shortTooltip: 'Time-series metrics engine scraping QPS, error rates, queue depth, and p95/p99 latency histograms.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Prometheus collects numeric metrics from your services on a regular interval and powers dashboards (Grafana) and SLO alerts (like "p99 > 400ms for 5 minutes" or "DLQ depth > 0").',
      howItsUsed: [
        'Tracks the 4 Golden Signals (Latency, Traffic, Errors, Saturation) across monoliths and microservices.',
      ],
      relatedTerms: ['opentelemetry', 'p95', 'slo', 'sre'],
      officialLinks: [
        { label: 'Prometheus Documentation', url: 'https://prometheus.io/docs/introduction/overview/' },
      ],
    },
  },

  // =========================================================================
  // TESTING, BUILD TOOLING, AUTH & INTEGRATIONS
  // =========================================================================
  {
    id: 'eslint',
    term: 'ESLint',
    fullName: 'JavaScript / TypeScript Static Linter',
    shortTooltip: 'Static analyzer that enforces Modular Monolith import boundaries automatically in CI so modules stay decoupled.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Beyond code style, ESLint (with `eslint-plugin-boundaries` or `no-restricted-imports`) is the architectural guardrail of a Modular Monolith—blocking pull requests that reach into another module’s private database repository.',
      howItsUsed: [
        'Fail CI builds automatically whenever `modules/projects` tries to import `modules/billing/internal/*`.',
      ],
      example: {
        filename: 'eslint.config.js',
        snippet: `// Block cross-module internal imports — force callers through publicApi.ts
rules: {
  'no-restricted-imports': ['error', { patterns: ['../**/internal/*'] }],
}`,
      },
      relatedTerms: ['typescript', 'ci-cd', 'dto'],
      officialLinks: [
        { label: 'ESLint Official Documentation', url: 'https://eslint.org/docs/latest/' },
      ],
    },
  },
  {
    id: 'esbuild',
    term: 'esbuild',
    fullName: 'Ultra-Fast JS/TS Bundler & Tree-Shaker',
    shortTooltip: 'Go-based bundler that strips unused code to shrink Serverless function bundles and speed up cold starts.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'esbuild compiles and tree-shakes TypeScript into tiny single-file bundles in milliseconds—dramatically cutting AWS Lambda and Edge cold-start times by stripping dead `node_modules` code.',
      howItsUsed: [
        'Bundle each Serverless function with only the exact modular SDK commands it actually calls.',
      ],
      relatedTerms: ['aws-lambda', 'typescript', 'sdk', 'faas'],
      officialLinks: [
        { label: 'esbuild Official Documentation', url: 'https://esbuild.github.io/' },
      ],
    },
  },
  {
    id: 'vitest',
    term: 'Vitest',
    fullName: 'Fast TypeScript Test Runner',
    shortTooltip: 'Modern Vite-powered unit and integration testing framework with built-in TypeScript support.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Vitest runs unit tests, boundary checks, and fast in-process integration tests for TypeScript backends with instant watch mode and Jest-compatible assertions.',
      howItsUsed: [
        'Test Modular Monolith domain rules and database transactions quickly in CI without spinning up full microservice clusters.',
      ],
      relatedTerms: ['typescript', 'ci-cd', 'pact'],
      officialLinks: [
        { label: 'Vitest Official Guide', url: 'https://vitest.dev/guide/' },
      ],
    },
  },
  {
    id: 'pact',
    term: 'Pact',
    fullName: 'Consumer-Driven Contract Testing Framework',
    shortTooltip: 'Verifies microservice API and event schemas stay compatible without running brittle full-stack staging suites.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Instead of deploying 20 microservices into one fragile staging environment to catch breaking JSON changes, Pact lets each consumer publish its expected API/event contract and verifies the provider against it in CI.',
      howItsUsed: [
        'Prevents breaking REST or Event-Driven contracts between independent microservice teams.',
      ],
      relatedTerms: ['ci-cd', 'openapi', 'schema-registry', 'vitest'],
      officialLinks: [
        { label: 'Pact Official Documentation', url: 'https://docs.pact.io/' },
      ],
    },
  },
  {
    id: 'sharp',
    term: 'Sharp',
    fullName: 'High-Speed Node.js Image Processing Library',
    shortTooltip: 'Native libvips-backed Node.js library for fast resizing, WebP conversion, and thumbnail generation in async workers.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Sharp resizes and optimizes JPEG, PNG, and WebP images at native C speed inside Node.js—ideal for Serverless image-pipeline workers triggered by S3/R2 uploads.',
      howItsUsed: [
        'Run inside background workers or Serverless functions—never block interactive HTTP upload handlers.',
      ],
      relatedTerms: ['nodejs', 's3', 'faas', 'io'],
      officialLinks: [
        { label: 'Sharp Official Documentation', url: 'https://sharp.pixelplumbing.com/' },
      ],
    },
  },
  {
    id: 'stripe',
    term: 'Stripe',
    fullName: 'Payments & Billing API Platform',
    shortTooltip: 'Payment infrastructure demonstrating real-world Idempotency-Key headers, PCI tokenization, and HMAC-signed webhooks.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Stripe handles credit-card vaulting (keeping raw card numbers off your servers for PCI compliance) and models gold-standard backend API patterns: idempotency keys on charges and HMAC-signed webhooks for async payment events.',
      howItsUsed: [
        'Always pass an `idempotencyKey` on payment charges so network retries never double-bill a customer.',
        'Verify `Stripe-Signature` on the raw request body, enqueue the webhook immediately, and reply `200`/`202` fast.',
      ],
      relatedTerms: ['pci', 'hmac', 'api', 'sdk'],
      officialLinks: [
        { label: 'Stripe API Reference', url: 'https://docs.stripe.com/api' },
        { label: 'Stripe Idempotent Requests Guide', url: 'https://docs.stripe.com/api/idempotent_requests' },
        { label: 'Stripe Webhooks Best Practices', url: 'https://docs.stripe.com/webhooks' },
      ],
    },
  },
  {
    id: 'github',
    term: 'GitHub',
    aliases: ['GitHub Actions'],
    fullName: 'Git Hosting, Webhooks & CI/CD Platform',
    shortTooltip: 'Code hosting and CI/CD automation (GitHub Actions) plus HMAC-SHA256 signed repository webhooks.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'GitHub hosts repositories and runs automated CI/CD workflows via GitHub Actions (linting module boundaries, running tests, and deploying containers/functions). Its webhook system is also a classic example of HMAC-signed server-to-server callbacks.',
      howItsUsed: [
        'Automate ESLint boundary checks, contract tests, and safe Canary/Rolling deployments on merge.',
      ],
      relatedTerms: ['ci-cd', 'hmac', 'eslint'],
      officialLinks: [
        { label: 'GitHub Actions Documentation', url: 'https://docs.github.com/en/actions' },
        { label: 'GitHub Webhooks Documentation', url: 'https://docs.github.com/en/webhooks' },
      ],
    },
  },
  {
    id: 'oidc',
    term: 'OIDC',
    fullName: 'OpenID Connect',
    shortTooltip: 'Modern identity layer on top of OAuth 2.0 that verifies user sign-ins using signed JWT ID tokens.',
    category: 'security',
    drawer: {
      plainEnglish:
        'OpenID Connect (OIDC) is the standard protocol behind "Sign in with Google" and enterprise SSO—issuing cryptographically signed JWT ID tokens so your backend verifies identity without handling user passwords.',
      howItsUsed: [
        'Preferred modern standard over legacy XML-based SAML whenever identity providers support it.',
      ],
      relatedTerms: ['sso', 'jwt', 'saml', 'okta', 'auth0'],
      officialLinks: [
        { label: 'OpenID Connect Official Guide', url: 'https://openid.net/developers/how-connect-works/' },
      ],
    },
  },
  {
    id: 'saml',
    term: 'SAML',
    fullName: 'Security Assertion Markup Language 2.0',
    shortTooltip: 'Enterprise XML-based SSO protocol widely used by corporate identity providers like Okta and Entra ID.',
    category: 'security',
    drawer: {
      plainEnglish:
        'SAML 2.0 is the classic enterprise Single Sign-On standard many large B2B customers require for connecting Okta or corporate Active Directory to your SaaS app.',
      howItsUsed: [
        'Typically integrated via audited libraries or auth brokers (WorkOS, Auth0, Okta) rather than hand-parsing XML signatures.',
      ],
      relatedTerms: ['sso', 'oidc', 'workos', 'okta', 'soc2'],
      officialLinks: [
        { label: 'OASIS SAML 2.0 Standard', url: 'https://www.oasis-open.org/standards#samlv2.0' },
      ],
    },
  },
  {
    id: 'auth0',
    term: 'Auth0',
    fullName: 'Managed Identity & Authentication Platform',
    shortTooltip: 'Hosted auth provider handling OIDC/SAML SSO, MFA, JWT issuance, and RBAC roles out of the box.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Auth0 offloads login UIs, password hashing, MFA, and enterprise SSO so backend teams focus on domain logic and simply verify signed JWTs at the API edge.',
      howItsUsed: [
        'Verify Auth0 JWKS public keys in your API middleware and map `sub`/`org_id` to local tenant authorization.',
      ],
      relatedTerms: ['jwt', 'sso', 'oidc', 'mfa', 'clerk'],
      officialLinks: [
        { label: 'Auth0 Official Documentation', url: 'https://auth0.com/docs' },
      ],
    },
  },
  {
    id: 'clerk',
    term: 'Clerk',
    fullName: 'Developer-First Auth & Organizations Platform',
    shortTooltip: 'Managed authentication and B2B multi-tenant organization management with JWT sessions and MFA.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Clerk provides drop-in authentication, organization switching, RBAC roles, and short-lived JWT sessions tailored for modern TypeScript SaaS apps.',
      howItsUsed: [
        'Pairs with PostgreSQL RLS by passing the verified Clerk `orgId` into every database transaction.',
      ],
      relatedTerms: ['jwt', 'saas', 'rls', 'rbac', 'auth0'],
      officialLinks: [
        { label: 'Clerk Official Documentation', url: 'https://clerk.com/docs' },
      ],
    },
  },
  {
    id: 'workos',
    term: 'WorkOS',
    fullName: 'Enterprise B2B Auth, SSO & Directory Sync API',
    shortTooltip: 'Unified API adding enterprise SAML/OIDC SSO, SCIM user offboarding, and audit logs to B2B SaaS apps.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'WorkOS bridges your SaaS backend to enterprise customer identity providers (Okta, Azure AD, Google Workspace) so adding SAML SSO and instant employee offboarding takes days instead of months.',
      howItsUsed: [
        'Common way startups unlock enterprise SOC2 / SSO deals without building custom SAML parsers.',
      ],
      relatedTerms: ['sso', 'saml', 'oidc', 'soc2', 'okta'],
      officialLinks: [
        { label: 'WorkOS Official Documentation', url: 'https://workos.com/docs' },
      ],
    },
  },
  {
    id: 'okta',
    term: 'Okta',
    fullName: 'Enterprise Identity Provider (IdP)',
    shortTooltip: 'Corporate SSO and workforce identity directory used by enterprises to manage employee access across SaaS tools.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'When an enterprise company adopts your B2B SaaS, their IT team often requires Okta SSO so employees log in with corporate credentials and lose access immediately upon offboarding.',
      howItsUsed: [
        'Connects to your SaaS via OIDC or SAML 2.0 (directly or through WorkOS/Auth0).',
      ],
      relatedTerms: ['sso', 'oidc', 'saml', 'workos', 'soc2'],
      officialLinks: [
        { label: 'Okta Developer Documentation', url: 'https://developer.okta.com/docs/' },
      ],
    },
  },
  {
    id: 'webauthn',
    term: 'WebAuthn',
    fullName: 'Web Authentication API (Passkeys)',
    shortTooltip: 'Phishing-resistant W3C browser standard for biometric and hardware-key sign-ins (Passkeys).',
    category: 'security',
    drawer: {
      plainEnglish:
        'WebAuthn replaces shared secrets with public-key cryptography bound to a device’s biometrics (Touch ID / Face ID) or security key—eliminating password reuse and phishing attacks.',
      howItsUsed: [
        'Strongest modern MFA / passwordless factor stored strictly inside the Auth module.',
      ],
      relatedTerms: ['mfa', 'sso', 'tls'],
      officialLinks: [
        { label: 'MDN Web Authentication API (WebAuthn)', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Authentication_API' },
      ],
    },
  },
  {
    id: 'argon2id',
    term: 'Argon2id',
    aliases: ['bcrypt'],
    fullName: 'Memory-Hard Password Hashing Algorithms',
    shortTooltip: 'Slow, salted cryptographic password hash functions resistant to GPU brute-force cracking.',
    category: 'security',
    drawer: {
      plainEnglish:
        'Fast hashes like SHA-256 can be brute-forced billions of times per second on GPUs. Argon2id (current OWASP #1 recommendation) and bcrypt intentionally consume CPU/memory per guess with a unique random salt.',
      howItsUsed: [
        'Always use Argon2id (or bcrypt) for storing user passwords—never bare SHA-256 or plaintext.',
      ],
      relatedTerms: ['sha-256', 'mfa', 'pii'],
      officialLinks: [
        { label: 'OWASP Password Storage Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html' },
      ],
    },
  },
];
