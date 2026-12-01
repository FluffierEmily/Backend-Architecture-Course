import type { StackComparisonEntry } from '../types/course';

export const BACKEND_LANGUAGES: StackComparisonEntry[] = [
  {
    id: 'typescript-nodejs',
    category: 'languages',
    name: 'TypeScript (Node.js)',
    examples: 'Fastify, Express, NestJS, Hono',
    table: {
      popularity: {
        label: 'Very High',
        detail:
          'JavaScript and TypeScript form the largest web engineering market. Almost every SaaS vendor ships an official TypeScript SDK first, which cuts integration time.',
        tone: 'strong',
      },
      maintainability: {
        label: 'High',
        detail:
          'Strict TypeScript paired with Zod catches broken DTOs and API contract mismatches at compile time. Unchecked npm dependency trees and frequent framework churn require clear repo conventions.',
        tone: 'strong',
      },
      coldStart: {
        label: 'Fast',
        detail:
          'Small bundled handlers start in 100 to 350 ms on AWS Lambda and under 5 ms on Cloudflare Workers V8 isolates. Heavy ORMs or unbundled `node_modules` can push cold starts past 1 second.',
        tone: 'strong',
      },
      performance: {
        label: 'Good (I/O)',
        detail:
          'Non-blocking I/O handles typical JSON CRUD and BFF traffic easily. Because JavaScript runs on one main thread per process, CPU-heavy work such as PDF generation, image resizing, or large JSON parsing blocks other requests unless moved to workers.',
        tone: 'moderate',
      },
      overhead: {
        label: 'Low–Med',
        detail:
          'Initial setup is fast, and teams avoid maintaining two separate languages. Expect mild tooling overhead around ESM versus CommonJS modules, TypeScript compilation, and esbuild bundling for serverless.',
        tone: 'strong',
      },
      cost: {
        label: 'Low–Mid',
        detail:
          'Fast delivery keeps early engineering costs low. At steady high traffic, Node.js uses more RAM per instance than Go or Rust, so compute bills are moderate unless CPU bottlenecks force extra replicas.',
        tone: 'strong',
      },
    },
    explainer: {
      overview:
        'TypeScript on Node.js lets product teams share types, validation schemas, and engineers between frontend and backend. Its non-blocking V8 event loop handles thousands of concurrent HTTP, database, and queue I/O calls cleanly.',
      bestFor: [
        'B2B SaaS modular monoliths with React, Next.js, or mobile clients',
        'BFF aggregation layers and lightweight AWS Lambda or Cloudflare Workers endpoints',
        'Small teams that want every engineer to ship full-stack features',
      ],
      watchOut:
        'Do not run synchronous CPU loops or large file transforms inside the HTTP request path. Offload CPU-bound jobs to BullMQ workers or a dedicated Go, Rust, or Python service.',
    },
  },
  {
    id: 'python',
    category: 'languages',
    name: 'Python',
    examples: 'FastAPI, Django, Flask',
    table: {
      popularity: {
        label: 'Very High',
        detail:
          'Python ranks near the top of developer surveys and dominates AI and data tooling. Hiring generalist backend and ML engineers is straightforward.',
        tone: 'strong',
      },
      maintainability: {
        label: 'Med–High',
        detail:
          'Clean indentation and explicit frameworks like Django keep small and mid-sized apps easy to follow. Large multi-team codebases require strict type hints, mypy or pyright checks, and Pydantic models to prevent runtime type bugs.',
        tone: 'moderate',
      },
      coldStart: {
        label: 'Varies',
        detail:
          'Minimal Python handlers cold-start in 150 to 400 ms on AWS Lambda. Importing large native libraries such as NumPy, Pandas, or PyTorch pushes cold starts to 2 to 5+ seconds and often requires container images or always-on workers.',
        tone: 'moderate',
      },
      performance: {
        label: 'Moderate',
        detail:
          'Async ASGI servers such as FastAPI handle network I/O well. Pure Python CPU loops run much slower than compiled languages, and the Global Interpreter Lock limits multi-core CPU parallelism inside a single process unless code delegates to C or Rust extensions or separate worker processes.',
        tone: 'caution',
      },
      overhead: {
        label: 'Low–Med',
        detail:
          'Django includes an ORM, admin UI, auth, and migrations out of the box. Packaging native C extensions, virtual environments, and async versus sync driver mismatches add moderate ops work, though modern tools like uv simplify dependency management.',
        tone: 'moderate',
      },
      cost: {
        label: 'Variable',
        detail:
          'High developer productivity reduces early payroll cost. At high steady request rates, lower requests per CPU core mean running more containers than Go or Java, and ML workloads add significant GPU spend.',
        tone: 'moderate',
      },
    },
    explainer: {
      overview:
        'Python is the default language for machine learning, LLM orchestration, OCR, and scientific data pipelines. With Django or FastAPI, teams also ship conventional web APIs and internal tools with minimal boilerplate.',
      bestFor: [
        'AI, LLM, OCR, and recommendation microservices alongside a TypeScript or Go core',
        'Data ingestion, ETL pipelines, and analytics backends',
        'Rapid CRUD MVPs built with Django',
      ],
      watchOut:
        'Avoid blocking calls such as synchronous database drivers or `time.sleep` inside `async def` FastAPI routes. Blocking the event loop stalls concurrent requests on that worker.',
    },
  },
  {
    id: 'go',
    category: 'languages',
    name: 'Go',
    examples: 'net/http, Chi, Gin, Echo',
    table: {
      popularity: {
        label: 'High',
        detail:
          'Go powers Docker, Kubernetes, and Prometheus and has a mature hiring pool for backend and platform engineering roles. Its web library ecosystem is smaller than npm or Maven, but its standard library covers HTTP, JSON, crypto, and testing directly.',
        tone: 'strong',
      },
      maintainability: {
        label: 'Very High',
        detail:
          'Go enforces one formatting style with `gofmt`, keeps language features intentionally small, and makes error paths explicit. New engineers can read unfamiliar Go services within days.',
        tone: 'strong',
      },
      coldStart: {
        label: 'Very Fast',
        detail:
          'Go binaries start in 20 to 100 ms with no VM warmup or dependency directory to scan. That speed fits both AWS Lambda and rapid Kubernetes autoscaling.',
        tone: 'strong',
      },
      performance: {
        label: 'Very High',
        detail:
          'Go delivers strong CPU throughput and handles tens of thousands of concurrent network connections using small goroutine stacks. Its low-pause garbage collector keeps p99 latency predictable for almost all web services.',
        tone: 'strong',
      },
      overhead: {
        label: 'Low',
        detail:
          'The toolchain bundles formatting, testing, profiling, and cross-compilation. Container images can be under 25 MB, which speeds up CI/CD and deploys. Writing explicit `if err != nil` checks and hand-wired SQL queries adds modest code verbosity compared to batteries-included frameworks.',
        tone: 'strong',
      },
      cost: {
        label: 'Very Low',
        detail:
          'A Go service often runs in 30 to 100 MB of RAM where a JVM or Node.js service needs 256 MB to 1 GB. That efficiency lowers cloud compute and serverless GB-second bills at scale.',
        tone: 'strong',
      },
    },
    explainer: {
      overview:
        'Go compiles into a single static binary with a fast runtime and lightweight concurrency through goroutines. Backend teams pick Go when they want compiled performance and tiny containers without the learning curve of Rust or the memory footprint of the JVM.',
      bestFor: [
        'High-QPS API gateways, webhooks, and microservices',
        'Concurrent background workers, event consumers, and streaming pipelines',
        'Teams that want predictable operations and minimal container sizes',
      ],
      watchOut:
        'Always pass `context.Context` with timeouts into database and HTTP calls, and close channels cleanly. Unbounded goroutines without cancellation cause memory leaks under slow downstream dependencies.',
    },
  },
  {
    id: 'java',
    category: 'languages',
    name: 'Java',
    examples: 'Spring Boot, Quarkus, Micronaut',
    table: {
      popularity: {
        label: 'Very High',
        detail:
          'Java has one of the largest professional backend talent pools worldwide. Enterprise integrations, compliance libraries, and managed cloud support are battle-tested.',
        tone: 'strong',
      },
      maintainability: {
        label: 'High',
        detail:
          'Strong static typing, backwards compatibility across JVM versions, and mature IDE refactoring keep million-line codebases healthy over a decade. Heavy Spring annotations and abstraction layers can make simple changes feel verbose.',
        tone: 'strong',
      },
      coldStart: {
        label: 'Slow (JVM)',
        detail:
          'Traditional JVM startup loads classes and warms up the JIT compiler, taking 1 to 5+ seconds. AWS Lambda SnapStart, CRaC checkpoints, or GraalVM Native Image cut startup to 50 to 250 ms at the cost of extra build complexity.',
        tone: 'caution',
      },
      performance: {
        label: 'Very High',
        detail:
          'Once warm, the JIT compiler optimizes hot loops close to native speed. Modern Java 21+ virtual threads let straightforward blocking code scale to high concurrency without reactive callback complexity.',
        tone: 'strong',
      },
      overhead: {
        label: 'Med–High',
        detail:
          'Gradle or Maven builds, Spring Boot configuration, and JVM heap and garbage-collection tuning require more platform knowledge than Go or Node.js. Container images are also larger.',
        tone: 'caution',
      },
      cost: {
        label: 'Mid–High',
        detail:
          'Each JVM process reserves a larger baseline heap, often 512 MB to 2 GB. That baseline makes dozens of tiny idle microservices expensive, though steady high-throughput services achieve strong cost per request.',
        tone: 'moderate',
      },
    },
    explainer: {
      overview:
        'Java and the JVM run a large share of global banking, e-commerce, and enterprise backends. Years of JVM engineering give Java mature observability, strong static typing, and rock-solid drivers for PostgreSQL, Kafka, and distributed tracing.',
      bestFor: [
        'Large multi-team enterprise and fintech systems with strict long-term contracts',
        'High-throughput Kafka stream processing and transactional ledgers',
        'Organizations that already have JVM platform tooling and SRE expertise',
      ],
      watchOut:
        'Do not deploy vanilla Spring Boot on bursty serverless functions without SnapStart or Native Image. Cold starts will spike p99 latency for end users.',
    },
  },
  {
    id: 'csharp-dotnet',
    category: 'languages',
    name: 'C# (.NET)',
    examples: 'ASP.NET Core, Minimal APIs, EF Core',
    table: {
      popularity: {
        label: 'High',
        detail:
          'C# has a deep hiring pool across enterprise SaaS, gaming backends, and finance. It is less common in early-stage consumer startups than TypeScript or Python, so local hiring markets vary.',
        tone: 'strong',
      },
      maintainability: {
        label: 'Very High',
        detail:
          'C# pairs modern language ergonomics such as records, pattern matching, and nullable reference types with a Microsoft-maintained standard library. Low framework fragmentation reduces upgrade churn.',
        tone: 'strong',
      },
      coldStart: {
        label: 'Moderate',
        detail:
          'Standard JIT .NET apps cold-start in 300 ms to 1.5 s, faster than heavy Spring Boot apps but slower than Go. .NET Native AOT compiles ahead of time and drops cold starts to 30 to 120 ms, with some reflection limits.',
        tone: 'moderate',
      },
      performance: {
        label: 'Very High',
        detail:
          'ASP.NET Core ranks near the top of web framework benchmarks. Its Kestrel HTTP server, `async`/`await` runtime, and `Span<T>` memory APIs deliver high RPS with low GC pressure.',
        tone: 'strong',
      },
      overhead: {
        label: 'Low–Med',
        detail:
          'Project scaffolding, dependency injection, OpenTelemetry hooks, and EF Core migrations follow one official pattern. Teams spend less time debating libraries and run standard Linux Docker containers in production.',
        tone: 'strong',
      },
      cost: {
        label: 'Moderate',
        detail:
          'Baseline RAM sits between Go and Java, typically 128 to 512 MB per service. Running .NET on Linux containers eliminates legacy Windows Server licensing costs.',
        tone: 'strong',
      },
    },
    explainer: {
      overview:
        'Modern .NET is open source, cross-platform on Linux, and ships a cohesive web stack in ASP.NET Core. Teams get strong static typing, high throughput, and built-in dependency injection, configuration, and observability without assembling 15 third-party packages.',
      bestFor: [
        'B2B SaaS modular monoliths and enterprise microservices',
        'High-throughput HTTP APIs where teams want cohesive official libraries',
        'Organizations invested in Azure, SQL Server, or PostgreSQL with EF Core',
      ],
      watchOut:
        'Watch out for EF Core N+1 lazy-loading queries and accidental sync-over-async calls like `.Result` or `.Wait()`, which can starve the .NET thread pool under load.',
    },
  },
  {
    id: 'rust',
    category: 'languages',
    name: 'Rust',
    examples: 'Axum, Actix Web, Tokio',
    table: {
      popularity: {
        label: 'Growing',
        detail:
          'Rust adoption is growing steadily in infrastructure, proxies, databases, and edge runtimes. The hiring pool for production web engineers is still smaller than TypeScript, Python, Java, or Go.',
        tone: 'moderate',
      },
      maintainability: {
        label: 'High',
        detail:
          'The ownership model and strict type system eliminate null dereferences, use-after-free bugs, and data races before deployment. However, onboarding engineers unfamiliar with lifetimes and async traits takes months rather than weeks.',
        tone: 'moderate',
      },
      coldStart: {
        label: 'Ultra Fast',
        detail:
          'Rust binaries start in 10 to 50 ms on AWS Lambda and compile cleanly to WebAssembly for edge workers. Minimal memory setup makes it the fastest cold-start option for serverless.',
        tone: 'strong',
      },
      performance: {
        label: 'Maximum',
        detail:
          'Rust delivers maximum CPU efficiency, tiny memory footprints of 10 to 40 MB, and zero garbage-collection pauses. It excels at video or image pipelines, parsers, proxies, and real-time matching engines.',
        tone: 'strong',
      },
      overhead: {
        label: 'High',
        detail:
          'Strict compiler checks, lifetime annotations, and long release compile times slow down CI pipelines and early product iteration. Teams often avoid Rust for rapidly changing business CRUD endpoints.',
        tone: 'caution',
      },
      cost: {
        label: 'Mixed',
        detail:
          'Rust cuts AWS compute and memory bills drastically at massive scale. For typical early-stage apps under 500 QPS, extra engineering hours usually cost far more than the cloud servers saved.',
        tone: 'moderate',
      },
    },
    explainer: {
      overview:
        'Rust compiles directly to machine code with compile-time memory safety and no garbage collector. Teams choose Rust when predictable sub-millisecond p99 latency, raw CPU speed, or extreme compute efficiency matters more than rapid CRUD iteration.',
      bestFor: [
        'Performance-critical microservices extracted from a TypeScript or Python core',
        'Custom API gateways, rate limiters, telemetry collectors, and real-time engines',
        'CPU-heavy serverless workers billed by GB-second',
      ],
      watchOut:
        'Do not pick Rust for an early CRUD MVP unless your team already knows it well. Shipping slower during product discovery carries higher risk than spending $50 more per month on compute.',
    },
  },
  {
    id: 'php-laravel',
    category: 'languages',
    name: 'PHP (Laravel)',
    examples: 'Laravel, Symfony, Octane',
    table: {
      popularity: {
        label: 'High',
        detail:
          'PHP still powers a huge portion of production websites and e-commerce stores. Laravel has an active ecosystem and many experienced full-stack engineers, though fewer distributed-systems teams pick it for microservices.',
        tone: 'strong',
      },
      maintainability: {
        label: 'Med–High',
        detail:
          'PHP 8 adds strict scalar types, enums, and static analysis through PHPStan. Laravel conventions make projects consistent across teams, while legacy untyped PHP codebases can be painful to modernize.',
        tone: 'moderate',
      },
      coldStart: {
        label: 'Fast',
        detail:
          'Traditional PHP-FPM boots cleanly per request with OPcache in milliseconds, and serverless adapters such as Bref run fast on AWS Lambda. Laravel Octane keeps the app resident in memory for lower per-request overhead.',
        tone: 'strong',
      },
      performance: {
        label: 'Good',
        detail:
          'PHP 8 handles standard database-backed SaaS and e-commerce traffic well. Its shared-nothing request lifecycle is less suited for high-concurrency WebSockets, gRPC streams, or CPU-heavy workers compared to Go or Rust.',
        tone: 'moderate',
      },
      overhead: {
        label: 'Very Low',
        detail:
          'Config overhead is among the lowest in backend engineering. Laravel includes official first-party solutions for queues, websockets, billing, and local environments, removing integration glue.',
        tone: 'strong',
      },
      cost: {
        label: 'Low',
        detail:
          'Small teams ship features fast on inexpensive Linux VMs or managed PaaS hosts. Scaling to very high concurrency may require Octane, Redis caching, or extracting specialized workers.',
        tone: 'strong',
      },
    },
    explainer: {
      overview:
        'Modern PHP 8 with Laravel is built for shipping full-featured web products quickly. Laravel bundles routing, Eloquent ORM, background queues, authentication, scheduled jobs, and migrations into one opinionated framework.',
      bestFor: [
        'Small teams building SaaS modular monoliths, marketplaces, or admin portals',
        'E-commerce and CMS platforms where delivery speed beats raw compute density',
        'Teams that prefer one opinionated framework over assembling libraries',
      ],
      watchOut:
        'Laravel Eloquent makes N+1 query bugs easy to introduce accidentally. Enable `Model::preventLazyLoading()` in development and move heavy tasks to queued jobs.',
    },
  },
];

export const DATABASE_SERVICES: StackComparisonEntry[] = [
  {
    id: 'managed-sql-rds',
    category: 'databases',
    name: 'Managed Relational SQL',
    examples: 'Amazon RDS, Cloud SQL (PostgreSQL, MySQL)',
    table: {
      popularity: {
        label: 'Very High',
        detail:
          'PostgreSQL is the most widely adopted primary database for new backend systems. Almost every ORM, BI tool, migration runner, and engineer supports it directly.',
        tone: 'strong',
      },
      maintainability: {
        label: 'Very High',
        detail:
          'Enforced schemas, unique constraints, and foreign keys stop bad data at the storage layer. Zero-downtime Expand-and-Contract migrations keep rolling deploys safe as teams grow.',
        tone: 'strong',
      },
      coldStart: {
        label: 'None',
        detail:
          'Provisioned instances stay warm 24/7 with zero cold-start latency. During a primary zone outage, Multi-AZ failover promotes a standby replica in about 30 to 60 seconds.',
        tone: 'strong',
      },
      performance: {
        label: 'High',
        detail:
          'A well-indexed primary handles thousands of queries per second with single-digit millisecond latency. Teams scale in stages: fix indexes, add Redis caching, add read replicas, partition large tables, and shard only at extreme scale.',
        tone: 'strong',
      },
      overhead: {
        label: 'Low–Med',
        detail:
          'Cloud providers automate OS patches, automated backups, and point-in-time recovery. Engineers still size instances, monitor storage IOPS, and add PgBouncer or RDS Proxy before connecting bursty serverless functions.',
        tone: 'moderate',
      },
      cost: {
        label: 'Fixed',
        detail:
          'Billing is predictable because you pay for provisioned vCPU, RAM, and SSD storage. Small dev instances cost $15 to $50 per month, while Multi-AZ production primaries with replicas range from $150 to $1,000+ per month.',
        tone: 'moderate',
      },
    },
    explainer: {
      overview:
        'Managed PostgreSQL and MySQL services such as Amazon RDS and Google Cloud SQL are the safest starting point for most backends. They provide ACID transactions, flexible SQL queries, JSONB columns, and PostgreSQL RLS for multi-tenant isolation.',
      bestFor: [
        'Modular monoliths and microservices with relational domain models',
        'Billing ledgers, inventory, permissions, and multi-tenant B2B SaaS',
        'Steady production traffic where predictable monthly cost matters',
      ],
      watchOut:
        'Opening raw TCP connections directly from hundreds of AWS Lambda invocations exhausts PostgreSQL `max_connections`. Put RDS Proxy or PgBouncer in front of serverless callers.',
    },
  },
  {
    id: 'serverless-postgres',
    category: 'databases',
    name: 'Serverless PostgreSQL',
    examples: 'Neon, Aurora Serverless v2, Supabase',
    table: {
      popularity: {
        label: 'High',
        detail:
          'Adoption has grown rapidly among TypeScript, Vercel, and AWS serverless teams that want standard PostgreSQL without managing instances or PgBouncer clusters.',
        tone: 'strong',
      },
      maintainability: {
        label: 'Very High',
        detail:
          'You keep full PostgreSQL compatibility, standard SQL migrations, and extensions. Copy-on-write database branching lets CI test migrations against an isolated production-shaped clone per pull request.',
        tone: 'strong',
      },
      coldStart: {
        label: 'Fast–Med',
        detail:
          'When scale-to-zero suspends an idle database, the first query takes roughly 300 ms to 2 seconds to wake compute. Production tiers avoid this by setting a minimum warm compute floor.',
        tone: 'moderate',
      },
      performance: {
        label: 'High',
        detail:
          'Warm query performance matches standard PostgreSQL for indexed workloads. Sudden bursts can see brief tail-latency bumps while compute units scale up and buffer caches warm.',
        tone: 'strong',
      },
      overhead: {
        label: 'Very Low',
        detail:
          'Operational overhead is very low. Built-in poolers, automatic storage growth, and managed TLS remove common RDS setup steps, though query indexing and migration discipline still apply.',
        tone: 'strong',
      },
      cost: {
        label: 'Variable',
        detail:
          'Side projects, staging branches, and spiky apps often cost $0 to $25 per month. Under sustained 24/7 high CPU load, per-ACU or compute-hour pricing can cost more than reserved RDS instances.',
        tone: 'moderate',
      },
    },
    explainer: {
      overview:
        'Serverless PostgreSQL separates storage from compute so database capacity scales up during traffic spikes and pauses or shrinks when idle. Platforms such as Neon and Supabase also include built-in connection pooling and HTTP drivers.',
      bestFor: [
        'Startups, preview environments, and bursty SaaS apps needing real SQL',
        'Serverless APIs on AWS Lambda, Vercel, or Cloudflare Workers',
        'Small teams without dedicated database administrators',
      ],
      watchOut:
        'Disable scale-to-zero on latency-sensitive production apps, and set compute autoscaling caps so a runaway unindexed query does not scale your bill unexpectedly.',
    },
  },
  {
    id: 'managed-kv-dynamodb',
    category: 'databases',
    name: 'Managed Key-Value NoSQL',
    examples: 'Amazon DynamoDB',
    table: {
      popularity: {
        label: 'High',
        detail:
          'DynamoDB is widely used in AWS-native microservices and serverless platforms, especially for high-scale lookup tables, shopping carts, and event-driven streams.',
        tone: 'strong',
      },
      maintainability: {
        label: 'Medium',
        detail:
          'Because DynamoDB has no arbitrary SQL JOINs, teams design partition keys, sort keys, and Global Secondary Indexes around known queries up front. Changing product requirements later often requires backfilling new indexes or migrating data.',
        tone: 'caution',
      },
      coldStart: {
        label: 'None',
        detail:
          'There is zero database cold start because DynamoDB is multi-tenant managed infrastructure accessed over HTTPS. Serverless functions connect instantly without pooling proxies.',
        tone: 'strong',
      },
      performance: {
        label: 'Very High',
        detail:
          'Primary-key reads and writes stay in single-digit milliseconds regardless of table size. DynamoDB Streams also emit row mutations directly into AWS Lambda for event-driven fan-out.',
        tone: 'strong',
      },
      overhead: {
        label: 'Low Ops',
        detail:
          'Infrastructure maintenance is near zero with no servers, storage resizing, or patching. The engineering cost shifts to data modeling, single-table conventions, and avoiding hot partition keys.',
        tone: 'moderate',
      },
      cost: {
        label: 'Pay-Per-Use',
        detail:
          'On-Demand pricing drops to near $0 when traffic is idle. High sustained write volume, large item sizes, multiple GSIs, or accidental full-table `Scan` operations can drive bills far above PostgreSQL unless switched to Provisioned capacity.',
        tone: 'moderate',
      },
    },
    explainer: {
      overview:
        'Amazon DynamoDB is a fully managed key-value and document store accessed over stateless HTTPS calls. It eliminates TCP connection limits and delivers predictable single-digit millisecond latency from 10 to 10 million requests per second.',
      bestFor: [
        'High-concurrency AWS Lambda backends with known key-lookup patterns',
        'Idempotency key stores, session tokens, playback progress, and IoT state',
        'Workloads needing zero server maintenance and automatic global tables',
      ],
      watchOut:
        'Never treat DynamoDB like a flexible relational database for evolving reporting queries. Avoid `Scan` calls in production routes and watch for hot partition keys.',
    },
  },
  {
    id: 'managed-document-db',
    category: 'databases',
    name: 'Managed Document Database',
    examples: 'MongoDB Atlas, Cloud Firestore',
    table: {
      popularity: {
        label: 'Very High',
        detail:
          'MongoDB and Firebase Firestore have huge communities, strong TypeScript and mobile SDKs, and abundant tutorials for rapid app development.',
        tone: 'strong',
      },
      maintainability: {
        label: 'Medium',
        detail:
          'Flexible schemas let small teams ship new fields without SQL migrations. Over time, missing database-level validation causes inconsistent historical documents unless enforced with Zod or JSON Schema validators.',
        tone: 'moderate',
      },
      coldStart: {
        label: 'None–Fast',
        detail:
          'Dedicated MongoDB Atlas clusters and Cloud Firestore have no cold-start delay. Serverless or free paused tiers can pause after inactivity and add a brief wake delay.',
        tone: 'strong',
      },
      performance: {
        label: 'High',
        detail:
          'Fetching an entire nested document by ID or indexed field is fast and avoids multi-table joins. Performance degrades when apps model heavily relational data and rely on expensive `$lookup` joins or fan-out updates across many documents.',
        tone: 'strong',
      },
      overhead: {
        label: 'Low',
        detail:
          'Both Atlas and Firestore manage clustering, replication, and backups automatically. Firestore also reduces backend boilerplate for mobile apps, though complex Security Rules and composite indexes need careful auditing.',
        tone: 'strong',
      },
      cost: {
        label: 'Variable',
        detail:
          'Generous free tiers make early MVPs nearly free. Cloud Firestore charges per document read, write, and delete, so broad real-time listeners or unpaginated lists can spike bills quickly. Dedicated Atlas clusters scale in cost with RAM and storage tiers ($60 to $1,000+ per month).',
        tone: 'moderate',
      },
    },
    explainer: {
      overview:
        'Document databases store nested JSON-like records in collections rather than flat relational tables. MongoDB Atlas fits flexible product catalogs and CMS trees, while Cloud Firestore adds real-time mobile and web subscriptions with declarative Security Rules.',
      bestFor: [
        'Nested tree-shaped data such as CMS pages, forms, and varied product catalogs',
        'Mobile and web apps needing offline cache and real-time sync with Firestore',
        'Isolated catalog or activity-log microservices with few cross-entity relations',
      ],
      watchOut:
        'If your core entities reference each other heavily, such as users, teams, invoices, and permissions, a relational SQL database is usually simpler and safer long term.',
    },
  },
  {
    id: 'managed-in-memory-redis',
    category: 'databases',
    name: 'Managed In-Memory Store',
    examples: 'Redis Cloud, AWS ElastiCache, Upstash Redis',
    table: {
      popularity: {
        label: 'Very High',
        detail:
          'Redis is the default in-memory companion store across Node.js, Python, Go, Java, and .NET backends. Managed services such as ElastiCache, Redis Cloud, and Upstash remove cluster operations.',
        tone: 'strong',
      },
      maintainability: {
        label: 'High',
        detail:
          'Data structures like strings, hashes, sorted sets, and streams are simple to reason about. Maintainability risks come from ad-hoc key naming and stale cache invalidation bugs.',
        tone: 'strong',
      },
      coldStart: {
        label: 'None',
        detail:
          'Dedicated clusters stay resident in RAM with zero cold start. Upstash Redis exposes a stateless REST API so serverless and edge functions avoid TCP connection churn.',
        tone: 'strong',
      },
      performance: {
        label: 'Ultra High',
        detail:
          'In-memory execution delivers sub-millisecond to 2 ms latency and handles hundreds of thousands of atomic increments or reads per second on a single node.',
        tone: 'strong',
      },
      overhead: {
        label: 'Low–Med',
        detail:
          'Managed providers handle replication and patching. Engineers still need explicit TTLs, an eviction policy such as `allkeys-lru`, TTL jitter to stop cache stampedes, and fallback behavior if Redis is briefly unavailable.',
        tone: 'moderate',
      },
      cost: {
        label: 'RAM-Driven',
        detail:
          'RAM is far more expensive per gigabyte than SSD storage. Serverless per-command Redis starts at $0 to $30 per month for light traffic, while dedicated HA clusters run $50 to $300+ per month as dataset size grows.',
        tone: 'moderate',
      },
    },
    explainer: {
      overview:
        'Managed Redis services keep hot data in RAM to take pressure off your primary database. Backends use Redis for cache-aside reads, token-bucket rate limiting, user sessions, BullMQ background queues, and cross-server WebSocket Pub/Sub.',
      bestFor: [
        'Caching frequent read queries in front of PostgreSQL or MySQL',
        'Sliding-window rate limiters, distributed locks, and session revocation',
        'BullMQ job queues and multi-replica WebSocket Pub/Sub fan-out',
      ],
      watchOut:
        'Treat Redis as a fast auxiliary store, not your only durable system of record for financial data. Always set TTLs and memory limits so caches never OOM-crash the node.',
    },
  },
  {
    id: 'edge-replicated-sqlite',
    category: 'databases',
    name: 'Edge & Replicated SQLite',
    examples: 'Turso (libSQL), Cloudflare D1',
    table: {
      popularity: {
        label: 'Growing',
        detail:
          'Adoption is climbing fast in Cloudflare Workers, edge-first apps, and indie SaaS projects. Enterprise teams still default to PostgreSQL for richer tooling and compliance maturity.',
        tone: 'moderate',
      },
      maintainability: {
        label: 'High',
        detail:
          'Standard SQLite SQL, Drizzle or Prisma support, and local `.db` files make development and testing fast. SQLite lacks advanced PostgreSQL features such as Row-Level Security, complex array types, and rich procedural extensions.',
        tone: 'strong',
      },
      coldStart: {
        label: 'Ultra Fast',
        detail:
          'HTTP-based queries and embedded local replicas avoid TCP handshake overhead and wake in 0 to 50 ms, pairing cleanly with Cloudflare Workers and AWS Lambda.',
        tone: 'strong',
      },
      performance: {
        label: 'High (Read)',
        detail:
          'Reads served from a nearby edge replica complete in single-digit milliseconds. Writes serialize through a single primary writer per database, which handles most apps well unless one database faces heavy concurrent write contention.',
        tone: 'moderate',
      },
      overhead: {
        label: 'Very Low',
        detail:
          'There are no instance tiers to right-size or PgBouncer layers to manage. Teams mainly plan for read-your-own-writes consistency across replicas and strict indexing.',
        tone: 'strong',
      },
      cost: {
        label: 'Very Low',
        detail:
          'Pricing is among the lowest in managed databases, often $0 to $29 per month for millions of reads and gigabytes of storage. Because providers meter rows read, an unindexed query scanning 100,000 rows per request can inflate usage fast.',
        tone: 'strong',
      },
    },
    explainer: {
      overview:
        'Edge SQLite services such as Turso (libSQL) and Cloudflare D1 wrap SQLite with managed HTTP access, backups, and global read replicas. They let edge workers query relational SQL without TCP connection poolers or heavy server sizing.',
      bestFor: [
        'Read-heavy global apps running on Cloudflare Workers or edge runtimes',
        'Database-per-tenant SaaS designs with thousands of isolated small databases',
        'Side projects and MVPs that want SQL with near-zero ops and cost',
      ],
      watchOut:
        'Index every `WHERE` and `ORDER BY` column carefully. Billing by rows read turns accidental full-table scans into both a latency bug and a billing surprise.',
    },
  },
  {
    id: 'search-olap-services',
    category: 'databases',
    name: 'Managed Search & OLAP Stores',
    examples: 'OpenSearch, Elasticsearch, ClickHouse Cloud',
    table: {
      popularity: {
        label: 'Specialized',
        detail:
          'Most mature SaaS, e-commerce, and observability platforms add one of these services once SQL `LIKE` queries or dashboard `GROUP BY` scans start slowing down primary writes.',
        tone: 'strong',
      },
      maintainability: {
        label: 'Medium',
        detail:
          'Because these engines are secondary projections, you must maintain a reliable sync path from PostgreSQL using a transactional outbox or Debezium CDC, plus handle schema or index rebuilds cleanly.',
        tone: 'caution',
      },
      coldStart: {
        label: 'None–Slow',
        detail:
          'Dedicated OpenSearch and Elasticsearch clusters run continuously with zero cold start. ClickHouse Cloud supports idle scaling where waking a suspended service takes roughly 1 to 5 seconds.',
        tone: 'moderate',
      },
      performance: {
        label: 'High (Read)',
        detail:
          'Inverted indexes answer fuzzy autocomplete in milliseconds, and columnar compression scans millions of analytics rows in sub-second time. Neither engine is designed for frequent single-row transactional updates or ACID joins.',
        tone: 'strong',
      },
      overhead: {
        label: 'High',
        detail:
          'Operational complexity is high. Teams manage sync lag, dead-letter retries, shard counts, index lifecycle policies, and zero-downtime reindexing aliases.',
        tone: 'caution',
      },
      cost: {
        label: 'Med–High',
        detail:
          'Search and OLAP clusters require substantial RAM and fast local SSDs, starting around $100 to $300 per month and climbing past $1,000 per month for high-retention logs or analytics.',
        tone: 'caution',
      },
    },
    explainer: {
      overview:
        'Specialized read stores solve workloads that crush transactional SQL databases. OpenSearch and Elasticsearch power typo-tolerant search and faceted filtering with inverted indexes, while ClickHouse Cloud aggregates billions of telemetry or billing events in milliseconds using columnar storage.',
      bestFor: [
        'E-commerce search bars with typos, synonyms, and multi-facet filters',
        'Customer-facing analytics dashboards over millions of events (ClickHouse)',
        'Centralized log and trace search isolated from transactional databases',
      ],
      watchOut:
        'Do not add OpenSearch or ClickHouse on day one. PostgreSQL full-text search (`tsvector`) and indexed summary tables handle early-stage products without a second data pipeline.',
    },
  },
];

export const ALL_STACK_ENTRIES: StackComparisonEntry[] = [
  ...BACKEND_LANGUAGES,
  ...DATABASE_SERVICES,
];
