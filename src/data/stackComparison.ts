import type { StackComparisonEntry } from '../types/course';

export const BACKEND_LANGUAGES: StackComparisonEntry[] = [
  {
    id: 'typescript-nodejs',
    category: 'languages',
    name: 'TypeScript (Node.js)',
    examples: 'Fastify, Express, NestJS, Hono',
    purpose: 'Full-stack web APIs, BFF layers, real-time I/O services, and serverless functions.',
    table: {
      popularity: {
        label: 'Very High',
        detail: 'Largest web hiring pool and npm ecosystem',
        tone: 'strong',
      },
      maintainability: {
        label: 'High',
        detail: 'Strong static types with strict TS and Zod',
        tone: 'strong',
      },
      coldStart: {
        label: 'Fast',
        detail: '100 to 350 ms on AWS Lambda; under 5 ms on V8 isolates',
        tone: 'strong',
      },
      performance: {
        label: 'Good (I/O)',
        detail: 'High I/O concurrency; single thread bottlenecks heavy CPU',
        tone: 'moderate',
      },
      overhead: {
        label: 'Low to Medium',
        detail: 'Shared frontend types; some bundler and ESM friction',
        tone: 'strong',
      },
      cost: {
        label: 'Low Early / Mid Scale',
        detail: 'Low hiring cost; moderate RAM per container at steady load',
        tone: 'strong',
      },
    },
    explainer: {
      overview:
        'TypeScript on Node.js lets product teams share types, validation schemas, and engineers between frontend and backend. Its non-blocking V8 event loop handles thousands of concurrent HTTP, database, and queue I/O calls cleanly.',
      popularity:
        'JavaScript and TypeScript form the largest web engineering market. Almost every SaaS vendor ships an official TypeScript SDK first, which cuts integration time.',
      maintainability:
        'Strict TypeScript paired with Zod catches broken DTOs and API contract mismatches at compile time. Unchecked npm dependency trees and frequent framework churn require clear repo conventions.',
      coldStart:
        'Small bundled handlers start in 100 to 350 ms on AWS Lambda and under 5 ms on Cloudflare Workers V8 isolates. Heavy ORMs or unbundled `node_modules` can push cold starts past 1 second.',
      performance:
        'Non-blocking I/O handles typical JSON CRUD and BFF traffic easily. Because JavaScript runs on one main thread per process, CPU-heavy work such as PDF generation, image resizing, or large JSON parsing blocks other requests unless moved to workers.',
      overhead:
        'Initial setup is fast, and teams avoid maintaining two separate languages. Expect mild tooling overhead around ESM versus CommonJS modules, TypeScript compilation, and esbuild bundling for serverless.',
      cost:
        'Fast delivery keeps early engineering costs low. At steady high traffic, Node.js uses more RAM per instance than Go or Rust, so compute bills are moderate unless CPU bottlenecks force extra replicas.',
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
    purpose: 'AI and ML inference, LLM pipelines, data processing, and rapid web backends.',
    table: {
      popularity: {
        label: 'Very High',
        detail: 'Standard in AI, ML, and data engineering',
        tone: 'strong',
      },
      maintainability: {
        label: 'Medium to High',
        detail: 'Readable syntax; needs type hints and Pydantic at scale',
        tone: 'moderate',
      },
      coldStart: {
        label: 'Fast to Slow',
        detail: '150 to 400 ms bare; 1 to 5+ s with ML packages',
        tone: 'moderate',
      },
      performance: {
        label: 'Moderate',
        detail: 'Good async I/O; slow interpreter and GIL for raw CPU',
        tone: 'caution',
      },
      overhead: {
        label: 'Low to Medium',
        detail: 'Batteries-included frameworks; native wheel packaging quirks',
        tone: 'moderate',
      },
      cost: {
        label: 'Low Early / Higher Scale',
        detail: 'Fast prototyping; more compute nodes or GPUs at high QPS',
        tone: 'moderate',
      },
    },
    explainer: {
      overview:
        'Python is the default language for machine learning, LLM orchestration, OCR, and scientific data pipelines. With Django or FastAPI, teams also ship conventional web APIs and internal tools with minimal boilerplate.',
      popularity:
        'Python ranks near the top of developer surveys and dominates AI and data tooling. Hiring generalist backend and ML engineers is straightforward.',
      maintainability:
        'Clean indentation and explicit frameworks like Django keep small and mid-sized apps easy to follow. Large multi-team codebases require strict type hints, mypy or pyright checks, and Pydantic models to prevent runtime type bugs.',
      coldStart:
        'Minimal Python handlers cold-start in 150 to 400 ms on AWS Lambda. Importing large native libraries such as NumPy, Pandas, or PyTorch pushes cold starts to 2 to 5+ seconds and often requires container images or always-on workers.',
      performance:
        'Async ASGI servers such as FastAPI handle network I/O well. Pure Python CPU loops run much slower than compiled languages, and the Global Interpreter Lock limits multi-core CPU parallelism inside a single process unless code delegates to C or Rust extensions or separate worker processes.',
      overhead:
        'Django includes an ORM, admin UI, auth, and migrations out of the box. Packaging native C extensions, virtual environments, and async versus sync driver mismatches add moderate ops work, though modern tools like uv simplify dependency management.',
      cost:
        'High developer productivity reduces early payroll cost. At high steady request rates, lower requests per CPU core mean running more containers than Go or Java, and ML workloads add significant GPU spend.',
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
    purpose: 'High-throughput microservices, API gateways, proxies, and concurrent network workers.',
    table: {
      popularity: {
        label: 'High',
        detail: 'Standard for cloud-native infra and backend teams',
        tone: 'strong',
      },
      maintainability: {
        label: 'Very High',
        detail: 'Small language spec, strict formatting, explicit errors',
        tone: 'strong',
      },
      coldStart: {
        label: 'Very Fast',
        detail: '20 to 100 ms; small static native binary',
        tone: 'strong',
      },
      performance: {
        label: 'Very High',
        detail: 'Compiled speed, low RAM, lightweight goroutines',
        tone: 'strong',
      },
      overhead: {
        label: 'Low',
        detail: 'Single binary deploy and built-in toolchain',
        tone: 'strong',
      },
      cost: {
        label: 'Very Low',
        detail: 'Small memory footprint reduces container and FaaS bills',
        tone: 'strong',
      },
    },
    explainer: {
      overview:
        'Go compiles into a single static binary with a fast runtime and lightweight concurrency through goroutines. Backend teams pick Go when they want compiled performance and tiny containers without the learning curve of Rust or the memory footprint of the JVM.',
      popularity:
        'Go powers Docker, Kubernetes, and Prometheus and has a mature hiring pool for backend and platform engineering roles. Its web library ecosystem is smaller than npm or Maven, but its standard library covers HTTP, JSON, crypto, and testing directly.',
      maintainability:
        'Go enforces one formatting style with `gofmt`, keeps language features intentionally small, and makes error paths explicit. New engineers can read unfamiliar Go services within days.',
      coldStart:
        'Go binaries start in 20 to 100 ms with no VM warmup or dependency directory to scan. That speed fits both AWS Lambda and rapid Kubernetes autoscaling.',
      performance:
        'Go delivers strong CPU throughput and handles tens of thousands of concurrent network connections using small goroutine stacks. Its low-pause garbage collector keeps p99 latency predictable for almost all web services.',
      overhead:
        'The toolchain bundles formatting, testing, profiling, and cross-compilation. Container images can be under 25 MB, which speeds up CI/CD and deploys. Writing explicit `if err != nil` checks and hand-wired SQL queries adds modest code verbosity compared to batteries-included frameworks.',
      cost:
        'A Go service often runs in 30 to 100 MB of RAM where a JVM or Node.js service needs 256 MB to 1 GB. That efficiency lowers cloud compute and serverless GB-second bills at scale.',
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
    purpose: 'Enterprise backends, financial ledgers, high-throughput Kafka processors, and large multi-team platforms.',
    table: {
      popularity: {
        label: 'Very High',
        detail: 'Deepest enterprise ecosystem and global hiring pool',
        tone: 'strong',
      },
      maintainability: {
        label: 'High',
        detail: 'Strong static types, mature IDEs, strict conventions',
        tone: 'strong',
      },
      coldStart: {
        label: 'Slow (JVM)',
        detail: '1 to 5+ s standard; 50 to 250 ms with SnapStart or Native',
        tone: 'caution',
      },
      performance: {
        label: 'Very High',
        detail: 'Top steady-state JIT throughput and Java 21 virtual threads',
        tone: 'strong',
      },
      overhead: {
        label: 'Medium to High',
        detail: 'Maven or Gradle builds, Spring config, JVM memory tuning',
        tone: 'caution',
      },
      cost: {
        label: 'Mid to High Idle',
        detail: '512 MB to 2+ GB baseline RAM; efficient at steady volume',
        tone: 'moderate',
      },
    },
    explainer: {
      overview:
        'Java and the JVM run a large share of global banking, e-commerce, and enterprise backends. Years of JVM engineering give Java mature observability, strong static typing, and rock-solid drivers for PostgreSQL, Kafka, and distributed tracing.',
      popularity:
        'Java has one of the largest professional backend talent pools worldwide. Enterprise integrations, compliance libraries, and managed cloud support are battle-tested.',
      maintainability:
        'Strong static typing, backwards compatibility across JVM versions, and mature IDE refactoring keep million-line codebases healthy over a decade. Heavy Spring annotations and abstraction layers can make simple changes feel verbose.',
      coldStart:
        'Traditional JVM startup loads classes and warms up the JIT compiler, taking 1 to 5+ seconds. AWS Lambda SnapStart, CRaC checkpoints, or GraalVM Native Image cut startup to 50 to 250 ms at the cost of extra build complexity.',
      performance:
        'Once warm, the JIT compiler optimizes hot loops close to native speed. Modern Java 21+ virtual threads let straightforward blocking code scale to high concurrency without reactive callback complexity.',
      overhead:
        'Gradle or Maven builds, Spring Boot configuration, and JVM heap and garbage-collection tuning require more platform knowledge than Go or Node.js. Container images are also larger.',
      cost:
        'Each JVM process reserves a larger baseline heap, often 512 MB to 2 GB. That baseline makes dozens of tiny idle microservices expensive, though steady high-throughput services achieve strong cost per request.',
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
    purpose: 'Enterprise SaaS APIs, financial services, high-throughput web backends, and cross-platform Linux services.',
    table: {
      popularity: {
        label: 'High',
        detail: 'Strong enterprise adoption and Azure ecosystem',
        tone: 'strong',
      },
      maintainability: {
        label: 'Very High',
        detail: 'Unified standard library, strong types, top IDE tooling',
        tone: 'strong',
      },
      coldStart: {
        label: 'Moderate / Fast AOT',
        detail: '300 ms to 1.5 s JIT; 30 to 120 ms with Native AOT',
        tone: 'moderate',
      },
      performance: {
        label: 'Very High',
        detail: 'Top-tier ASP.NET Core throughput and low-allocation async',
        tone: 'strong',
      },
      overhead: {
        label: 'Low to Medium',
        detail: 'Cohesive SDK with built-in DI, logging, and EF Core',
        tone: 'strong',
      },
      cost: {
        label: 'Moderate',
        detail: 'Runs on Linux containers; no Windows license needed',
        tone: 'strong',
      },
    },
    explainer: {
      overview:
        'Modern .NET is open source, cross-platform on Linux, and ships a cohesive web stack in ASP.NET Core. Teams get strong static typing, high throughput, and built-in dependency injection, configuration, and observability without assembling 15 third-party packages.',
      popularity:
        'C# has a deep hiring pool across enterprise SaaS, gaming backends, and finance. It is less common in early-stage consumer startups than TypeScript or Python, so local hiring markets vary.',
      maintainability:
        'C# pairs modern language ergonomics such as records, pattern matching, and nullable reference types with a Microsoft-maintained standard library. Low framework fragmentation reduces upgrade churn.',
      coldStart:
        'Standard JIT .NET apps cold-start in 300 ms to 1.5 s, faster than heavy Spring Boot apps but slower than Go. .NET Native AOT compiles ahead of time and drops cold starts to 30 to 120 ms, with some reflection limits.',
      performance:
        'ASP.NET Core ranks near the top of web framework benchmarks. Its Kestrel HTTP server, `async`/`await` runtime, and `Span<T>` memory APIs deliver high RPS with low GC pressure.',
      overhead:
        'Project scaffolding, dependency injection, OpenTelemetry hooks, and EF Core migrations follow one official pattern. Teams spend less time debating libraries and run standard Linux Docker containers in production.',
      cost:
        'Baseline RAM sits between Go and Java, typically 128 to 512 MB per service. Running .NET on Linux containers eliminates legacy Windows Server licensing costs.',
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
    purpose: 'Low-latency hot paths, proxies, real-time engines, media or crypto workers, and edge compute.',
    table: {
      popularity: {
        label: 'Moderate (Growing)',
        detail: 'High developer satisfaction; smaller backend hiring pool',
        tone: 'moderate',
      },
      maintainability: {
        label: 'High (Once Built)',
        detail: 'Compiler prevents data races and null bugs; steep ramp',
        tone: 'moderate',
      },
      coldStart: {
        label: 'Ultra Fast',
        detail: '10 to 50 ms; tiny binary and zero garbage collector',
        tone: 'strong',
      },
      performance: {
        label: 'Maximum',
        detail: 'Native C-class CPU speed and flat p99 without GC pauses',
        tone: 'strong',
      },
      overhead: {
        label: 'High',
        detail: 'Borrow checker learning curve and slower CI compile times',
        tone: 'caution',
      },
      cost: {
        label: 'Lowest Compute / High Eng',
        detail: 'Minimal cloud bills; expensive dev time for simple CRUD',
        tone: 'moderate',
      },
    },
    explainer: {
      overview:
        'Rust compiles directly to machine code with compile-time memory safety and no garbage collector. Teams choose Rust when predictable sub-millisecond p99 latency, raw CPU speed, or extreme compute efficiency matters more than rapid CRUD iteration.',
      popularity:
        'Rust adoption is growing steadily in infrastructure, proxies, databases, and edge runtimes. The hiring pool for production web engineers is still smaller than TypeScript, Python, Java, or Go.',
      maintainability:
        'The ownership model and strict type system eliminate null dereferences, use-after-free bugs, and data races before deployment. However, onboarding engineers unfamiliar with lifetimes and async traits takes months rather than weeks.',
      coldStart:
        'Rust binaries start in 10 to 50 ms on AWS Lambda and compile cleanly to WebAssembly for edge workers. Minimal memory setup makes it the fastest cold-start option for serverless.',
      performance:
        'Rust delivers maximum CPU efficiency, tiny memory footprints of 10 to 40 MB, and zero garbage-collection pauses. It excels at video or image pipelines, parsers, proxies, and real-time matching engines.',
      overhead:
        'Strict compiler checks, lifetime annotations, and long release compile times slow down CI pipelines and early product iteration. Teams often avoid Rust for rapidly changing business CRUD endpoints.',
      cost:
        'Rust cuts AWS compute and memory bills drastically at massive scale. For typical early-stage apps under 500 QPS, extra engineering hours usually cost far more than the cloud servers saved.',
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
    purpose: 'Content-heavy web apps, e-commerce backends, and rapid batteries-included SaaS monoliths.',
    table: {
      popularity: {
        label: 'High',
        detail: 'Huge web install base and mature Laravel ecosystem',
        tone: 'strong',
      },
      maintainability: {
        label: 'Medium to High',
        detail: 'Modern typed PHP 8 + Laravel conventions stay tidy',
        tone: 'moderate',
      },
      coldStart: {
        label: 'Fast',
        detail: '50 to 200 ms per request model; Octane keeps workers warm',
        tone: 'strong',
      },
      performance: {
        label: 'Good (Web CRUD)',
        detail: 'Fast PHP 8 JIT + OPcache; weaker for long-lived streams',
        tone: 'moderate',
      },
      overhead: {
        label: 'Very Low',
        detail: 'Laravel bundles ORM, queues, auth, mail, and scheduler',
        tone: 'strong',
      },
      cost: {
        label: 'Low',
        detail: 'Cheap hosting and very fast solo or small-team delivery',
        tone: 'strong',
      },
    },
    explainer: {
      overview:
        'Modern PHP 8 with Laravel is built for shipping full-featured web products quickly. Laravel bundles routing, Eloquent ORM, background queues, authentication, scheduled jobs, and migrations into one opinionated framework.',
      popularity:
        'PHP still powers a huge portion of production websites and e-commerce stores. Laravel has an active ecosystem and many experienced full-stack engineers, though fewer distributed-systems teams pick it for microservices.',
      maintainability:
        'PHP 8 adds strict scalar types, enums, and static analysis through PHPStan. Laravel conventions make projects consistent across teams, while legacy untyped PHP codebases can be painful to modernize.',
      coldStart:
        'Traditional PHP-FPM boots cleanly per request with OPcache in milliseconds, and serverless adapters such as Bref run fast on AWS Lambda. Laravel Octane keeps the app resident in memory for lower per-request overhead.',
      performance:
        'PHP 8 handles standard database-backed SaaS and e-commerce traffic well. Its shared-nothing request lifecycle is less suited for high-concurrency WebSockets, gRPC streams, or CPU-heavy workers compared to Go or Rust.',
      overhead:
        'Config overhead is among the lowest in backend engineering. Laravel includes official first-party solutions for queues, websockets, billing, and local environments, removing integration glue.',
      cost:
        'Small teams ship features fast on inexpensive Linux VMs or managed PaaS hosts. Scaling to very high concurrency may require Octane, Redis caching, or extracting specialized workers.',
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
    purpose: 'Default ACID system of record for SaaS, billing, joins, and multi-tenant data.',
    table: {
      popularity: {
        label: 'Very High',
        detail: 'Industry default for most production backends',
        tone: 'strong',
      },
      maintainability: {
        label: 'Very High',
        detail: 'Strict schemas, foreign keys, SQL portability, migrations',
        tone: 'strong',
      },
      coldStart: {
        label: 'None',
        detail: 'Always-on instances; Multi-AZ failover takes 30 to 60 s',
        tone: 'strong',
      },
      performance: {
        label: 'High',
        detail: 'Predictable indexed OLTP; scales via vertical + read replicas',
        tone: 'strong',
      },
      overhead: {
        label: 'Low to Medium',
        detail: 'Managed backups/patching; tune indexes, poolers, migrations',
        tone: 'moderate',
      },
      cost: {
        label: 'Predictable Fixed',
        detail: '$15 to $50/mo dev; $150 to $1,000+/mo Multi-AZ prod',
        tone: 'moderate',
      },
    },
    explainer: {
      overview:
        'Managed PostgreSQL and MySQL services such as Amazon RDS and Google Cloud SQL are the safest starting point for most backends. They provide ACID transactions, flexible SQL queries, JSONB columns, and PostgreSQL RLS for multi-tenant isolation.',
      popularity:
        'PostgreSQL is the most widely adopted primary database for new backend systems. Almost every ORM, BI tool, migration runner, and engineer supports it directly.',
      maintainability:
        'Enforced schemas, unique constraints, and foreign keys stop bad data at the storage layer. Zero-downtime Expand-and-Contract migrations keep rolling deploys safe as teams grow.',
      coldStart:
        'Provisioned instances stay warm 24/7 with zero cold-start latency. During a primary zone outage, Multi-AZ failover promotes a standby replica in about 30 to 60 seconds.',
      performance:
        'A well-indexed primary handles thousands of queries per second with single-digit millisecond latency. Teams scale in stages: fix indexes, add Redis caching, add read replicas, partition large tables, and shard only at extreme scale.',
      overhead:
        'Cloud providers automate OS patches, automated backups, and point-in-time recovery. Engineers still size instances, monitor storage IOPS, and add PgBouncer or RDS Proxy before connecting bursty serverless functions.',
      cost:
        'Billing is predictable because you pay for provisioned vCPU, RAM, and SSD storage. Small dev instances cost $15 to $50 per month, while Multi-AZ production primaries with replicas range from $150 to $1,000+ per month.',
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
    purpose: 'Relational SQL with autoscaling compute, database branching, and serverless-friendly pooling.',
    table: {
      popularity: {
        label: 'High (Fast Growth)',
        detail: 'Popular with startups, Next.js, and serverless apps',
        tone: 'strong',
      },
      maintainability: {
        label: 'Very High',
        detail: 'Standard PostgreSQL plus instant preview branches per PR',
        tone: 'strong',
      },
      coldStart: {
        label: 'Fast to Moderate',
        detail: '300 ms to 2 s waking from scale-to-zero; 0 ms if warm',
        tone: 'moderate',
      },
      performance: {
        label: 'High (Warm)',
        detail: 'Full PostgreSQL engine; brief latency blip on wake or scale',
        tone: 'strong',
      },
      overhead: {
        label: 'Very Low',
        detail: 'Built-in pooling, autoscaling, zero manual capacity sizing',
        tone: 'strong',
      },
      cost: {
        label: 'Low Idle / Variable',
        detail: '$0 to $25/mo bursty; can exceed RDS under 24/7 heavy CPU',
        tone: 'moderate',
      },
    },
    explainer: {
      overview:
        'Serverless PostgreSQL separates storage from compute so database capacity scales up during traffic spikes and pauses or shrinks when idle. Platforms such as Neon and Supabase also include built-in connection pooling and HTTP drivers.',
      popularity:
        'Adoption has grown rapidly among TypeScript, Vercel, and AWS serverless teams that want standard PostgreSQL without managing instances or PgBouncer clusters.',
      maintainability:
        'You keep full PostgreSQL compatibility, standard SQL migrations, and extensions. Copy-on-write database branching lets CI test migrations against an isolated production-shaped clone per pull request.',
      coldStart:
        'When scale-to-zero suspends an idle database, the first query takes roughly 300 ms to 2 seconds to wake compute. Production tiers avoid this by setting a minimum warm compute floor.',
      performance:
        'Warm query performance matches standard PostgreSQL for indexed workloads. Sudden bursts can see brief tail-latency bumps while compute units scale up and buffer caches warm.',
      overhead:
        'Operational overhead is very low. Built-in poolers, automatic storage growth, and managed TLS remove common RDS setup steps, though query indexing and migration discipline still apply.',
      cost:
        'Side projects, staging branches, and spiky apps often cost $0 to $25 per month. Under sustained 24/7 high CPU load, per-ACU or compute-hour pricing can cost more than reserved RDS instances.',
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
    purpose: 'High-concurrency serverless workloads, sessions, idempotency locks, and key lookups over HTTPS.',
    table: {
      popularity: {
        label: 'High',
        detail: 'Default NoSQL pairing for AWS Lambda at scale',
        tone: 'strong',
      },
      maintainability: {
        label: 'Medium',
        detail: 'Rigid access-pattern modeling makes ad-hoc queries hard',
        tone: 'caution',
      },
      coldStart: {
        label: 'None',
        detail: '0 ms; stateless HTTPS API with no connection pool warmup',
        tone: 'strong',
      },
      performance: {
        label: 'Very High',
        detail: 'Consistent single-digit ms reads and writes at huge scale',
        tone: 'strong',
      },
      overhead: {
        label: 'Low Ops / High Design',
        detail: 'Zero server ops; upfront partition key and GSI design',
        tone: 'moderate',
      },
      cost: {
        label: 'Near Zero Idle / Spiky Risk',
        detail: '$0 to $10/mo idle; heavy writes or table scans get pricey',
        tone: 'moderate',
      },
    },
    explainer: {
      overview:
        'Amazon DynamoDB is a fully managed key-value and document store accessed over stateless HTTPS calls. It eliminates TCP connection limits and delivers predictable single-digit millisecond latency from 10 to 10 million requests per second.',
      popularity:
        'DynamoDB is widely used in AWS-native microservices and serverless platforms, especially for high-scale lookup tables, shopping carts, and event-driven streams.',
      maintainability:
        'Because DynamoDB has no arbitrary SQL JOINs, teams design partition keys, sort keys, and Global Secondary Indexes around known queries up front. Changing product requirements later often requires backfilling new indexes or migrating data.',
      coldStart:
        'There is zero database cold start because DynamoDB is multi-tenant managed infrastructure accessed over HTTPS. Serverless functions connect instantly without pooling proxies.',
      performance:
        'Primary-key reads and writes stay in single-digit milliseconds regardless of table size. DynamoDB Streams also emit row mutations directly into AWS Lambda for event-driven fan-out.',
      overhead:
        'Infrastructure maintenance is near zero with no servers, storage resizing, or patching. The engineering cost shifts to data modeling, single-table conventions, and avoiding hot partition keys.',
      cost:
        'On-Demand pricing drops to near $0 when traffic is idle. High sustained write volume, large item sizes, multiple GSIs, or accidental full-table `Scan` operations can drive bills far above PostgreSQL unless switched to Provisioned capacity.',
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
    purpose: 'Nested JSON documents, flexible catalogs, CMS data, and real-time client sync.',
    table: {
      popularity: {
        label: 'Very High',
        detail: 'Ubiquitous in JS/TS startups and Firebase mobile apps',
        tone: 'strong',
      },
      maintainability: {
        label: 'Medium',
        detail: 'Fast early changes; schema drift without app validation',
        tone: 'moderate',
      },
      coldStart: {
        label: 'None to Fast',
        detail: '0 ms dedicated and Firestore; 100 to 500 ms serverless tier',
        tone: 'strong',
      },
      performance: {
        label: 'High (Document)',
        detail: 'Fast single-doc reads; weak cross-collection joins',
        tone: 'strong',
      },
      overhead: {
        label: 'Low',
        detail: 'Managed replicas, backups, and Firestore client SDKs',
        tone: 'strong',
      },
      cost: {
        label: 'Low Start / Read-Trap Risk',
        detail: '$0 to $25/mo early; high Firestore reads or Atlas RAM grow fast',
        tone: 'moderate',
      },
    },
    explainer: {
      overview:
        'Document databases store nested JSON-like records in collections rather than flat relational tables. MongoDB Atlas fits flexible product catalogs and CMS trees, while Cloud Firestore adds real-time mobile and web subscriptions with declarative Security Rules.',
      popularity:
        'MongoDB and Firebase Firestore have huge communities, strong TypeScript and mobile SDKs, and abundant tutorials for rapid app development.',
      maintainability:
        'Flexible schemas let small teams ship new fields without SQL migrations. Over time, missing database-level validation causes inconsistent historical documents unless enforced with Zod or JSON Schema validators.',
      coldStart:
        'Dedicated MongoDB Atlas clusters and Cloud Firestore have no cold-start delay. Serverless or free paused tiers can pause after inactivity and add a brief wake delay.',
      performance:
        'Fetching an entire nested document by ID or indexed field is fast and avoids multi-table joins. Performance degrades when apps model heavily relational data and rely on expensive `$lookup` joins or fan-out updates across many documents.',
      overhead:
        'Both Atlas and Firestore manage clustering, replication, and backups automatically. Firestore also reduces backend boilerplate for mobile apps, though complex Security Rules and composite indexes need careful auditing.',
      cost:
        'Generous free tiers make early MVPs nearly free. Cloud Firestore charges per document read, write, and delete, so broad real-time listeners or unpaginated lists can spike bills quickly. Dedicated Atlas clusters scale in cost with RAM and storage tiers ($60 to $1,000+ per month).',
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
    purpose: 'Sub-millisecond cache-aside, rate limiting, sessions, WebSocket Pub/Sub, and job queues.',
    table: {
      popularity: {
        label: 'Very High',
        detail: 'Companion layer in most scaled production stacks',
        tone: 'strong',
      },
      maintainability: {
        label: 'High (Narrow Scope)',
        detail: 'Simple primitives; cache invalidation bugs need discipline',
        tone: 'strong',
      },
      coldStart: {
        label: 'None',
        detail: '0 ms in RAM; Upstash HTTP adds tiny TLS hop without warmup',
        tone: 'strong',
      },
      performance: {
        label: 'Ultra High',
        detail: 'Under 1 to 2 ms latency and 100k+ ops/sec in RAM',
        tone: 'strong',
      },
      overhead: {
        label: 'Low to Medium',
        detail: 'Managed failover; configure TTLs, eviction, stampede guards',
        tone: 'moderate',
      },
      cost: {
        label: 'RAM-Driven',
        detail: '$0 to $30/mo serverless; $15 to $200+/mo dedicated RAM',
        tone: 'moderate',
      },
    },
    explainer: {
      overview:
        'Managed Redis services keep hot data in RAM to take pressure off your primary database. Backends use Redis for cache-aside reads, token-bucket rate limiting, user sessions, BullMQ background queues, and cross-server WebSocket Pub/Sub.',
      popularity:
        'Redis is the default in-memory companion store across Node.js, Python, Go, Java, and .NET backends. Managed services such as ElastiCache, Redis Cloud, and Upstash remove cluster operations.',
      maintainability:
        'Data structures like strings, hashes, sorted sets, and streams are simple to reason about. Maintainability risks come from ad-hoc key naming and stale cache invalidation bugs.',
      coldStart:
        'Dedicated clusters stay resident in RAM with zero cold start. Upstash Redis exposes a stateless REST API so serverless and edge functions avoid TCP connection churn.',
      performance:
        'In-memory execution delivers sub-millisecond to 2 ms latency and handles hundreds of thousands of atomic increments or reads per second on a single node.',
      overhead:
        'Managed providers handle replication and patching. Engineers still need explicit TTLs, an eviction policy such as `allkeys-lru`, TTL jitter to stop cache stampedes, and fallback behavior if Redis is briefly unavailable.',
      cost:
        'RAM is far more expensive per gigabyte than SSD storage. Serverless per-command Redis starts at $0 to $30 per month for light traffic, while dedicated HA clusters run $50 to $300+ per month as dataset size grows.',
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
    purpose: 'Ultra-low-latency global reads, per-tenant micro-databases, and lightweight serverless apps.',
    table: {
      popularity: {
        label: 'Growing',
        detail: 'Popular in edge and indie SaaS; smaller enterprise share',
        tone: 'moderate',
      },
      maintainability: {
        label: 'High',
        detail: 'Familiar SQLite SQL and local file testing; fewer extensions',
        tone: 'strong',
      },
      coldStart: {
        label: 'Ultra Fast',
        detail: '0 to 50 ms over HTTP or local embedded replicas',
        tone: 'strong',
      },
      performance: {
        label: 'High (Reads)',
        detail: 'Single-digit ms edge reads; single-writer write ceiling',
        tone: 'moderate',
      },
      overhead: {
        label: 'Very Low',
        detail: 'No connection poolers; simple schema setup and local dev',
        tone: 'strong',
      },
      cost: {
        label: 'Very Low',
        detail: '$0 to $29/mo covers millions of rows; watch full-table scans',
        tone: 'strong',
      },
    },
    explainer: {
      overview:
        'Edge SQLite services such as Turso (libSQL) and Cloudflare D1 wrap SQLite with managed HTTP access, backups, and global read replicas. They let edge workers query relational SQL without TCP connection poolers or heavy server sizing.',
      popularity:
        'Adoption is climbing fast in Cloudflare Workers, edge-first apps, and indie SaaS projects. Enterprise teams still default to PostgreSQL for richer tooling and compliance maturity.',
      maintainability:
        'Standard SQLite SQL, Drizzle or Prisma support, and local `.db` files make development and testing fast. SQLite lacks advanced PostgreSQL features such as Row-Level Security, complex array types, and rich procedural extensions.',
      coldStart:
        'HTTP-based queries and embedded local replicas avoid TCP handshake overhead and wake in 0 to 50 ms, pairing cleanly with Cloudflare Workers and AWS Lambda.',
      performance:
        'Reads served from a nearby edge replica complete in single-digit milliseconds. Writes serialize through a single primary writer per database, which handles most apps well unless one database faces heavy concurrent write contention.',
      overhead:
        'There are no instance tiers to right-size or PgBouncer layers to manage. Teams mainly plan for read-your-own-writes consistency across replicas and strict indexing.',
      cost:
        'Pricing is among the lowest in managed databases, often $0 to $29 per month for millions of reads and gigabytes of storage. Because providers meter rows read, an unindexed query scanning 100,000 rows per request can inflate usage fast.',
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
    purpose: 'Secondary read stores for fuzzy full-text search, faceted filters, log search, and billion-row analytics.',
    table: {
      popularity: {
        label: 'High (Specialized)',
        detail: 'Standard companion once search or analytics outgrow SQL',
        tone: 'strong',
      },
      maintainability: {
        label: 'Medium',
        detail: 'Requires async sync pipeline and index mapping care',
        tone: 'caution',
      },
      coldStart: {
        label: 'None to Slow',
        detail: '0 ms always-on; 1 to 5 s when ClickHouse wakes from idle',
        tone: 'moderate',
      },
      performance: {
        label: 'Very High (Reads)',
        detail: 'Fast fuzzy search and columnar aggregations; poor OLTP updates',
        tone: 'strong',
      },
      overhead: {
        label: 'High',
        detail: 'CDC or outbox sync, shard sizing, reindexing, cluster tuning',
        tone: 'caution',
      },
      cost: {
        label: 'Moderate to High',
        detail: '$100 to $1,000+/mo for dedicated RAM and SSD nodes',
        tone: 'caution',
      },
    },
    explainer: {
      overview:
        'Specialized read stores solve workloads that crush transactional SQL databases. OpenSearch and Elasticsearch power typo-tolerant search and faceted filtering with inverted indexes, while ClickHouse Cloud aggregates billions of telemetry or billing events in milliseconds using columnar storage.',
      popularity:
        'Most mature SaaS, e-commerce, and observability platforms add one of these services once SQL `LIKE` queries or dashboard `GROUP BY` scans start slowing down primary writes.',
      maintainability:
        'Because these engines are secondary projections, you must maintain a reliable sync path from PostgreSQL using a transactional outbox or Debezium CDC, plus handle schema or index rebuilds cleanly.',
      coldStart:
        'Dedicated OpenSearch and Elasticsearch clusters run continuously with zero cold start. ClickHouse Cloud supports idle scaling where waking a suspended service takes roughly 1 to 5 seconds.',
      performance:
        'Inverted indexes answer fuzzy autocomplete in milliseconds, and columnar compression scans millions of analytics rows in sub-second time. Neither engine is designed for frequent single-row transactional updates or ACID joins.',
      overhead:
        'Operational complexity is high. Teams manage sync lag, dead-letter retries, shard counts, index lifecycle policies, and zero-downtime reindexing aliases.',
      cost:
        'Search and OLAP clusters require substantial RAM and fast local SSDs, starting around $100 to $300 per month and climbing past $1,000 per month for high-retention logs or analytics.',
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
