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
    shortTooltip: 'PostgreSQL is an ACID SQL database with JSONB, Row-Level Security, SKIP LOCKED queues, and logical replication.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'PostgreSQL is the standard relational database for most backend systems. It provides ACID tables and joins, Row-Level Security for multi-tenant SaaS, JSONB for semi-structured data, and logical WAL replication for CDC.',
      howItsUsed: [
        'Use PostgreSQL as the primary system of record for modular monoliths, billing ledgers, and transactional outbox tables.',
        'Isolate modules with separate PostgreSQL schemas such as `auth.*` and `billing.*`, or assign a separate database to each microservice.',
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
      watchOut: 'In serverless workloads, connect through a connection pooler such as PgBouncer, RDS Proxy, or Hyperdrive so traffic spikes do not exhaust `max_connections`.',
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
    shortTooltip: 'SQLite is a file-based SQL database for local prototypes, tests, edge apps, and single-node services.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'SQLite runs inside your application process and reads a single `.db` file with full ACID transactions. Because it avoids network hops, local development, integration tests, and single-node apps stay fast.',
      howItsUsed: [
        'Use SQLite with `better-sqlite3` in Node.js for local practice projects and fast in-process integration tests.',
        'Enable `PRAGMA journal_mode = WAL;` so concurrent reads do not block writes.',
      ],
      example: {
        filename: 'src/shared/sqlite.ts',
        snippet: `import Database from 'better-sqlite3';

export const db = new Database('app.db');
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');`,
      },
      watchOut: 'SQLite stores data on local disk. Horizontal scaling across multiple servers requires moving to PostgreSQL or a replicated SQLite setup.',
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
    shortTooltip: 'MySQL is an open-source relational database used in high-volume web applications.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'MySQL is an ACID relational database backed by the InnoDB storage engine. It handles read-heavy web workloads well and has managed cloud support on AWS RDS, Google Cloud SQL, and PlanetScale.',
      howItsUsed: [
        'Run transactional OLTP workloads with a primary database and read replicas.',
        'Use `SELECT ... FOR UPDATE SKIP LOCKED` in MySQL 8 and later to build transactional outbox relays.',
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
    shortTooltip: 'Redis is an in-memory data store for caching, rate limiting, Pub/Sub, BullMQ jobs, and Redis Streams.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Redis keeps data in RAM for 1 to 2 ms reads and atomic counters. Its built-in data structures run sliding-window rate limiters, cross-pod WebSocket Pub/Sub, BullMQ job queues, and append-only Redis Streams.',
      howItsUsed: [
        'Place Redis as a cache-aside layer in front of PostgreSQL and add randomized TTL jitter to prevent cache stampedes.',
        'Use Redis Streams for event streaming or BullMQ for durable job queues before adopting Kafka.',
      ],
      example: {
        filename: 'src/shared/redisStream.ts',
        snippet: `// Append an event to a Redis Stream (durable log with consumer groups)
await redis.xadd('orders:stream', '*', 'eventType', 'OrderPlaced', 'orderId', orderId);`,
      },
      watchOut: 'Set a TTL on cache keys and configure an eviction policy such as `allkeys-lru` so Redis does not run out of memory.',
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
    shortTooltip: 'DynamoDB is a managed AWS key-value and document database that serves single-digit millisecond reads over HTTP without connection pools.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'DynamoDB is a managed AWS NoSQL database accessed over stateless HTTPS requests. It works well with high-concurrency AWS Lambda functions because it does not exhaust TCP connection pools.',
      howItsUsed: [
        'Store high-scale key-access data such as video playback progress, session tokens, and idempotency lock tables.',
        'Attach DynamoDB Streams to trigger downstream event-driven AWS Lambda functions.',
      ],
      watchOut: 'Design your partition and sort key access patterns up front. DynamoDB does not support arbitrary SQL JOIN queries.',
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
    shortTooltip: 'MongoDB is a document database built for flexible nested schemas and horizontal sharding.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'MongoDB stores records as BSON and JSON documents inside collections. It fits tree-shaped data such as CMS blocks or product catalogs with varying attributes that rarely need cross-table joins.',
      howItsUsed: [
        'Use MongoDB for document-focused catalog, content management, or activity-log microservices.',
        'Enforce validation schemas with Zod and JSON Schema so stored documents keep consistent shapes.',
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
    shortTooltip: 'Cassandra is a distributed wide-column NoSQL database built for high write throughput and multi-region uptime.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Apache Cassandra distributes data across a leaderless ring of nodes with tunable consistency. It handles heavy append-only workloads such as telemetry, chat history, and watch progress when writes must remain available across data centers.',
      howItsUsed: [
        'Partition high-volume append-only writes by entity and time bucket.',
        'Use the default AP availability settings, or raise reads and writes to quorum when you need stronger consistency.',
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
    shortTooltip: 'PgBouncer is a proxy that multiplexes thousands of short-lived client connections into a small pool of PostgreSQL sessions.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'PostgreSQL allocates a separate OS process for each client connection, so 500 concurrent serverless functions can exhaust its connection limit. PgBouncer runs in front of PostgreSQL in transaction-pooling mode so 500 callers share about 20 database connections.',
      howItsUsed: [
        'Deploy PgBouncer in front of PostgreSQL when running serverless functions or large fleets of application containers.',
        'Use transaction-scoped `SET LOCAL` instead of session-scoped `SET` when combining PgBouncer with RLS.',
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
    shortTooltip: 'RDS Proxy is a managed AWS connection pooler that protects RDS PostgreSQL and MySQL from AWS Lambda connection spikes.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'AWS RDS Proxy runs between your AWS Lambda functions or containers and Amazon RDS. It pools TCP connections and handles Multi-AZ database failovers with fewer dropped requests.',
      howItsUsed: [
        'Point your serverless `DATABASE_URL` to the RDS Proxy endpoint instead of the raw RDS host.',
        'Pair RDS Proxy with IAM authentication so functions connect without static database passwords.',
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
    shortTooltip: 'Hyperdrive is a global edge connection pooler and query cache that speeds up Cloudflare Workers talking to regional SQL databases.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Cloudflare Hyperdrive removes repeated cross-ocean TCP and TLS handshakes by pooling regional PostgreSQL and MySQL connections at the edge. It also caches eligible read queries closer to users.',
      howItsUsed: [
        'Connect Cloudflare Workers to regional PostgreSQL or MySQL databases without exhausting connection limits.',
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
    shortTooltip: 'Prisma is a schema-first TypeScript ORM that generates type-safe database clients and SQL migrations.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Prisma generates a strongly typed database client from a declarative `schema.prisma` file. It catches missing columns and type mismatches at compile time.',
      howItsUsed: [
        'Use Prisma for fast CRUD development in TypeScript modular monoliths and API services.',
        'Keep Prisma calls inside each module\'s repository and return plain DTOs from `publicApi.ts`.',
      ],
      watchOut: 'Do not import one shared `User` model across every domain module, and monitor your serverless bundle size.',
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
    shortTooltip: 'Drizzle is a zero-dependency TypeScript ORM with SQL-like syntax and a small serverless bundle size.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Drizzle lets you define tables in TypeScript and write strongly typed queries that map one-to-one to SQL. Its small footprint keeps cold-start latency low in serverless and edge functions.',
      howItsUsed: [
        'Choose Drizzle for serverless functions on AWS Lambda or Cloudflare Workers when bundle size affects cold-start latency.',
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
    shortTooltip: 'TypeORM is a decorator-based TypeScript ORM that supports Active Record and Data Mapper patterns across SQL databases.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'TypeORM maps TypeScript entity classes to SQL tables using decorators and repositories. Teams often pair it with NestJS and Express backends.',
      howItsUsed: [
        'Run explicit migrations instead of `synchronize: true` in production to prevent accidental column drops.',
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
    shortTooltip: 'Elasticsearch is a distributed search engine built for fuzzy text search, faceted filtering, and log analytics.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'SQL `LIKE "%term%"` queries scan entire tables slowly. Elasticsearch builds inverted indexes so autocomplete, typo-tolerant search, and multi-facet filtering return in milliseconds.',
      howItsUsed: [
        'Keep PostgreSQL as your transactional source of truth and sync documents to Elasticsearch asynchronously through an outbox or CDC as a CQRS read model.',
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
    shortTooltip: 'OpenSearch is an Apache-2.0 search and log analytics engine forked from Elasticsearch.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'OpenSearch provides full-text search, faceted filtering, vector search, and centralized log analytics under an open-source license. Teams often run it as a CQRS search projection synced from PostgreSQL events.',
      howItsUsed: [
        'Serve fast search bars and log dashboards from OpenSearch so search traffic does not overload your primary OLTP database.',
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
    shortTooltip: 'Kafka is a partitioned, replayable event streaming platform with independent consumer group offsets.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Traditional queues delete messages after delivery. Kafka appends events to durable, partitioned topics retained for days or weeks, so independent consumer groups read at their own pace and replay history when needed.',
      howItsUsed: [
        'Set a message key such as `tripId` or `deviceId` so related events land on the same partition in order.',
        'Use Kafka for high-volume streaming, multi-consumer fan-out, and event replay. Choose a simpler queue for a small startup\'s email jobs.',
      ],
      example: {
        filename: 'src/events/kafkaProducer.ts',
        snippet: `await producer.send({
  topic: 'trips.completed',
  messages: [{ key: trip.id, value: JSON.stringify(eventPayload) }],
});`,
      },
      watchOut: 'Managed Kafka clusters have high fixed baseline costs. Use BullMQ, pg-boss, or SNS with SQS if you only need background jobs.',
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
    shortTooltip: 'Redpanda is a single-binary C++ event streaming engine compatible with Kafka clients and free of JVM or ZooKeeper overhead.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Redpanda implements the Apache Kafka protocol in a single C++ binary. It gives teams Kafka\'s replayable partitioned log semantics with lower tail latency and simpler operations.',
      howItsUsed: [
        'Run Redpanda as a drop-in Kafka replacement for local Docker development or managed production event streams.',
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
    shortTooltip: 'RabbitMQ is an AMQP message broker with topic and fan-out exchanges, message acknowledgments, and Dead Letter Exchanges.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'RabbitMQ routes messages through exchanges. Producers publish to an exchange, and RabbitMQ copies matching messages into each consumer\'s durable queue with per-message acknowledgments, retries, and dead-letter routing.',
      howItsUsed: [
        'Use RabbitMQ for work queues and topic-based event-driven fan-out when you do not need multi-week log replay.',
        'Run RabbitMQ locally in Docker Compose to practice event-driven architecture patterns.',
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
    shortTooltip: 'BullMQ is a Redis-backed TypeScript job queue with retries, exponential backoff, rate limiting, and delayed jobs.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'BullMQ is a standard async worker library for Node.js modular monoliths. It runs crash-safe background PDF exports, email retries, and per-minute API rate limits on top of Redis.',
      howItsUsed: [
        'Move slow CPU or third-party HTTP work off the request path so HTTP routes reply with `202 Accepted` in milliseconds.',
        'Use BullMQ worker rate limiters to stay within external LLM or CRM RPM quotas.',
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
    shortTooltip: 'pg-boss is a Node.js job queue built on PostgreSQL SKIP LOCKED that enqueues jobs inside ACID transactions.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'pg-boss turns PostgreSQL into a job queue with `FOR UPDATE SKIP LOCKED`. You can enqueue background jobs in the same SQL transaction as your domain write without adding Redis.',
      howItsUsed: [
        'Use pg-boss in modular monoliths when you want a transactional outbox or background workers without operating another broker.',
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
    shortTooltip: 'Debezium is a Change Data Capture platform that streams committed row changes from PostgreSQL or MySQL WAL logs into Kafka.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Debezium reads your database\'s write-ahead log and publishes every committed insert, update, and delete as an event. This prevents dual-write bugs and removes outbox polling queries at high scale.',
      howItsUsed: [
        'Route `outbox_events` rows to Kafka topics with Debezium\'s built-in Outbox Event Router.',
        'Keep a newly extracted microservice database synced with legacy monolith tables during Strangler Fig migrations.',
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
    shortTooltip: 'EventBridge is a managed AWS event bus that routes JSON domain events by content rules to AWS Lambda, SQS, or Step Functions.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'EventBridge is a serverless central event bus. Services publish structured domain events once, and JSON filter rules route matching events to downstream queues, functions, or SaaS targets.',
      howItsUsed: [
        'Run serverless event-driven fan-out and scheduled cron triggers without managing brokers.',
        'Use its Schema Registry and event archive to validate and replay events.',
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
    shortTooltip: 'Kinesis is a managed AWS sharded data streaming service for telemetry, clickstreams, and IoT workloads.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Amazon Kinesis Data Streams is a managed, shard-partitioned event log on AWS. It uses a partitioned log model like Kafka and connects to AWS Lambda through event source mappings.',
      howItsUsed: [
        'Ingest continuous IoT sensor readings, clickstreams, and real-time analytics streams on AWS.',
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
    shortTooltip: 'Event Hubs is a managed Azure event streaming platform with built-in Apache Kafka protocol compatibility.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Azure Event Hubs ingests millions of telemetry and domain events per second into partitioned streams. It exposes a Kafka-compatible endpoint so standard Kafka clients connect without code rewrites.',
      howItsUsed: [
        'Use Event Hubs for IoT ingestion and event-driven messaging in Azure environments.',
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
    shortTooltip: 'Upstash QStash is a serverless queue that delivers jobs, retries, and schedules through signed HTTP POST callbacks.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Upstash QStash is built for serverless and edge platforms such as Vercel and Cloudflare Workers. You enqueue jobs over HTTP, and QStash calls your worker endpoint back with retries, backoff, and a DLQ.',
      howItsUsed: [
        'Decouple webhook intake from slow processing on serverless platforms that cannot run long-lived worker loops.',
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
    shortTooltip: 'Temporal is a durable workflow engine that persists multi-step sagas, timers, and retries across crashes.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Temporal lets you write multi-step, long-running workflows such as order sagas with compensating refunds or 7-day onboarding sequences in TypeScript or Go. Its execution state persists across server crashes and deployments.',
      howItsUsed: [
        'Orchestrate multi-service sagas when every step requires deterministic retries and compensation tracking.',
        'Replace custom glue scripts and scattered cron tables when workflows span hours or days.',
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
    shortTooltip: 'Inngest is a durable workflow platform that adds `step.run`, `step.sleep`, rate limits, and retries to serverless functions.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Inngest adds durable multi-step execution, sleep timers, concurrency caps, and retries to standard HTTP and serverless endpoints. You do not need to manage queues or state machines by hand.',
      howItsUsed: [
        'Build multi-step AI and document pipelines such as OCR, chunking, and embedding, or run delayed follow-ups in serverless apps.',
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
    shortTooltip: 'Step Functions is a managed AWS state-machine service that coordinates multi-step AWS Lambda workflows, branches, retries, and rollbacks.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'AWS Step Functions coordinates chains of serverless functions outside individual AWS Lambda timeouts. A workflow can pause for hours, branch in parallel, and run compensating rollback steps when a task fails.',
      howItsUsed: [
        'Replace synchronous chains of AWS Lambda functions calling other AWS Lambda functions with observable, crash-safe state machines.',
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
    shortTooltip: 'Cloudflare Workflows provides durable multi-step execution and sleep timers for Cloudflare Workers.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Cloudflare Workflows lets Cloudflare Workers run multi-step durable tasks that retry individual steps. Workflows can sleep for minutes or days without holding open compute.',
      howItsUsed: [
        'Coordinate multi-step webhooks, billing checks, and async pipelines on Cloudflare\'s edge.',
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
    shortTooltip: 'Schema Registry is a versioned catalog for Avro, Protobuf, and JSON Schema that blocks breaking event changes in CI/CD.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'A Schema Registry stores every version of your event schemas and enforces compatibility rules such as backward compatibility. Producers cannot rename or drop fields that break downstream consumers.',
      howItsUsed: [
        'Run Schema Registry compatibility checks in CI/CD before deploying producer changes in event-driven systems.',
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
    shortTooltip: 'Node.js is a non-blocking JavaScript and TypeScript runtime built for high-concurrency I/O APIs, BFFs, and serverless functions.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Node.js runs JavaScript and TypeScript on the server with a single-threaded, non-blocking event loop. It handles thousands of concurrent HTTP and database I/O calls as long as heavy CPU tasks stay off the main thread.',
      howItsUsed: [
        'Run modular monoliths, BFF aggregation layers, and low-cold-start serverless handlers on Node.js.',
        'Offload heavy synchronous CPU tasks such as PDF rendering, image resizing, and large CSV exports to background workers.',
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
    shortTooltip: 'TypeScript is a statically typed superset of JavaScript that checks API contracts, DTOs, and module boundaries at compile time.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'TypeScript adds static types to JavaScript. Mismatched DTO fields, unhandled error cases, and broken module interfaces fail at build time instead of in production.',
      howItsUsed: [
        'Pair TypeScript with Zod to validate untrusted runtime JSON and infer exact types.',
        'Refactor large modular monolith codebases with compiler checks across module boundaries.',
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
    shortTooltip: 'Python is a high-level language widely used for ML inference, data pipelines, and web APIs with FastAPI or Django.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Python has the broadest library ecosystem for machine learning, LLM orchestration, OCR, and data science. Needing Python libraries is one of the strongest reasons a TypeScript or Go team extracts a dedicated polyglot microservice.',
      howItsUsed: [
        'Run isolated ML, recommendation, or fraud services and GPU workers that communicate over HTTP, gRPC, or event queues.',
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
    shortTooltip: 'Go is a statically compiled language with lightweight goroutines used for proxies, high-QPS services, and infrastructure tools.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Go compiles to small single binaries with low memory usage and built-in goroutines for concurrency. Teams use it for Docker, Kubernetes, and high-throughput backend microservices.',
      howItsUsed: [
        'Build high-throughput API gateways, low-latency microservices, and compute-heavy concurrent workers in Go.',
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
    shortTooltip: 'Rust is a memory-safe compiled language without garbage-collection pauses for low-latency and CPU-heavy services.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Rust runs at C-level speed with compile-time memory safety and no garbage-collection pauses. It fits real-time engines, proxies, and media processors that face tight p99 latency or CPU limits.',
      howItsUsed: [
        'Build specialized hot-path services such as real-time engines, high-frequency routers, and media or cryptography workers in polyglot organizations.',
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
    shortTooltip: 'Java is a strongly typed JVM language widely used for large-scale financial and enterprise microservices.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Java and the Spring Boot ecosystem run large enterprise and banking backends. The JVM delivers high multi-threaded throughput and mature observability tooling.',
      howItsUsed: [
        'Build multi-team enterprise microservices and high-throughput Kafka stream processors in Java.',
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
    shortTooltip: 'Fastify is a low-overhead Node.js HTTP framework with JSON schema validation, plugin encapsulation, and Pino logging.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Fastify is a fast Node.js web framework whose plugin encapsulation model matches modular monolith boundaries. It includes JSON schema validation and structured Pino logging.',
      howItsUsed: [
        'Register each domain module as an encapsulated Fastify plugin, such as `app.register(billingRoutes, { prefix: "/billing" })`.',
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
    shortTooltip: 'Express is a minimalist Node.js HTTP router and middleware framework.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Express provides a small middleware and routing layer with `app.get`, `app.post`, and `app.use`. It has the largest middleware ecosystem in Node.js.',
      howItsUsed: [
        'Use Express for simple APIs and modular monoliths, and add explicit body size limits, Zod validation, and centralized error middleware.',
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
    shortTooltip: 'GraphQL is a typed API query language that lets clients request exact nested fields in one round-trip.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'GraphQL exposes a strongly typed schema so web and mobile clients fetch only the fields they need in a single query. This prevents over-fetching and replaces multiple sequential REST requests.',
      howItsUsed: [
        'Run GraphQL inside a BFF that aggregates several backend modules or microservices.',
        'Pair GraphQL with DataLoader to prevent N+1 queries, enforce query depth and cost limits, and use Automatic Persisted Queries for CDN caching.',
      ],
      watchOut: 'Without query complexity and depth caps, a single deeply nested query can cause a DoS against your database.',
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
    shortTooltip: 'Apollo is a TypeScript GraphQL server toolkit that supports persisted queries, caching plugins, and federated subgraphs.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Apollo Server runs production GraphQL APIs and BFFs in Node.js and TypeScript. It includes Automatic Persisted Queries, tracing plugins, and Apollo Federation for multi-team microservice schemas.',
      howItsUsed: [
        'Use Apollo Server as the GraphQL runtime for BFF layers that aggregate REST and gRPC microservices.',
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
    shortTooltip: 'tRPC is a zero-codegen RPC framework that shares TypeScript types between backend procedures and frontend clients.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'tRPC lets TypeScript monorepos call backend functions from the frontend with autocomplete and compile-time type safety. It requires no OpenAPI or GraphQL code generation step.',
      howItsUsed: [
        'Use tRPC when both frontend and backend live in the same TypeScript repository, and use REST with OpenAPI for external or polyglot consumers.',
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
    shortTooltip: 'Zod is a TypeScript-first schema library that validates untrusted JSON payloads, webhooks, and events at runtime.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'The TypeScript compiler erases static types at build time. Zod validates incoming HTTP bodies, environment variables, and queue events at runtime so malformed payloads fail with HTTP `400` or route to a DLQ before corrupting your database.',
      howItsUsed: [
        'Validate every API route input and every event-driven consumer payload with Zod before processing it.',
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
    shortTooltip: 'OpenAPI is a YAML and JSON specification for describing REST endpoints, schemas, and authentication, and for generating typed SDKs.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'OpenAPI documents every REST route, request and response shape, and error status in a machine-readable specification. Teams use it for interactive docs, contract checks, and generated client SDKs across polyglot services.',
      howItsUsed: [
        'Publish OpenAPI specs to prevent breaking API changes between microservices and frontend or mobile teams.',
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
    shortTooltip: 'Protobuf is a compact, strongly typed binary schema format used by gRPC and backward-compatible Kafka events.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Protocol Buffers compile `.proto` schemas into compact binary encoders for Go, TypeScript, Java, and Python. Numbered field tags keep additive schema changes compatible across deployments.',
      howItsUsed: [
        'Use Protobuf as the default wire format for internal gRPC calls and strict Schema Registry event topics.',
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
    shortTooltip: 'Avro is a schema-based binary format often paired with Apache Kafka and Schema Registry for safe event evolution.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Apache Avro serializes events in a compact binary format using a JSON schema stored in a Schema Registry. This gives Kafka streams low wire overhead and strict backward and forward compatibility checks.',
      howItsUsed: [
        'Use Avro as the event payload format for large Kafka analytics pipelines and enterprise event-driven systems.',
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
    shortTooltip: 'AWS Lambda is an event-driven serverless runtime that scales from zero to thousands of concurrent executions.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'AWS Lambda runs stateless handler functions in response to API Gateway requests, S3 uploads, SQS batches, or EventBridge rules. AWS bills per request and per GB-second of execution.',
      howItsUsed: [
        'Initialize SDK clients and pooled database clients at module scope so warm containers reuse them.',
        'Set reserved concurrency caps and billing alarms to prevent runaway costs and downstream database overload.',
      ],
      watchOut: 'Do not chain AWS Lambda functions synchronously so one function waits on another. Synchronous chains double-bill idle wait time and stack cold starts.',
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
    shortTooltip: 'Cloudflare Workers runs V8 isolate serverless functions with 0 to 5 ms cold starts across more than 300 global edge locations.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Cloudflare Workers runs lightweight V8 isolates on Cloudflare\'s global edge instead of booting Linux containers. Cold starts stay near zero for authentication checks, redirects, webhooks, and edge caching.',
      howItsUsed: [
        'Use Cloudflare Workers for edge routing, JWT checks, webhook verification, and geo-distributed reads, paired with Hyperdrive for regional SQL databases.',
      ],
      watchOut: 'Do not run multi-query relational writes from Tokyo against a single `us-east-1` PostgreSQL database. Co-locate database-heavy routes in the same region.',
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
    shortTooltip: 'Cloudflare is an edge cloud platform that provides CDN caching, DDoS and WAF protection, zero-egress R2 storage, KV, and Workers.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Cloudflare runs in front of backends worldwide to block DDoS attacks and cache public GET responses at the edge. It also stores files in S3-compatible R2 buckets with zero egress fees and runs edge Workers.',
      howItsUsed: [
        'Place Cloudflare WAF and rate limiting in front of serverless or monolith APIs.',
        'Use Cloudflare R2 as a zero-egress-fee alternative to AWS S3 for media and PDF downloads.',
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
    shortTooltip: 'Durable Objects are globally unique, single-threaded stateful edge instances for WebSocket rooms, rate limiters, and locks.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Standard serverless functions are stateless and ephemeral. Cloudflare Durable Objects give each room, document, or tenant a single strongly consistent stateful instance with attached storage and WebSocket hibernation.',
      howItsUsed: [
        'Build collaborative rooms, live chat channels, and strongly consistent per-tenant rate limiters without running persistent Node.js servers.',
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
    shortTooltip: 'Vercel is a hosting and serverless function platform integrated with Git deployments and a global CDN.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Vercel deploys web apps alongside serverless API functions on every Git push. Teams use it for MVPs, webhook endpoints, and lightweight BFF routes.',
      howItsUsed: [
        'Run regional functions co-located with your primary PostgreSQL database for multi-query API routes.',
        'Pair Vercel with Upstash QStash or Inngest when background work exceeds HTTP function timeouts.',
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
    shortTooltip: 'Serverless Framework is an infrastructure-as-code CLI that deploys AWS Lambda functions, HTTP routes, queues, and IAM roles from `serverless.yml`.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Serverless Framework defines your functions, API Gateway routes, SQS triggers, and per-function IAM permissions in one version-controlled `serverless.yml` file.',
      howItsUsed: [
        'Keep serverless infrastructure reproducible across development, staging, and production environments.',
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
    shortTooltip: 'Firebase is a Google backend platform with Authentication, Cloud Firestore, Cloud Functions, and global Hosting.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Firebase bundles managed authentication for OIDC, SSO, and email with real-time databases, serverless Cloud Functions, and global static or SSR hosting. Small teams can ship with minimal operational work.',
      howItsUsed: [
        'Use Firebase Auth to verify signed JWTs alongside static or SPA Hosting and managed serverless triggers.',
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
    shortTooltip: 'CloudFront is the AWS Content Delivery Network that caches static assets, media, and public API responses at edge locations.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Amazon CloudFront runs in front of S3 buckets, Load Balancers, and API Gateways to serve cached files and public GET responses close to users. Caching at the edge lowers origin load and egress latency.',
      howItsUsed: [
        'Pair CloudFront with S3 for image and video delivery and with AWS WAF for edge bot and DDoS filtering.',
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
    shortTooltip: 'Fastly is an edge CDN with about 150 ms cache purging and WebAssembly edge compute.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Fastly is an edge CDN used by APIs and high-traffic media sites that need fast global cache invalidation. It supports programmable VCL and WebAssembly logic at the edge.',
      howItsUsed: [
        'Cache public catalog and media GET responses with surrogate keys for instant targeted purges on update.',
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
    shortTooltip: 'Docker packages backend apps and dependencies into portable containers, and Docker Compose boots local databases and brokers with one command.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Docker bundles code and runtime dependencies into an immutable image so your backend runs the same way on your laptop and in production. Docker Compose starts PostgreSQL, Redis, RabbitMQ, and your API together locally.',
      howItsUsed: [
        'Package modular monoliths, microservices, and background workers as Docker containers.',
        'Handle `SIGTERM` inside Docker containers for zero-downtime rolling restarts.',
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
    shortTooltip: 'Kubernetes automates container scheduling, autoscaling, rolling deployments, readiness probes, and cluster DNS across servers.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Kubernetes manages fleets of Docker containers across a cluster. It restarts crashed pods, rolls out new versions with `/readyz` checks, scales replicas on CPU or queue depth, and manages internal service DNS.',
      howItsUsed: [
        'Use Kubernetes for medium and large microservice fleets, and skip its operational overhead for a 5-person startup.',
      ],
      watchOut: 'Running Kubernetes for a small MVP wastes engineering time and baseline cloud spend. Wait until multi-service scale justifies it.',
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
    shortTooltip: 'NGINX is a lightweight HTTP reverse proxy used for TLS termination, Strangler Fig path routing, and load balancing.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'NGINX runs in front of backend processes to terminate HTTPS and distribute traffic across replicas. It also routes URL prefixes such as `/api/reports/*` to newly extracted services during Strangler Fig migrations.',
      howItsUsed: [
        'Deploy NGINX as an L7 routing layer in front of modular monoliths and hybrid architectures.',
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
    shortTooltip: 'Envoy is a C++ L7 proxy for API gateways and service meshes with retries, circuit breaking, and OpenTelemetry tracing.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Envoy is an L7 proxy designed for dynamic microservice clusters. It handles canary traffic splits, retries, circuit breaking, and mTLS sidecars, and Istio uses it internally.',
      howItsUsed: [
        'Run Envoy as an edge API gateway or sidecar proxy in large Kubernetes microservice platforms.',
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
    shortTooltip: 'Istio is a Kubernetes service mesh that injects Envoy sidecars for mTLS, distributed tracing, and canary traffic shifting.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Istio places an Envoy proxy next to every pod to manage microservice networking. It adds mTLS encryption, traffic mirroring, and canary traffic splits without changes to application code.',
      howItsUsed: [
        'Adopt Istio when you have more than 20 microservices and dedicated platform engineers. Earlier on, use plain cluster DNS and OpenTelemetry.',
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
    shortTooltip: 'OpenTelemetry is a vendor-neutral observability SDK that propagates a single `traceId` across HTTP, queues, and SQL queries.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'OpenTelemetry instruments your backend once to emit distributed traces, p95 and p99 latency histograms, and correlated logs. You can export telemetry to Grafana, Datadog, Jaeger, or Honeycomb without vendor lock-in.',
      howItsUsed: [
        'Use OpenTelemetry in microservices and event-driven systems to trace one user checkout across 5 services and 2 queues.',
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
    shortTooltip: 'Prometheus is a time-series metrics engine that scrapes QPS, error rates, queue depth, and p95 and p99 latency histograms.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Prometheus collects numeric metrics from your services on a fixed interval. It feeds Grafana dashboards and triggers SLO alerts such as p99 latency above 400 ms for 5 minutes or a non-empty DLQ.',
      howItsUsed: [
        'Track latency, traffic, errors, and saturation across monoliths and microservices.',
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
    shortTooltip: 'ESLint is a static analyzer that enforces modular monolith import boundaries in CI so modules stay decoupled.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'ESLint checks code style and enforces architectural boundaries in a modular monolith. With `eslint-plugin-boundaries` or `no-restricted-imports`, it blocks pull requests that import another module\'s private database repository.',
      howItsUsed: [
        'Fail CI builds when `modules/projects` tries to import `modules/billing/internal/*`.',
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
    shortTooltip: 'esbuild is a Go-based bundler that strips unused code to shrink serverless bundles and cut cold starts.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'esbuild compiles and tree-shakes TypeScript into small single-file bundles in milliseconds. Removing unused `node_modules` code cuts AWS Lambda and edge cold-start times.',
      howItsUsed: [
        'Bundle each serverless function with only the modular SDK commands it calls.',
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
    shortTooltip: 'Vitest is a Vite-powered unit and integration test runner with built-in TypeScript support.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Vitest runs unit tests, boundary checks, and in-process integration tests for TypeScript backends. It provides fast watch mode and Jest-compatible assertions.',
      howItsUsed: [
        'Test modular monolith domain rules and database transactions in CI without booting full microservice clusters.',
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
    shortTooltip: 'Pact is a contract testing framework that checks microservice API and event schemas without full-stack staging suites.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Deploying 20 microservices into one staging environment to catch breaking JSON changes is slow and prone to breakage. Pact lets each consumer publish its expected API and event contract and verifies the provider against that contract in CI.',
      howItsUsed: [
        'Prevent breaking REST and event-driven contracts between independent microservice teams.',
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
    shortTooltip: 'Sharp is a libvips-backed Node.js library for fast image resizing, WebP conversion, and thumbnail generation in workers.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Sharp resizes and optimizes JPEG, PNG, and WebP images at native C speed inside Node.js. It fits serverless image-pipeline workers triggered by S3 or R2 uploads.',
      howItsUsed: [
        'Run Sharp inside background workers or serverless functions instead of blocking interactive HTTP upload handlers.',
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
    shortTooltip: 'Stripe is a payments platform that uses Idempotency-Key headers, PCI tokenization, and HMAC-signed webhooks.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Stripe handles credit-card vaulting so raw card numbers stay off your servers for PCI compliance. Its API relies on idempotency keys for charges and HMAC-signed webhooks for async payment events.',
      howItsUsed: [
        'Pass an `idempotencyKey` on payment charges so network retries do not double-bill a customer.',
        'Verify `Stripe-Signature` on the raw request body, enqueue the webhook, and reply with HTTP `200` or `202` right away.',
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
    shortTooltip: 'GitHub hosts Git repositories, runs CI/CD automation through GitHub Actions, and sends HMAC-SHA256 signed webhooks.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'GitHub hosts code repositories and runs automated CI/CD workflows through GitHub Actions for linting module boundaries, running tests, and deploying containers or functions. Its webhook system sends HMAC-signed server-to-server callbacks.',
      howItsUsed: [
        'Automate ESLint boundary checks, contract tests, and canary or rolling deployments on merge.',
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
    shortTooltip: 'OIDC is an identity layer on top of OAuth 2.0 that verifies user sign-ins with signed JWT ID tokens.',
    category: 'security',
    drawer: {
      plainEnglish:
        'OpenID Connect is the standard protocol behind Sign in with Google and enterprise SSO. It issues cryptographically signed JWT ID tokens so your backend verifies identity without storing user passwords.',
      howItsUsed: [
        'Choose OIDC over legacy XML-based SAML whenever the identity provider supports it.',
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
    shortTooltip: 'SAML is an enterprise XML-based SSO protocol used by corporate identity providers such as Okta and Entra ID.',
    category: 'security',
    drawer: {
      plainEnglish:
        'SAML 2.0 is an enterprise Single Sign-On standard that large B2B customers often require when connecting Okta or corporate Active Directory to a SaaS app.',
      howItsUsed: [
        'Integrate SAML through audited libraries or auth brokers such as WorkOS, Auth0, or Okta instead of hand-parsing XML signatures.',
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
    shortTooltip: 'Auth0 is a hosted identity provider that handles OIDC and SAML SSO, MFA, JWT issuance, and RBAC roles.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Auth0 handles login UIs, password hashing, MFA, and enterprise SSO. Backend teams focus on domain logic and verify signed JWTs at the API edge.',
      howItsUsed: [
        'Verify Auth0 JWKS public keys in your API middleware and map `sub` and `org_id` to local tenant authorization.',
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
    shortTooltip: 'Clerk is a managed authentication and B2B organization platform with JWT sessions and MFA.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'Clerk provides drop-in authentication, organization switching, RBAC roles, and short-lived JWT sessions for TypeScript SaaS apps.',
      howItsUsed: [
        'Pair Clerk with PostgreSQL RLS by passing the verified `orgId` into every database transaction.',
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
    shortTooltip: 'WorkOS is a unified API that adds enterprise SAML and OIDC SSO, SCIM user offboarding, and audit logs to B2B SaaS apps.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'WorkOS connects your SaaS backend to enterprise identity providers such as Okta, Azure AD, and Google Workspace. Adding SAML SSO and instant employee offboarding takes days instead of months.',
      howItsUsed: [
        'Use WorkOS to meet enterprise SOC2 and SSO requirements without building custom SAML parsers.',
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
    shortTooltip: 'Okta is a corporate SSO and workforce identity directory that enterprises use to manage employee access across SaaS tools.',
    category: 'technology',
    drawer: {
      plainEnglish:
        'When an enterprise adopts your B2B SaaS, its IT team often requires Okta SSO. Employees sign in with corporate credentials and lose access right away upon offboarding.',
      howItsUsed: [
        'Connect Okta to your SaaS app through OIDC or SAML 2.0, either directly or through WorkOS or Auth0.',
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
    shortTooltip: 'WebAuthn is a phishing-resistant W3C browser standard for biometric and hardware-key sign-ins with Passkeys.',
    category: 'security',
    drawer: {
      plainEnglish:
        'WebAuthn replaces shared secrets with public-key cryptography bound to a device\'s Touch ID, Face ID, or hardware security key. It prevents password reuse and phishing attacks.',
      howItsUsed: [
        'Use WebAuthn as a strong MFA or passwordless factor and store its credentials inside the Auth module.',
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
    shortTooltip: 'Argon2id and bcrypt are slow, salted cryptographic password hash functions resistant to GPU brute-force cracking.',
    category: 'security',
    drawer: {
      plainEnglish:
        'Attackers can brute-force fast hashes like SHA-256 billions of times per second on GPUs. Argon2id, the top OWASP recommendation, and bcrypt consume CPU and memory per guess with a unique random salt.',
      howItsUsed: [
        'Hash user passwords with Argon2id or bcrypt, and never store bare SHA-256 hashes or plaintext passwords.',
      ],
      relatedTerms: ['sha-256', 'mfa', 'pii'],
      officialLinks: [
        { label: 'OWASP Password Storage Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html' },
      ],
    },
  },
];
