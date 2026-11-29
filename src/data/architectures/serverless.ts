import type { ArchitectureModule } from '../../types/course';

export const serverlessModule: ArchitectureModule = {
  id: 'serverless',
  order: 3,
  name: 'Serverless',
  shortName: 'Serverless',
  tagline: 'Pay-per-execution functions that scale from zero to thousands of concurrent runs during traffic spikes.',
  accentColor: 'amber',
  beginnerSummary:
    'In a Serverless architecture, you write small stateless functions on platforms such as AWS Lambda, Cloudflare Workers, or Vercel Functions. HTTP requests, file uploads, queues, or schedules trigger each run. The cloud provider manages the servers, adds capacity during traffic spikes, and charges $0 when no requests arrive.',
  whenToUse: [
    'Use Serverless for unpredictable or spiky workloads that sit idle overnight and jump 50x during sales.',
    'Use it for background processing pipelines: image resizing, PDF generation, webhook handlers, and scheduled cron jobs.',
    'Small teams choose Serverless when they want minimal server maintenance and pay-per-use billing.',
    'It fits rapid prototypes and lightweight APIs that connect managed services such as S3, Auth, Stripe, and a database.',
  ],
  whenToAvoid: [
    'Avoid Serverless for steady, high-volume 24/7 compute workloads because always-on containers cost less.',
    'Avoid it for long-running jobs that exceed function time limits, such as 2-hour video renders or persistent WebSocket game servers.',
    'Avoid it for low-latency financial trading APIs that cannot tolerate cold starts.',
  ],
  scenario: {
    company: 'SnapResize',
    domain: 'On-Demand Image & Document Processing Pipeline',
    teamSize: '2 indie engineers',
    trafficProfile: 'Near-zero traffic at 3 AM and 10,000-upload bursts during e-commerce sales',
    story:
      'SnapResize generates product thumbnails and PDF invoice watermarks for online stores. Running 20 large servers 24/7 for 15-minute flash sales wastes most of their budget. A single small server crashes when upload bursts arrive.',
    whyThisArchitecture:
      'SnapResize triggers stateless serverless functions from S3 file uploads and queue messages. The platform starts hundreds of parallel workers within seconds during sales and charges almost nothing during quiet hours. The engineers do not patch operating systems or manage load balancers.',
  },
  diagram: {
    normalSummary:
      'The Upload Intake function returns a signed upload URL right away. When a file lands in object storage, the platform triggers parallel Resize functions that scale up and down with demand.',
    failureTitle: 'What happens during a 50x upload spike?',
    failureSummary:
      'Stateless functions start in parallel during a spike. If each function opens a direct TCP connection to a SQL database, the database runs out of connections unless you add a connection pooler or a capped queue.',
    nodes: [
      {
        id: 'client',
        label: 'Storefront App',
        sublabel: 'Spiky Uploads',
        kind: 'client',
        x: 75,
        y: 170,
        beginnerSummary: 'The app requests a signed upload URL and uploads files directly to cloud storage.',
        failureNote: 'Upload requests stay fast because image resizing runs outside the HTTP request.',
      },
      {
        id: 'gateway',
        label: 'API Gateway',
        sublabel: 'HTTP Trigger',
        kind: 'gateway',
        x: 240,
        y: 95,
        beginnerSummary: 'API Gateway routes incoming HTTP requests to small serverless intake functions.',
        failureNote: 'API Gateway absorbs burst traffic and invokes intake functions in parallel.',
      },
      {
        id: 'intake',
        label: 'Intake Fn',
        sublabel: 'Thin and Fast',
        kind: 'function',
        x: 430,
        y: 95,
        beginnerSummary: 'The function checks auth, creates a job record, and returns a signed upload URL in about 40ms.',
        failureNote: 'The platform scales this function to over 100 instances. Cold starts may add about 150ms on new instances.',
      },
      {
        id: 'queue',
        label: 'Storage / Queue',
        sublabel: 'Event Trigger',
        kind: 'queue',
        x: 240,
        y: 250,
        beginnerSummary: 'When a file lands in S3 or a message arrives in SQS, the queue triggers worker functions with automatic retries.',
        failureNote: 'The queue buffers 10,000 image jobs and enforces concurrency limits so the database stays online.',
      },
      {
        id: 'worker',
        label: 'Resize Fn (xN)',
        sublabel: 'Auto-Scaled Workers',
        kind: 'function',
        x: 450,
        y: 250,
        beginnerSummary: 'Workers generate thumbnails and watermarks in parallel. You pay only for the milliseconds each run uses.',
        failureNote: 'Without concurrency caps and DB pooling, 500 parallel functions exhaust database connections.',
      },
      {
        id: 'db',
        label: 'Pooled DB / Store',
        sublabel: 'Metadata and Assets',
        kind: 'database',
        x: 685,
        y: 170,
        beginnerSummary: 'The database stores job status through a connection proxy or HTTP API.',
        failureNote: 'The database stays healthy when functions reuse clients and connect through a pooler. Direct connections crash it under load.',
      },
    ],
    edges: [
      { from: 'client', to: 'gateway', label: 'POST /upload' },
      { from: 'gateway', to: 'intake', label: 'Invoke' },
      { from: 'client', to: 'queue', label: 'Direct Upload', async: true },
      { from: 'queue', to: 'worker', label: 'Trigger (capped)', async: true, buffersInFailureMode: true },
      { from: 'intake', to: 'db', label: 'Save Job' },
      { from: 'worker', to: 'db', label: 'Update Status', failsInFailureMode: true },
    ],
  },
  deepDiveConcepts: [
    {
      id: 'sl-denial-of-wallet',
      badge: 'Security and Cost',
      title: 'Preventing Denial-of-Wallet attacks',
      summary:
        'Traditional servers crash when bots or buggy client loops flood them. Serverless functions scale up to handle the flood and generate a large bill at the end of the month.',
      bulletPoints: [
        'Add API Gateway rate limits and WAF rules in front of every public endpoint.',
        'Set account concurrency limits, per-function caps, and cloud budget alarms so a bug cannot trigger 10,000 runaway runs overnight.',
      ],
      keyTakeaway:
        'Auto-scaling without rate limits and concurrency caps creates unbounded cloud bills.',
    },
    {
      id: 'sl-durable-workflows',
      badge: 'Long-Running Jobs',
      title: 'Durable workflows beyond the 15-minute limit',
      summary:
        'Single serverless functions enforce execution time limits, typically 10 seconds to 15 minutes. Multi-step flows such as waiting 24 hours, sending a reminder email, and charging a card should never sleep inside a function.',
      bulletPoints: [
        'Use a workflow orchestrator such as AWS Step Functions, Inngest, Temporal, or Cloudflare Workflows to pause between steps at $0 compute cost.',
        'Workflow orchestrators provide automatic retries, state persistence, and step-by-step execution traces.',
      ],
      keyTakeaway:
        'Never pay a serverless function to call `sleep()` or wait on another slow function. Orchestrate multi-step flows with queues or durable workflows.',
    },
    {
      id: 'sl-cold-starts',
      badge: 'Performance Tuning',
      title: 'Practical causes and fixes for cold starts',
      summary:
        'A cold start happens when the cloud provider downloads your code bundle, starts the runtime, and executes top-level initialization before your handler runs.',
      bulletPoints: [
        'Large deployment bundles from monolithic SDKs, heavy ORM schema loading at startup, and unnecessary VPC network attachments cause most cold starts.',
        'Tree-shake each bundle with esbuild, import modular SDK v3 clients, raise memory slightly to get faster CPU on AWS Lambda, or run lightweight auth and routing on Edge runtimes.',
      ],
      keyTakeaway:
        'Shrinking a bundle from 25MB to 500KB often cuts cold starts from 1.8 seconds to about 150ms at no extra cost.',
      howToImplement: [
        {
          id: 'sl-cold-start-checklist',
          label: 'Cold start reduction checklist',
          summary:
            'Cut most cold-start latency by shrinking bundles first, removing unneeded VPC attachments, and reserving Provisioned Concurrency only for latency-critical routes.',
          steps: [
            'Bundle each function separately with `esbuild` using `--bundle --minify --tree-shaking=true` and import modular clients such as `@aws-sdk/client-s3` instead of full SDKs.',
            'Keep functions that do not query a private RDS database outside a VPC, or connect through an HTTP serverless DB proxy to avoid VPC ENI setup.',
            'Enable Provisioned Concurrency on the 1 to 2 hot endpoints that require sub-100ms responses, such as checkout or check-in. This keeps warm instances ready for a fixed fee.',
          ],
        },
      ],
    },
    {
      id: 'sl-hexagonal-adapter',
      badge: 'Portability and Testing',
      title: 'Avoiding vendor lock-in with thin adapter handlers',
      summary:
        'Writing business rules directly inside `APIGatewayProxyEvent` or `SQSEvent` handlers makes unit testing difficult and ties your logic to one cloud provider.',
      bulletPoints: [
        'Place core TypeScript business logic in plain, cloud-agnostic functions such as `processInvoice(input, deps)`.',
        'Keep the AWS Lambda or Cloudflare Workers handler as a 15-line adapter that parses the cloud event, calls your plain function, and formats the HTTP or queue response.',
      ],
      keyTakeaway:
        'Thin cloud adapters let you run fast local unit tests with Vitest. They also let you move business logic to containers or another cloud in hours instead of months.',
    },
    {
      id: 'sl-local-dev-reality',
      badge: 'Developer Workflow',
      title: 'Local development and testing in Serverless',
      summary:
        'Many teams spend days trying to emulate AWS IAM, SQS, EventBridge, and API Gateway locally, then hit behavior differences after they deploy.',
      bulletPoints: [
        'Test 90% of your code locally with Vitest unit tests against plain TypeScript domain functions behind thin cloud adapters.',
        'Deploy lightweight ephemeral dev environments such as `sst dev` or per-branch preview stacks to test real cloud triggers, IAM policies, and queues instead of fragile local emulators.',
      ],
      keyTakeaway:
        'Run unit tests on domain logic locally in milliseconds, and test cloud wiring in a cheap ephemeral dev stage in the real cloud.',
    },
    {
      id: 'sl-edge-vs-regional',
      badge: 'Global Latency Trap',
      title: 'Edge compute versus regional Serverless and the distant DB trap',
      summary:
        'Running code on globally distributed Edge nodes such as Cloudflare Workers or Vercel Edge can reduce user latency. However, latency gets worse if that Edge function runs 4 sequential queries against a single Postgres database across an ocean.',
      bulletPoints: [
        'Edge runtimes work well for JWT auth checks, geo-redirects, A/B routing, rate limiting, CDN-cached GET responses, and reads from geo-replicated KV stores or read replicas.',
        'Regional functions work better for multi-query relational writes. Deploying your AWS Lambda function in the same region as your primary database avoids repeated 120ms cross-ocean round-trips.',
      ],
      keyTakeaway:
        'Place compute close to your data as well as your users. Edge functions that query a distant single-region DB are often slower than regional functions.',
    },
    {
      id: 'sl-async-realtime',
      badge: 'Client Updates',
      title: 'Delivering async results and real-time connections',
      summary:
        'Thin intake functions return `202 Accepted` and exit in milliseconds. You need a separate mechanism to notify the browser when background work finishes.',
      bulletPoints: [
        'For simple jobs such as PDF exports or thumbnails, poll `GET /jobs/:id` every 2 seconds or push updates over Server-Sent Events (SSE) without stateful servers.',
        'Standard stateless FaaS functions cannot hold open two-way WebSockets for 30 minutes. For chat or collaborative docs, use managed WebSocket gateways such as API Gateway WebSockets, Cloudflare Durable Objects, Ably, or Pusher, or run container services.',
      ],
      keyTakeaway:
        'Pair `202 Accepted` functions with job-status polling, webhooks, or a managed real-time gateway instead of holding stateful sockets inside FaaS.',
    },
  ],
  codeComparisons: [
    {
      id: 'sl-db-pool',
      title: 'Connection exhaustion versus reusing clients outside the handler',
      subtitle: 'Serverless containers stay warm across runs, so initialize database clients once at module scope.',
      context:
        'SnapResize runs the `recordAssetStatus` function whenever a thumbnail finishes processing. During a flash sale, 300 runs execute at once.',
      problemTitle: 'Opening a new DB connection on every invocation',
      problemFile: 'functions/recordAssetStatus.ts',
      problemCode: `import { Client } from 'pg';

export async function handler(event: { assetId: string; url: string }) {
  // Created fresh on EVERY single request!
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();

  await db.query(
    'UPDATE assets SET thumb_url = $1, status = $2 WHERE id = $3',
    [event.url, 'ready', event.assetId]
  );

  // If the query throws above, this connection leaks forever!
  await db.end();
  return { ok: true };
}`,
      refactoredTitle: 'Module-scope pooled client reused across warm runs',
      refactoredFile: 'functions/recordAssetStatus.ts',
      refactoredCode: `import { Pool } from 'pg';

// Created ONCE per container lifecycle & reused across warm invocations
const pool = new Pool({
  connectionString: process.env.POOLED_DATABASE_URL, // e.g. PgBouncer / RDS Proxy
  max: 2, // Keep per-function connections tiny!
  idleTimeoutMillis: 10_000,
});

export async function handler(event: { assetId: string; url: string }) {
  await pool.query(
    'UPDATE assets SET thumb_url = $1, status = $2 WHERE id = $3',
    [event.url, 'ready', event.assetId]
  );

  return { ok: true };
}`,
      annotations: [
        {
          id: 'sl-1-reconnect',
          label: '1. Slow handshake on every run',
          problemLines: [4, 6],
          refactoredLines: [3, 8],
          severity: 'high',
          problemExplanation:
            'Opening a new TCP and TLS database handshake inside `handler()` adds 50 to 200ms to every invocation. During traffic spikes, it also hits PostgreSQL `max_connections` limits.',
          refactoredExplanation:
            'Initializing a small `Pool` with `max: 2` outside the handler lets warm AWS Lambda containers reuse connections. Pointing the pool at a connection pooler protects your DB during 300x bursts.',
        },
        {
          id: 'sl-1-leak',
          label: '2. Leaked connections on error',
          problemLines: [13, 14],
          refactoredLines: [10, 16],
          severity: 'medium',
          problemExplanation:
            'If `db.query()` throws an error, `db.end()` never executes. Open sockets leak until the database refuses new connections.',
          refactoredExplanation:
            'Calling `pool.query()` returns connections to the pool even when a query throws. Error paths do not leak open sockets.',
        },
      ],
    },
    {
      id: 'sl-fat-sync',
      title: 'Fat synchronous function versus thin intake and async queue',
      subtitle: 'Do not block HTTP callers while a serverless function processes large media files.',
      context:
        'A SnapResize merchant uploads a 15MB high-resolution catalog photo and expects 4 resized thumbnails and a watermarked PDF.',
      problemTitle: 'Running slow CPU work synchronously inside an HTTP endpoint',
      problemFile: 'functions/uploadAndProcess.ts',
      problemCode: `export async function handler(req: { fileBuffer: Buffer; assetId: string }) {
  await saveOriginalToStorage(req.assetId, req.fileBuffer);

  // Heavy CPU work inside the HTTP request!
  const sizes = [200, 600, 1200, 2000];
  for (const width of sizes) {
    const resized = await resizeImageCpuHeavy(req.fileBuffer, width);
    await saveThumbToStorage(req.assetId, width, resized);
  }
  await generateWatermarkedPdf(req.assetId);

  // API Gateway times out at 29s — user gets a 504 error!
  return { statusCode: 200, body: JSON.stringify({ status: 'done' }) };
}`,
      refactoredTitle: 'Fast 202 Accepted intake with a background worker queue',
      refactoredFile: 'functions/intakeUpload.ts',
      refactoredCode: `import { jobQueue } from '../shared/queue';

export async function handler(req: { fileKey: string; assetId: string }) {
  // 1. Validate & enqueue lightweight job metadata (< 50ms)
  await jobQueue.send({
    type: 'PROCESS_ASSET_VARIANTS',
    assetId: req.assetId,
    fileKey: req.fileKey,
    sizes: [200, 600, 1200, 2000],
  });

  // 2. Reply immediately — worker functions process & retry in background
  return {
    statusCode: 202,
    body: JSON.stringify({ assetId: req.assetId, status: 'processing' }),
  };
}`,
      annotations: [
        {
          id: 'sl-2-timeout',
          label: '1. HTTP timeout and double-billing risk',
          problemLines: [4, 12],
          refactoredLines: [4, 10],
          severity: 'high',
          problemExplanation:
            'Running 4 image resizes and PDF generation inline risks hitting the 29-second API Gateway timeout. If step 4 fails, steps 1 to 3 are wasted and the user must re-upload the 15MB file.',
          refactoredExplanation:
            'The HTTP function validates input and enqueues a small JSON job. Background worker functions run the heavy processing with automatic retries and a Dead Letter Queue.',
        },
        {
          id: 'sl-2-status',
          label: '2. Clear async contract with 202 Accepted',
          problemLines: [13, 13],
          refactoredLines: [12, 16],
          severity: 'medium',
          problemExplanation:
            'Returning `200 OK` only after all processing finishes forces the browser to wait and causes mobile clients to drop the connection.',
          refactoredExplanation:
            'Returning `202 Accepted` with `{ status: "processing" }` frees the client right away so the UI can show job progress.',
        },
      ],
      howToImplement: [
        {
          id: 'sl-presigned-upload',
          label: 'Presigned S3 or R2 direct upload flow',
          summary:
            'Avoid the 6MB to 10MB API Gateway payload limit by issuing a short-lived signed upload URL. The browser then uploads directly to object storage.',
          steps: [
            'The intake function verifies user auth, validates that `contentType` is `image/jpeg` or `image/png` and `sizeBytes <= 15MB`, and signs a 5-minute `PUT` URL bound to that `ContentType` and `ContentLength`.',
            'The browser uploads the file directly to S3 or R2 using that URL. Your AWS Lambda function never buffers the 15MB file in memory.',
            'S3 or R2 emits an object-created event into a queue. Write processed outputs to a separate prefix such as `processed/` so you do not trigger infinite loops.',
          ],
          code: {
            filename: 'functions/createUploadUrl.ts',
            snippet: `import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const s3 = new S3Client({}); // initialized outside handler!
export async function createUploadUrl(key: string, contentType: string, maxBytes: number) {
  const cmd = new PutObjectCommand({
    Bucket: process.env.UPLOADS_BUCKET,
    Key: \`uploads/\${key}\`, // outputs go to processed/ — never uploads/!
    ContentType: contentType,
    ContentLength: maxBytes,
  });
  return getSignedUrl(s3, cmd, { expiresIn: 300 }); // valid 5 minutes
}`,
          },
        },
      ],
    },
    {
      id: 'sl-fn-chaining',
      title: 'Synchronous function chaining versus queue or workflow handoff',
      subtitle: 'Calling Function B synchronously from Function A makes you pay twice for waiting time.',
      context:
        'When a SnapResize user buys extra image credits, the checkout function saves the order, generates a PDF invoice, and emails a receipt.',
      problemTitle: 'Function A invoking Functions B and C synchronously',
      problemFile: 'functions/checkoutHandler.ts',
      problemCode: `import { invokeLambda } from './cloudSdk';

export async function checkoutHandler(order: { id: string; total: number }) {
  await saveOrder(order);

  // Function A sits IDLE waiting & paying while Function B & C execute!
  await invokeLambda('generate-invoice-fn', { orderId: order.id });
  await invokeLambda('send-receipt-email-fn', { orderId: order.id });

  // Double-billed compute + combined timeout risk!
  return { statusCode: 200, body: JSON.stringify({ orderId: order.id }) };
}`,
      refactoredTitle: 'Atomic outbox handoff so checkout exits fast',
      refactoredFile: 'functions/checkoutHandler.ts',
      refactoredCode: `import { db } from '../shared/db';

export async function checkoutHandler(order: { id: string; total: number }) {
  // Atomic write: save order + outbox event in 1 DB transaction (no dual-write loss!)
  await db.transaction(async (tx) => {
    await tx.saveOrder(order);
    await tx.insertOutbox('order.confirmed', {
      orderId: order.id,
      total: order.total,
    });
  });

  // Zero idle wait time; relay/workflow triggers invoice & email functions reliably
  return { statusCode: 202, body: JSON.stringify({ orderId: order.id, status: 'confirmed' }) };
}`,
      annotations: [
        {
          id: 'sl-3-double-bill',
          label: '1. Double-billing and dual-write safety',
          problemLines: [6, 8],
          refactoredLines: [4, 11],
          severity: 'high',
          problemExplanation:
            'Serverless platforms bill by execution duration in `GB-seconds`. While `checkoutHandler` awaits `generate-invoice-fn` and `send-receipt-email-fn`, you pay for both functions at the same time. If email fails, checkout also fails.',
          refactoredExplanation:
            'Saving the order and an `order.confirmed` outbox row in one database transaction takes about 15ms and lets `checkoutHandler` exit right away. It also avoids the dual-write bug where a crash between saving and publishing loses the event.',
        },
        {
          id: 'sl-3-decoupled',
          label: '2. Removing coupled timeouts',
          problemLines: [10, 11],
          refactoredLines: [13, 14],
          severity: 'medium',
          problemExplanation:
            'Chaining synchronous functions adds their cold starts and timeouts together, which makes HTTP requests fragile.',
          refactoredExplanation:
            'Checkout stays fast even when the PDF generator slows down. A relay or durable workflow such as AWS Step Functions or Inngest runs downstream steps with automatic retries.',
        },
      ],
    },
  ],
  bestPractices: [
    {
      title: 'Keep functions small, stateless, and single-purpose',
      detail:
        'Smaller bundles reduce cold starts, narrow security permissions to least privilege, and simplify testing.',
    },
    {
      title: 'Initialize SDK and DB clients outside the handler',
      detail:
        'Cloud providers keep warm containers alive between runs. Reusing module-scope clients cuts repeat handshake latency.',
    },
    {
      title: 'Enforce rate limits, concurrency caps, and spend alerts',
      detail:
        'Protect public endpoints from Denial-of-Wallet attacks with API Gateway throttling, max concurrency ceilings, and automated billing alarms.',
    },
    {
      title: 'Use queues or durable workflows instead of sync function chaining',
      detail:
        'Never leave one serverless function waiting on another. Connect multi-step jobs through SQS, EventBridge, AWS Step Functions, or Inngest.',
    },
    {
      title: 'Assign per-function least-privilege IAM roles',
      detail:
        'Grant each function only the bucket prefix or table actions it requires. Do not share one broad admin role across functions.',
    },
    {
      title: 'Use presigned URLs for large file uploads and downloads',
      detail:
        'Have a small intake function issue a short-lived S3 or R2 presigned URL. The browser uploads 50MB files directly to storage and avoids API Gateway payload limits.',
    },
    {
      title: 'Co-locate compute with your primary database',
      detail:
        'Use Edge runtimes for auth, routing, and cached reads. Deploy DB-heavy functions in the same cloud region as your primary database to avoid cross-ocean query waterfalls.',
    },
  ],
  pitfalls: [
    {
      title: 'Denial-of-Wallet attacks and infinite trigger loops',
      symptom: 'An unthrottled endpoint hit by bots, or an S3 upload function that writes back to its own input prefix, triggers millions of runs and a large cloud bill.',
      fix: 'Enable API Gateway rate limiting, set account concurrency caps and billing alerts, and write S3 outputs from `uploads/` into a separate `processed/` prefix or bucket.',
    },
    {
      title: 'Edge compute paired with a centralized database',
      symptom: 'Deploying a DB-heavy API globally to the Edge pushes request latency above 800ms because 5 SQL queries travel across regions to `us-east-1`.',
      fix: 'Run DB-bound handlers in the same region as the database, or use read replicas and cached KV at the edge.',
    },
    {
      title: 'Synchronous Lambda-calling-Lambda chains',
      symptom: 'Latency rises and compute charges double because Function A waits while Function B runs.',
      fix: 'Hand off work asynchronously through SQS, EventBridge, or a durable workflow engine.',
    },
    {
      title: 'Bloated deployment bundles',
      symptom: 'Cold starts exceed 2 seconds because small functions bundle full monolithic SDKs, heavy ORMs, or unused locales.',
      fix: 'Bundle and tree-shake each function with esbuild, import modular SDK sub-packages, and remove unused dependencies.',
    },
    {
      title: 'Ignoring platform quotas and payload caps',
      symptom: 'Uploads fail with `413` or `504` errors when users send payloads over 6MB, hit the 29-second API Gateway timeout, or exhaust account concurrency.',
      fix: 'Upload large binaries directly to object storage through presigned URLs, move slow work onto queues, and reserve concurrency for critical endpoints.',
    },
    {
      title: 'Storing state in memory or local `/tmp`',
      symptom: 'In-memory rate limiters or cached files disappear unpredictably because requests land on different containers.',
      fix: 'Store shared state in managed external services such as Redis, DynamoDB, Postgres, or S3.',
    },
  ],
  miniChecks: [
    {
      id: 'sl-check-1',
      prompt:
        'An accounting tool generates monthly PDF tax summaries on the 1st of each month. It sits idle for 29 days, then generates 40,000 PDFs in 2 hours.',
      isGoodFit: true,
      explanation:
        'This is a strong fit for Serverless. You pay near $0 for 29 days each month, then scale out to generate 40,000 PDFs in parallel.',
    },
    {
      id: 'sl-check-2',
      prompt:
        'A real-time multiplayer action game requires persistent WebSocket connections running a 60Hz physics loop for 20-minute matches.',
      isGoodFit: false,
      betterAlternative: 'microservices',
      explanation:
        'This is a poor fit for Serverless. Short-lived stateless functions cannot hold stateful 60Hz game loops. Dedicated stateful game servers or container services fit better.',
    },
  ],
  practiceProjects: [
    {
      id: 'proj-sl-thumbnail',
      architectureId: 'serverless',
      title: 'On-demand image thumbnail and watermark function',
      difficulty: 'starter',
      estimatedTime: '2 to 3 hours',
      summary:
        'Deploy one stateless TypeScript function that resizes uploaded images or adds a text watermark on demand without always-on servers.',
      suggestedStack: ['TypeScript', 'Vercel Functions, Cloudflare Workers, or AWS SAM', 'Sharp or Canvas', 'R2 or S3 object storage'],
      folderStructure: `snap-watermark/
├── api/
│   ├── health.ts        (fast sanity check)
│   └── watermark.ts     (stateless processing handler)
├── lib/
│   └── storageClient.ts (initialized outside handler!)
└── package.json`,
      milestones: [
        {
          id: 'sl-p1-m1',
          title: 'Create a stateless `watermark.ts` endpoint',
          detail: 'Accept an image URL or multipart upload, validate file type and size under 5MB, and return a resized image.',
        },
        {
          id: 'sl-p1-m2',
          title: 'Hoist reusable clients outside the handler',
          detail: 'Initialize your storage or HTTP client at module top level and log cold versus warm invocation timing.',
        },
        {
          id: 'sl-p1-m3',
          title: 'Add timeout and input guardrails',
          detail: 'Reject oversized images with `413 Payload Too Large` before allocating memory.',
        },
        {
          id: 'sl-p1-m4',
          title: 'Break it on purpose by sending a 10MB file and comparing cold versus warm logs',
          detail: 'Verify that oversized uploads fail fast with `413`. Let the function go idle, then compare cold-start and warm-start latency in structured logs.',
        },
      ],
      architectureRules: [
        'Do not assume local disk files survive between requests. Treat every invocation as a brand-new container.',
        'Measure and log execution duration in `ms` on every call so you see how serverless billing scales.',
      ],
    },
    {
      id: 'proj-sl-webhooks',
      architectureId: 'serverless',
      title: 'GitHub or Stripe webhook-to-Discord notifier',
      difficulty: 'stretch',
      estimatedTime: '1 weekend',
      summary:
        'Build a two-function pipeline. A fast intake function verifies webhook signatures and replies `202`, while a queued worker formats and posts Discord or Slack alerts.',
      suggestedStack: ['TypeScript', 'AWS SAM, Serverless Framework, or Upstash QStash', 'Zod', 'Discord or Slack Webhook'],
      folderStructure: `webhook-notifier/
├── src/
│   ├── functions/
│   │   ├── intakeWebhook.ts  (verify HMAC + enqueue)
│   │   └── deliverAlert.ts   (format + post + retry)
│   └── shared/
│       └── verifySignature.ts
└── template.yaml / vercel.json`,
      milestones: [
        {
          id: 'sl-p2-m1',
          title: 'Implement HMAC signature verification in intake',
          detail: 'Reject unsigned or tampered webhook requests with `401` in under 30ms.',
        },
        {
          id: 'sl-p2-m2',
          title: 'Push validated payloads to a queue and return `202`',
          detail: 'Do not wait for the Discord or Slack API inside the webhook receiver so Stripe and GitHub never mark your endpoint as failing.',
        },
        {
          id: 'sl-p2-m3',
          title: 'Build the async worker with retries and a DLQ',
          detail: 'Simulate a Discord 500 error and verify that the job retries automatically without losing the event.',
        },
        {
          id: 'sl-p2-m4',
          title: 'Break it on purpose by replaying a duplicate webhook and altering 1 byte',
          detail: 'Send the same signed webhook twice to confirm deduplication. Then alter 1 character in the JSON body to verify that intake rejects it with `401 Unauthorized`.',
        },
      ],
      architectureRules: [
        'Keep `intakeWebhook` under 100ms p95 with zero external third-party HTTP calls in the intake path.',
        'Check the event ID so duplicate webhook deliveries do not post the same Discord alert twice.',
      ],
      starterHints: [
        {
          id: 'sl-p2-hint-hmac',
          label: 'Raw-body HMAC verification',
          summary:
            'Compute the HMAC over the raw request string or buffer before calling `JSON.parse()`, and compare signatures with `crypto.timingSafeEqual`.',
          steps: [
            'Check the provider timestamp header first and reject requests older than 5 minutes.',
            'Compute `createHmac("sha256", secret).update(rawBody).digest()` and compare it using `timingSafeEqual`.',
            'Deduplicate by the provider delivery or event ID in Redis using `SETNX evt:<id> 1 EX 86400` or in SQLite.',
          ],
          code: {
            filename: 'src/shared/verifySignature.ts',
            snippet: `import { createHmac, timingSafeEqual } from 'node:crypto';

export function isValidHmac(rawBody: Buffer, headerSigHex: string, secret: string): boolean {
  const expected = createHmac('sha256', secret).update(rawBody).digest();
  const actual = Buffer.from(headerSigHex, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}`,
          },
        },
      ],
    },
  ],
  comparisonProfile: {
    idealTeamSize: '1 to 15 engineers, or any team for event glue',
    deploymentUnit: 'Individual stateless functions',
    scalingStyle: 'Automatic per-request scale to zero and burst',
    opsComplexity: 'Low',
    devVelocityEarly: 'High',
    faultIsolation: 'High',
    costAtIdle: 'Near Zero',
    dataConsistency: 'Per-Function / Mixed',
    typicalDatastore: 'Pooled or HTTP Postgres, DynamoDB, and S3 or R2 object storage',
    bestFor: 'Spiky traffic, scheduled jobs, webhooks, media processing, and near-zero idle cost',
  },
};
