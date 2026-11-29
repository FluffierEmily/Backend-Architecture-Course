import type { ArchitectureModule } from '../../types/course';

export const eventDrivenModule: ArchitectureModule = {
  id: 'event-driven',
  order: 4,
  name: 'Event-Driven Architecture (EDA)',
  shortName: 'Event-Driven',
  tagline: 'Producers publish immutable facts about what happened, and independent consumers react asynchronously.',
  accentColor: 'emerald',
  beginnerSummary:
    'In Event-Driven Architecture, services do not send direct commands to each other. Instead, a producer publishes an immutable fact such as `TripCompleted` to an event broker like Kafka, RabbitMQ, or EventBridge. Independent consumers subscribe to that topic and process each event at their own pace.',
  whenToUse: [
    'Use EDA when one business action triggers several independent downstream reactions such as receipts, notifications, analytics, and fraud checks.',
    'Use it for high-throughput real-time streams such as IoT telemetry, live delivery tracking, and financial activity feeds.',
    'Use it when the system must keep accepting writes while downstream consumers slow down or go offline.',
    'Use it to decouple multiple teams so new features can subscribe to existing events without changing the producer.',
  ],
  whenToAvoid: [
    'Avoid EDA for simple request-response CRUD apps where the user needs a synchronous answer from one database.',
    'Avoid it for workflows that require immediate strong consistency across steps.',
    'Avoid it on small teams that do not need fan-out or asynchronous buffering. Adding a broker adds operational and debugging overhead.',
  ],
  scenario: {
    company: 'SwiftRide',
    domain: 'Real-Time Ride-Hailing & Dispatch Platform',
    teamSize: '35 engineers across Trip, Payments, Safety, and Growth teams',
    trafficProfile: 'Thousands of ride status updates per second during rush hour and rainstorms',
    story:
      'Whenever a rider finishes a trip on SwiftRide, five systems must react: Payments charges the card, Receipts emails an invoice, Driver Earnings updates payout balances, Surge Analytics recalculates city demand, and Safety logs trip telemetry.',
    whyThisArchitecture:
      'Instead of calling 5 downstream endpoints synchronously, Trip Service publishes one `TripCompleted` event to the broker. Each consumer processes the event on its own schedule. If the Email service goes down for 20 minutes during rush hour, the broker buffers the events and riders still complete trips.',
  },
  diagram: {
    normalSummary:
      'Trip Service writes the completed trip and publishes a `TripCompleted` event to the Event Broker. Independent consumers receive the event and run in parallel without knowing about each other.',
    failureTitle: 'What happens when the Receipts and Email consumer goes down?',
    failureSummary:
      'Trip completion and Payments keep running normally. The Event Broker stores unprocessed `TripCompleted` events for the Receipts consumer until it recovers.',
    nodes: [
      {
        id: 'client',
        label: 'Driver App',
        sublabel: 'Tap "End Trip"',
        kind: 'client',
        x: 70,
        y: 170,
        beginnerSummary: 'The driver marks the trip complete and receives immediate confirmation.',
        failureNote: 'The app still receives `200 OK` and is unaffected by downstream email outages.',
      },
      {
        id: 'producer',
        label: 'Trip Service',
        sublabel: 'Event Producer',
        kind: 'service',
        x: 235,
        y: 170,
        beginnerSummary: 'Trip Service saves trip state and emits a `TripCompleted` event through an Outbox table.',
        failureNote: 'Trip Service keeps publishing events and does not depend on Receipts availability.',
      },
      {
        id: 'broker',
        label: 'Event Broker',
        sublabel: 'Kafka / RabbitMQ',
        kind: 'queue',
        x: 430,
        y: 170,
        beginnerSummary: 'The durable broker fans out every event to all subscribed consumer groups.',
        failureNote: 'The broker stores unread events on disk for the offline Receipts consumer so no events are lost.',
      },
      {
        id: 'payments',
        label: 'Payments',
        sublabel: 'Idempotent Consumer',
        kind: 'service',
        x: 665,
        y: 60,
        beginnerSummary: 'Payments charges the rider card once using `tripId` as an idempotency key.',
        failureNote: 'Payments stays healthy and processes charges without waiting for Receipts.',
      },
      {
        id: 'receipts',
        label: 'Receipts / Email',
        sublabel: 'Consumer Group B',
        kind: 'service',
        x: 665,
        y: 170,
        beginnerSummary: 'Receipts generates PDF invoices and emails riders asynchronously.',
        failureNote: 'Receipts is offline. Events wait in the broker and drain when Receipts restarts.',
      },
      {
        id: 'analytics',
        label: 'Live Analytics',
        sublabel: 'Consumer Group C',
        kind: 'service',
        x: 665,
        y: 280,
        beginnerSummary: 'Analytics updates surge-pricing heatmaps and driver demand dashboards in real time.',
        failureNote: 'Analytics stays healthy and keeps ingesting trip events.',
      },
    ],
    edges: [
      { from: 'client', to: 'producer', label: 'POST /complete' },
      { from: 'producer', to: 'broker', label: 'TripCompleted', async: true },
      { from: 'broker', to: 'payments', label: 'Sub A', async: true },
      { from: 'broker', to: 'receipts', label: 'Buffered', async: true, buffersInFailureMode: true },
      { from: 'broker', to: 'analytics', label: 'Sub C', async: true },
    ],
  },
  deepDiveConcepts: [
    {
      id: 'eda-queue-vs-log',
      badge: 'Broker Mental Model',
      title: 'Message queues versus pub/sub versus replayable event logs',
      summary:
        'SQS, RabbitMQ, and Kafka are not interchangeable. Each handles messages differently after a consumer reads them.',
      bulletPoints: [
        'A point-to-point queue such as SQS or BullMQ delivers each job to one worker and then deletes it. Use it for background tasks.',
        'A pub/sub topic such as SNS or RabbitMQ Fanout broadcasts each event to all subscribed queues and removes the event after delivery.',
        'An event log such as Kafka, Redpanda, or Kinesis stores events in an append-only log for days or months so new consumers can replay history from offset 0.',
      ],
      keyTakeaway:
        'Pick a queue for one-to-one background jobs, pub/sub for multi-consumer fan-out, and an event log such as Kafka when you need high-throughput streams or historical replay.',
    },
    {
      id: 'eda-delivery-semantics',
      badge: 'Delivery Guarantees',
      title: 'At-most-once versus at-least-once versus effectively once',
      summary:
        'Over an unreliable network, automatic exactly-once delivery does not exist. You pick a delivery guarantee and design your producers and consumers around it.',
      bulletPoints: [
        'At-most-once delivery sends a message and does not retry. It produces zero duplicates, but messages may be lost, which is acceptable only for non-critical metrics.',
        'At-least-once delivery is the default. The broker retries until acknowledged, so messages are not lost, but duplicates will occur.',
        'Effectively once processing combines a producer Transactional Outbox, an at-least-once broker, and an idempotent consumer.',
      ],
      keyTakeaway:
        'Design for at-least-once delivery everywhere. An outbox prevents lost events, and idempotency prevents duplicate side effects.',
    },
    {
      id: 'eda-fat-thin-claim-check',
      badge: 'Event Payload Design',
      title: 'Fat versus thin events and the Claim Check pattern',
      summary:
        'The amount of data you put in each event determines service coupling, privacy risk, and broker memory pressure.',
      bulletPoints: [
        'Thin notification events carry only an ID such as `{ tripId }`. They stay small and fresh, but 6 consumers querying the producer API at once can overload the producer.',
        'Fat events include the fields consumers need, such as `tripId`, `fareCents`, and `city`, so consumers work without calling back. Keep mutable secrets and sensitive PII out of long-lived logs.',
        'The Claim Check pattern keeps large binaries out of Kafka or RabbitMQ. Upload 15MB PDFs or images to S3 or R2 first, and include only the storage URI or key in the event.',
      ],
      keyTakeaway:
        'Include the compact business fields consumers need, keep PII out of immutable logs, and use the Claim Check pattern for large binaries.',
    },
    {
      id: 'eda-choreography-vs-orchestration',
      badge: 'Workflow Control',
      title: 'Choreography versus orchestration',
      summary:
        'Pure event choreography works well when 3 consumers react independently. Across an 8-step business flow, decentralized reactions become hard to trace and debug.',
      bulletPoints: [
        'Choreography fits independent side-effect fan-out, where `TripCompleted` triggers Receipts, Analytics, Loyalty, and Driver Earnings.',
        'Orchestration fits multi-step business workflows with branching, timeouts, and refunds, such as checkout sagas, where one coordinator tracks state.',
      ],
      keyTakeaway:
        'Use choreography for decoupled fan-out across domains. Switch to an orchestrator when you need one place to inspect where an order is stuck.',
    },
    {
      id: 'eda-schema-evolution',
      badge: 'Contract Governance',
      title: 'Event schema evolution and schema registries',
      summary:
        'In an event-driven system, one producer often feeds 6 independent consumers running different code versions. Renaming or removing an event field breaks downstream teams without warning.',
      bulletPoints: [
        'Make only backward-compatible, additive changes. Add new optional fields with safe defaults, and never rename, delete, or change the type of an existing field in place.',
        'Run a Schema Registry with JSON Schema, Avro, or Protobuf in CI to block breaking producer changes before deploy. Introduce a new event version such as `trip.completed.v2` only when semantics change.',
      ],
      keyTakeaway:
        'Events stay in queues and logs far longer than HTTP requests. Treat every published event schema as a long-term contract.',
    },
    {
      id: 'eda-outbox-skip-locked-cdc',
      badge: 'Reliable Publishing',
      title: 'Outbox relay concurrency with SKIP LOCKED versus Change Data Capture',
      summary:
        'Writing to an `outbox_events` table solves the dual-write bug. You still need a reliable way to publish those rows when multiple relay workers run at the same time.',
      bulletPoints: [
        'A polling relay using `FOR UPDATE SKIP LOCKED` is simple to operate. Multiple worker replicas claim disjoint batches of `PENDING` rows without contending for the same rows.',
        'Change Data Capture (CDC) with Debezium streams committed outbox inserts from the PostgreSQL write-ahead log (WAL) to Kafka with sub-second latency and zero polling load on the primary DB.',
      ],
      keyTakeaway:
        'Start with a `FOR UPDATE SKIP LOCKED` polling relay. Move to WAL-based CDC with Debezium when high throughput or low publish latency justifies extra infrastructure.',
    },
    {
      id: 'eda-vs-cqrs-event-sourcing',
      badge: 'Clearing Up Confusion',
      title: 'EDA versus CQRS versus Event Sourcing',
      summary:
        'Adopting Event-Driven Architecture does not require full Event Sourcing. EDA, CQRS, and Event Sourcing are three separate patterns with different complexity costs.',
      bulletPoints: [
        'In Event-Driven Architecture (EDA), services store normal mutable rows in Postgres and publish domain events so other services react asynchronously.',
        'CQRS separates write tables from query-optimized read projections, for example syncing events into an Elasticsearch search index.',
        'Event Sourcing replaces mutable database tables with an append-only event log as the sole source of truth. It fits financial ledgers and audit trails, but complicates schema migrations and GDPR deletions.',
      ],
      keyTakeaway:
        'Use EDA for service decoupling and CQRS for heavy read views. Treat full Event Sourcing as a specialized tool rather than a default.',
    },
  ],
  codeComparisons: [
    {
      id: 'eda-idempotency',
      title: 'Non-idempotent consumer versus idempotency key guard',
      subtitle: 'Brokers guarantee at-least-once delivery, so assume every event will arrive more than once.',
      context:
        'The SwiftRide Payments consumer receives `TripCompleted` events and charges the rider credit card. Network timeouts occasionally cause the broker to redeliver the same event.',
      problemTitle: 'Charging the card every time the event arrives',
      problemFile: 'payments-consumer/src/onTripCompleted.ts',
      problemCode: `import { stripe } from './stripe';
import { ledgerDb } from './db';

export async function onTripCompleted(event: {
  eventId: string;
  tripId: string;
  riderId: string;
  fareCents: number;
}) {
  // Danger: If the broker retries after a brief timeout,
  // the rider gets charged TWICE for the exact same ride!
  await stripe.charges.create({
    customer: event.riderId,
    amount: event.fareCents,
  });

  await ledgerDb.recordCharge(event.tripId, event.fareCents);
}`,
      refactoredTitle: 'Atomic event claim and downstream idempotency key',
      refactoredFile: 'payments-consumer/src/onTripCompleted.ts',
      refactoredCode: `import { stripe } from './stripe';
import { ledgerDb } from './db';

export async function onTripCompleted(event: {
  eventId: string;
  tripId: string;
  riderId: string;
  fareCents: number;
}) {
  // 1. Atomic claim (UNIQUE on event_id) prevents concurrent race conditions!
  const claimed = await ledgerDb.claimEventOnce(event.eventId);
  if (!claimed) {
    return { skipped: true, reason: 'duplicate_event' };
  }

  // 2. Pass an idempotency key to downstream payment APIs too
  await stripe.charges.create(
    { customer: event.riderId, amount: event.fareCents },
    { idempotencyKey: \`trip-charge-\${event.tripId}\` }
  );

  await ledgerDb.recordCharge(event.tripId, event.eventId, event.fareCents);
}`,
      annotations: [
        {
          id: 'eda-1-dup-charge',
          label: '1. Double-charge and check-then-act race',
          problemLines: [10, 15],
          refactoredLines: [10, 14],
          severity: 'high',
          problemExplanation:
            'If the consumer crashes right after `stripe.charges.create()`, or if two duplicate deliveries arrive at the same time, the rider gets charged twice for the same ride.',
          refactoredExplanation:
            'Atomically claiming `eventId` with `INSERT INTO processed_events (event_id) VALUES ($1) ON CONFLICT DO NOTHING` closes the check-then-act race window and turns duplicates into no-ops.',
        },
        {
          id: 'eda-1-stripe-key',
          label: '2. Downstream idempotency key',
          problemLines: [12, 15],
          refactoredLines: [16, 22],
          severity: 'medium',
          problemExplanation:
            'Even when your local DB is fast, a crash between Stripe and `ledgerDb` leaves no local record that Stripe already charged the card.',
          refactoredExplanation:
            'Passing `idempotencyKey: "trip-charge-<tripId>"` makes Stripe reject duplicate charge requests for the same trip across retries.',
        },
      ],
      howToImplement: [
        {
          id: 'eda-inbox-pattern',
          label: 'Atomic Inbox pattern for DB-only consumers',
          summary:
            'When a consumer updates your own database, such as decrementing inventory, run the `processed_events` insert and the domain `UPDATE` inside one SQL transaction.',
          steps: [
            'Create `processed_events (event_id TEXT PRIMARY KEY, processed_at TIMESTAMPTZ DEFAULT NOW())`.',
            'Inside one transaction, run `INSERT INTO processed_events (event_id) VALUES ($1) ON CONFLICT DO NOTHING RETURNING event_id`.',
            'If 0 rows return, commit and exit early. Otherwise, run your domain `UPDATE` in the same transaction so both writes commit or roll back together.',
          ],
          code: {
            filename: 'inventory-consumer/src/onOrderPlaced.ts',
            snippet: `await db.transaction(async (tx) => {
  const claimed = await tx.queryOne(
    \`INSERT INTO processed_events (event_id) VALUES ($1)
     ON CONFLICT (event_id) DO NOTHING RETURNING event_id\`,
    [event.eventId]
  );
  if (!claimed) return; // duplicate delivery — safe no-op!

  await tx.query('UPDATE inventory SET qty = qty - $1 WHERE sku = $2', [event.qty, event.sku]);
});`,
          },
        },
      ],
    },
    {
      id: 'eda-dual-write',
      title: 'The dual-write bug versus the Transactional Outbox pattern',
      subtitle: 'Writing to a database and publishing to a broker in two separate calls can lose events.',
      context:
        'When a driver taps End Trip, Trip Service must mark the trip `COMPLETED` in Postgres and emit `TripCompleted` to Kafka or RabbitMQ.',
      problemTitle: 'Updating the DB and publishing to the broker as two separate calls',
      problemFile: 'trip-service/src/completeTrip.ts',
      problemCode: `import { db } from './db';
import { broker } from './broker';

export async function completeTrip(tripId: string, fareCents: number) {
  // Step 1: Succeeds and commits to Postgres
  await db.query(
    'UPDATE trips SET status = $1, fare_cents = $2 WHERE id = $3',
    ['COMPLETED', fareCents, tripId]
  );

  // Step 2: What if the server crashes or broker blips right here?
  // Trip is marked COMPLETED, yet Payments NEVER gets notified!
  await broker.publish('trip.completed', { tripId, fareCents });
}`,
      refactoredTitle: 'Saving the trip and outbox event in one DB transaction',
      refactoredFile: 'trip-service/src/completeTrip.ts',
      refactoredCode: `import { db } from './db';

export async function completeTrip(tripId: string, fareCents: number) {
  // Both writes succeed or roll back TOGETHER atomically
  await db.transaction(async (tx) => {
    await tx.query(
      'UPDATE trips SET status = $1, fare_cents = $2 WHERE id = $3',
      ['COMPLETED', fareCents, tripId]
    );

    // A background relay worker reads pending outbox rows & publishes safely
    await tx.query(
      \`INSERT INTO outbox_events (event_type, payload, status)
       VALUES ($1, $2, 'PENDING')\`,
      ['trip.completed', JSON.stringify({ tripId, fareCents })]
    );
  });
}`,
      annotations: [
        {
          id: 'eda-2-split',
          label: '1. Unreliable dual write',
          problemLines: [5, 13],
          refactoredLines: [4, 10],
          severity: 'high',
          problemExplanation:
            'A database and a message broker do not share one transaction. If the process crashes between lines 9 and 13, Postgres marks the trip complete while the `trip.completed` event disappears and Payments never charges the rider.',
          refactoredExplanation:
            'Writing the trip update and the outbox row inside one SQL transaction guarantees that both commit or both roll back.',
        },
        {
          id: 'eda-2-outbox',
          label: '2. Guaranteed event delivery',
          problemLines: [11, 13],
          refactoredLines: [11, 16],
          severity: 'medium',
          problemExplanation:
            'If the broker is unreachable for a few seconds, the driver End Trip request fails even though the database is healthy.',
          refactoredExplanation:
            'An Outbox Relay worker polls `outbox_events` or streams WAL changes and publishes to the broker with retries until confirmed.',
        },
      ],
    },
    {
      id: 'eda-replay-disaster',
      title: 'Event replay side effects versus isolated backfill',
      subtitle: 'Replaying old events onto a shared live topic can email or charge thousands of users.',
      context:
        'SwiftRide launches a City Heatmap Analytics service and needs to populate it with the last 100,000 completed trips.',
      problemTitle: 'Re-publishing historical trips to the shared live topic',
      problemFile: 'scripts/backfillAnalytics.ts',
      problemCode: `// Replaying 100,000 old trips onto the LIVE shared topic to backfill Analytics!
export async function backfillAnalytics(oldTrips: Trip[]) {
  for (const trip of oldTrips) {
    // DANGER: Receipts & Push consumers ALSO subscribe to 'trip.completed'!
    await broker.publish('trip.completed', {
      tripId: trip.id,
      riderEmail: trip.riderEmail,
    });
  }
}`,
      refactoredTitle: 'Dedicated backfill channel or isolated Kafka consumer group',
      refactoredFile: 'scripts/backfillAnalytics.ts',
      refactoredCode: `// Option A (Kafka): Point ONLY the new Analytics consumer group to offset 0
// Option B (Dedicated backfill topic): Isolate replays from live side-effect consumers
export async function backfillAnalytics(oldTrips: Trip[]) {
  for (const trip of oldTrips) {
    // Publish to a dedicated backfill channel — never the live user-facing topic
    await broker.publish('analytics.trip.backfill', {
      tripId: trip.id,
      meta: { isReplay: true, targetConsumer: 'analytics' },
    });
  }
}`,
      annotations: [
        {
          id: 'eda-3-spam',
          label: '1. Unintended side effects on live consumers',
          problemLines: [4, 8],
          refactoredLines: [5, 9],
          severity: 'high',
          problemExplanation:
            'Every consumer subscribed to `trip.completed` receives all 100,000 replayed events. The Email and Push consumer then sends months-old receipts to riders.',
          refactoredExplanation:
            'Sending backfill events to a dedicated `analytics.trip.backfill` topic with `meta.isReplay: true` keeps Payments and Receipts from processing historical records.',
        },
        {
          id: 'eda-3-kafka-group',
          label: '2. Using event log consumer groups',
          problemLines: [1, 3],
          refactoredLines: [1, 2],
          severity: 'medium',
          problemExplanation:
            'Re-emitting old database rows onto a shared pub/sub topic mixes live traffic with historical bulk backfills.',
          refactoredExplanation:
            'With a replayable event log such as Kafka, a new consumer group reads from offset 0 on its own without re-publishing events to existing consumers.',
        },
      ],
    },
    {
      id: 'eda-outbox-relay-locking',
      title: 'Naive outbox poller versus SKIP LOCKED batch relay and versioned envelope',
      subtitle: 'Scaling an outbox relay without row locking causes duplicate publish storms and fragile payloads.',
      context:
        'SwiftRide runs 3 Outbox Relay worker containers for high availability. They poll `outbox_events` every 200ms to publish `trip.completed` to Kafka.',
      problemTitle: 'Uncoordinated pollers claiming identical rows and raw payloads',
      problemFile: 'trip-service/src/outboxRelay.ts',
      problemCode: `export async function pollAndPublishOutbox() {
  // Danger: Two relay replicas select the EXACT same pending rows!
  const rows = await db.query(
    \`SELECT id, event_type, payload FROM outbox_events
     WHERE status = 'PENDING' LIMIT 50\`
  );

  for (const row of rows) {
    // Unversioned raw payload breaks consumers when fields evolve
    await broker.publish(row.event_type, row.payload);
    await db.query(\`UPDATE outbox_events SET status = 'PUBLISHED' WHERE id = $1\`, [row.id]);
  }
}`,
      refactoredTitle: 'Short SKIP LOCKED claim and publishing outside the DB lock',
      refactoredFile: 'trip-service/src/outboxRelay.ts',
      refactoredCode: `export async function pollAndPublishOutbox() {
  // 1. Short DB tx claims disjoint rows with SKIP LOCKED (no network call inside tx!)
  const rows = await db.query(
    \`UPDATE outbox_events SET status = 'PROCESSING', locked_until = NOW() + INTERVAL '30s'
     WHERE id IN (
       SELECT id FROM outbox_events
       WHERE status = 'PENDING' OR (status = 'PROCESSING' AND locked_until < NOW())
       ORDER BY created_at ASC LIMIT 50 FOR UPDATE SKIP LOCKED
     ) RETURNING id, event_type, correlation_id, payload, attempts\`
  );

  // 2. Publish outside the DB lock with a versioned envelope & failure cap
  for (const row of rows) {
    try {
      await broker.publish(row.event_type, {
        eventId: row.id, schemaVersion: 2, correlationId: row.correlation_id, data: row.payload,
      });
      await db.query(\`UPDATE outbox_events SET status = 'PUBLISHED' WHERE id = $1\`, [row.id]);
    } catch {
      const nextStatus = row.attempts >= 4 ? 'FAILED' : 'PENDING';
      await db.query(\`UPDATE outbox_events SET status = $1, attempts = attempts + 1 WHERE id = $2\`, [nextStatus, row.id]);
    }
  }
}`,
      annotations: [
        {
          id: 'eda-4-skip-locked',
          label: '1. Duplicate contention and long DB locks',
          problemLines: [2, 6],
          refactoredLines: [2, 10],
          severity: 'high',
          problemExplanation:
            'A plain `SELECT ... WHERE status = PENDING` returns the same rows to all 3 relay replicas. Holding a SQL transaction open while making 50 network calls to Kafka also pins database connections.',
          refactoredExplanation:
            'One `UPDATE ... FOR UPDATE SKIP LOCKED RETURNING` query claims an exclusive batch with a 30-second lease so crashed relays recover. It releases the DB lock before any network I/O.',
        },
        {
          id: 'eda-4-envelope',
          label: '2. Versioned envelope and poison-row cap',
          problemLines: [8, 12],
          refactoredLines: [12, 23],
          severity: 'medium',
          problemExplanation:
            'Publishing raw unversioned payloads without `eventId`, `schemaVersion`, or `correlationId` breaks tracing and schema evolution. One unpublishable row also retries forever.',
          refactoredExplanation:
            'Publishing outside the lock with a versioned envelope and capping `attempts` to `FAILED` after 5 tries keeps relay workers moving without blocking other events.',
        },
      ],
      howToImplement: [
        {
          id: 'eda-outbox-schema-cleanup',
          label: 'Outbox table schema, index, and cleanup',
          summary:
            'Add a partial index on `PENDING` rows so polling stays fast, and run periodic cleanup so `PUBLISHED` rows do not bloat Postgres.',
          steps: [
            'Create `outbox_events` with `status`, `attempts`, `locked_until`, and `correlation_id` columns.',
            'Add a partial index `WHERE status IN (\'PENDING\', \'PROCESSING\')` so Postgres indexes only the active backlog.',
            'Run a daily cron job that deletes `PUBLISHED` rows older than 7 days, or partition the table by day to keep disk usage and vacuuming under control.',
          ],
          code: {
            filename: 'migrations/001_outbox_events.sql',
            snippet: `CREATE TABLE outbox_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  correlation_id TEXT NOT NULL,
  payload JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING',
  attempts INT NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_outbox_active ON outbox_events (created_at)
  WHERE status IN ('PENDING', 'PROCESSING');`,
          },
        },
      ],
    },
  ],
  bestPractices: [
    {
      title: 'Name events as past-tense facts instead of commands',
      detail:
        'Use facts such as `TripCompleted` or `OrderPlaced` rather than commands such as `ChargeRider` so producers stay decoupled from consumers.',
    },
    {
      title: 'Make every consumer idempotent',
      detail:
        'Include a unique `eventId` and `occurredAt` timestamp in every envelope, and record processed IDs so retries cause no duplicate side effects.',
    },
    {
      title: 'Isolate replays and backfills from side-effect consumers',
      detail:
        'Use dedicated consumer groups on event logs such as Kafka, or publish backfills to separate topics so history replays never trigger duplicate emails, SMS, or card charges.',
    },
    {
      title: 'Configure Dead Letter Queues (DLQs) and lag alerts',
      detail:
        'Move malformed poison-pill events to a DLQ after a fixed retry count, and fire consumer lag alerts before backlogs grow unnoticed.',
    },
    {
      title: 'Wrap events in a schema-validated envelope',
      detail:
        'Use one envelope with `eventId`, `eventType`, `schemaVersion`, `occurredAt`, `correlationId`, `source`, and `data`, validated with Zod, JSON Schema, or Avro.',
    },
    {
      title: 'Use the Claim Check pattern for large payloads',
      detail:
        'Store large files such as PDFs, images, or exports in S3 or R2 object storage and pass only the storage key inside the event.',
    },
    {
      title: 'Evolve event schemas with additive-only changes',
      detail:
        'Add new optional fields instead of renaming or dropping live fields, and enforce compatibility checks in CI with a Schema Registry.',
    },
  ],
  pitfalls: [
    {
      title: 'Event replay side-effect incidents',
      symptom: 'Replaying old events to rebuild an analytics table triggers the Email or Billing consumer for thousands of past customers.',
      fix: 'Use isolated consumer groups on durable logs such as Kafka, or publish backfills to a dedicated non-live topic.',
    },
    {
      title: 'Breaking event schema changes without versioning',
      symptom: 'A producer renames `fareCents` to `amountCents`. That change crashes 4 downstream consumers and floods the Dead Letter Queue.',
      fix: 'Keep schema updates additive-only by publishing both fields during migration, or create a new versioned topic such as `trip.completed.v2`.',
    },
    {
      title: 'Storing sensitive PII in immutable event logs',
      symptom: 'A customer invokes the GDPR right to be forgotten, but raw email addresses and home addresses remain in 90 days of immutable Kafka topics.',
      fix: 'Keep raw PII in an encrypted reference store and emit only `userId`, or encrypt per-user fields with erasable keys through crypto-shredding.',
      howToImplement: {
        id: 'eda-crypto-shredding',
        label: 'How crypto-shredding works',
        summary:
          'When an event must carry PII in an immutable log, encrypt PII fields with a per-user key stored in a mutable database table.',
        steps: [
          'Store a mutable `user_encryption_keys (user_id, dek_ciphertext)` table protected by your KMS.',
          'Before publishing an event, encrypt only PII fields such as `email` and `address` with that user DEK, and leave `userId`, `fareCents`, and `city` readable for analytics.',
          'When a user requests GDPR deletion, delete their row in `user_encryption_keys`. Historical Kafka events stay structurally valid while the PII becomes unreadable ciphertext.',
        ],
        watchOut:
          'The simplest default is to omit raw PII from events and emit only `userId`. Consumers that need contact details fetch them from an encrypted profile service with short-lived caching.',
      },
    },
    {
      title: 'Sending large blobs inside messages',
      symptom: 'Publishing 15MB PDFs or images into RabbitMQ or Kafka spikes broker memory, hits message size caps, and stalls other consumers.',
      fix: 'Apply the Claim Check pattern. Upload binaries to object storage and emit only the URI or storage key.',
    },
    {
      title: 'Unmonitored consumer lag and poison-pill stalls',
      symptom: 'One malformed message retries forever and blocks its partition while consumer lag grows to hours with no alert.',
      fix: 'Cap retries, route unparseable poison pills to a Dead Letter Queue, and set automated alerts on consumer lag and DLQ depth.',
      howToImplement: {
        id: 'eda-dlq-routing-redrive',
        label: 'Poison-pill routing and safe DLQ redrive',
        summary:
          'Send permanent schema or validation errors directly to the DLQ without retries, retry transient outages up to a fixed limit, and replay DLQ messages after deploying a fix.',
        steps: [
          'Validate payloads at consumer entry with Zod. On `ValidationError`, publish immediately to `<topic>.dlq` with `{ originalEvent, error, failedAt }` and acknowledge the main queue.',
          'On transient errors such as `503` or a DB timeout, retry with exponential backoff up to 3 to 5 attempts before moving the message to the DLQ.',
          'To redrive messages after a fix, inspect 1 DLQ message, test replay on 1 to 5 messages first, and then redrive in throttled batches. Your idempotent consumer keeps retries safe.',
        ],
        code: {
          filename: 'consumers/handleMessage.ts',
          snippet: `try {
  const parsed = TripEventSchema.parse(rawMsg); // throws ZodError if malformed
  await processTrip(parsed);
} catch (err) {
  const isPermanent = err instanceof ZodError;
  if (isPermanent || rawMsg.attempts >= 3) {
    await broker.publish('trip.completed.dlq', { rawMsg, reason: String(err) });
    return; // ack original so partition keeps moving!
  }
  throw err; // transient error -> broker retries with backoff
}`,
        },
      },
    },
    {
      title: 'Deep event chains that hide the workflow',
      symptom: 'Event A triggers B, which triggers C and D across 6 services, and no team can trace the full flow.',
      fix: 'Keep event chains shallow, introduce an orchestrator for multi-step workflows, and pass a `correlationId` across every emitted event.',
    },
    {
      title: 'Assuming strict global ordering',
      symptom: '`TripCompleted` arrives before `TripStarted` across parallel consumers and corrupts status fields.',
      fix: 'Partition events by entity ID such as `tripId` and guard state transitions in SQL.',
      howToImplement: {
        id: 'eda-defensive-state-guard',
        label: 'Guard state transitions in SQL',
        summary:
          'Even with partition keys such as a Kafka key or SQS FIFO `MessageGroupId`, retries can deliver an older event late. Enforce monotonic version checks in SQL.',
        steps: [
          'Include a monotonic `entityVersion` or sequence number on every event emitted for that entity.',
          'Apply an update only when the incoming version is newer using `WHERE last_version < $incomingVersion` and the transition is valid, for example never regressing `COMPLETED` back to `STARTED`.',
          'If 0 rows update because a newer state is already stored, log the stale event and acknowledge it.',
        ],
        code: {
          filename: 'consumers/updateTripStatus.sql',
          snippet: `-- Stale/out-of-order TripStarted (version 1) cannot overwrite TripCompleted (version 2)
UPDATE trip_projections
SET status = $1, last_version = $2
WHERE trip_id = $3
  AND last_version < $2
  AND status <> 'COMPLETED';`,
        },
      },
    },
  ],
  miniChecks: [
    {
      id: 'eda-check-1',
      prompt:
        'When a customer places an order, 5 systems must react without delaying checkout: Inventory, Fraud Detection, Loyalty Points, Warehouse Dispatch, and Email.',
      isGoodFit: true,
      explanation:
        'This is a strong fit for Event-Driven Architecture. Publishing one `OrderPlaced` event lets all 5 consumers react independently and absorb spikes without delaying checkout.',
    },
    {
      id: 'eda-check-2',
      prompt:
        'An internal admin tool lets 3 managers edit product prices in one Postgres table and view the updated table right away.',
      isGoodFit: false,
      betterAlternative: 'modular-monolith',
      explanation:
        'EDA is unnecessary here. There is no fan-out or asynchronous pipeline. Adding Kafka or RabbitMQ adds operational overhead and eventual-consistency bugs.',
    },
  ],
  practiceProjects: [
    {
      id: 'proj-eda-order-fanout',
      architectureId: 'event-driven',
      title: 'Order confirmation fan-out pipeline',
      difficulty: 'starter',
      estimatedTime: '3 to 4 hours',
      summary:
        'Build an Order Producer that emits `OrderPlaced` events into Redis Streams or RabbitMQ, plus 3 independent TypeScript consumers for Receipts, Inventory, and an Email Simulator.',
      suggestedStack: ['Node.js and TypeScript', 'Redis Streams or RabbitMQ in Docker', 'SQLite for deduplication'],
      folderStructure: `order-fanout-eda/
├── producer/            (POST /orders -> emits OrderPlaced)
├── consumers/
│   ├── receipts.ts      (writes receipt log)
│   ├── inventory.ts     (decrements stock safely)
│   └── emailer.ts       (simulates flaky email server)
└── docker-compose.yml   (redis or rabbitmq)`,
      milestones: [
        {
          id: 'eda-p1-m1',
          title: 'Create the Order Producer with a typed event envelope',
          detail: 'Emit `{ eventId, type: "OrderPlaced", occurredAt, payload }` whenever `POST /orders` runs.',
        },
        {
          id: 'eda-p1-m2',
          title: 'Run 3 independent consumer scripts in separate terminals',
          detail: 'Verify that one order triggers all 3 consumers without the producer knowing any of them exist.',
        },
        {
          id: 'eda-p1-m3',
          title: 'Simulate a duplicate event and verify idempotency',
          detail: 'Publish the same `eventId` twice and confirm that `inventory.ts` decrements stock only once.',
        },
        {
          id: 'eda-p1-m4',
          title: 'Break it on purpose by evolving the schema with older consumers',
          detail: 'Add an optional `couponCode` field to `OrderPlaced` with `schemaVersion: 2` and confirm that older consumers keep running without errors.',
        },
      ],
      architectureRules: [
        'Stop `emailer.ts`, place 3 orders, and restart `emailer.ts`. It must catch up and process the missed events.',
        'Every consumer must handle duplicate deliveries of the same event without repeating side effects.',
      ],
    },
    {
      id: 'proj-eda-expense-hub',
      architectureId: 'event-driven',
      title: 'Live shared-expense and budget alert hub',
      difficulty: 'stretch',
      estimatedTime: '1 weekend',
      summary:
        'Emit `ExpenseAdded` events through a Transactional Outbox to update real-time group balances, trigger monthly budget alerts, and write an append-only audit log.',
      suggestedStack: ['Node.js and TypeScript', 'PostgreSQL or SQLite Outbox', 'RabbitMQ, BullMQ, or Redis Streams'],
      folderStructure: `expense-eda-hub/
├── expense-api/         (writes expense + outbox row in 1 tx)
├── outbox-relay/        (polls pending rows -> publishes to broker)
├── consumers/
│   ├── balance-calc/    (updates who-owes-whom view)
│   ├── budget-alerts/   (flags >80% monthly spend)
│   └── audit-log/       (append-only history)
└── docker-compose.yml`,
      milestones: [
        {
          id: 'eda-p2-m1',
          title: 'Implement the Transactional Outbox write',
          detail: 'Insert into `expenses` and `outbox_events` inside one database transaction.',
        },
        {
          id: 'eda-p2-m2',
          title: 'Build the Outbox Relay publisher',
          detail: 'Poll `PENDING` outbox rows every 500ms, publish them to your broker, and mark them `PUBLISHED`.',
        },
        {
          id: 'eda-p2-m3',
          title: 'Add a Dead Letter Queue for bad payloads',
          detail: 'Send a malformed expense event and verify that it moves to a DLQ after 3 retries instead of crashing the consumer.',
        },
        {
          id: 'eda-p2-m4',
          title: 'Break it on purpose by stopping the broker for 30 seconds during writes',
          detail: 'Shut down RabbitMQ or Redis while submitting 5 new expenses, restart the broker, and verify that the Outbox Relay delivers all 5 events with zero data loss.',
        },
      ],
      architectureRules: [
        'Do not publish to the broker directly inside the HTTP handler. Write every event through the Outbox table.',
        'Attach a `correlationId` to every event so you can trace one expense across all 3 consumer logs.',
      ],
      starterHints: [
        {
          id: 'eda-p2-hint-dlq',
          label: 'Outbox table and DLQ routing starter',
          summary:
            'Track an `attempts` counter and validate payloads with Zod in each consumer so malformed messages move to `expenses.dlq` after 3 retries.',
          steps: [
            'Create `outbox_events (id, event_type, correlation_id, payload, status, attempts, created_at)` in SQLite or Postgres.',
            'In the relay, claim pending rows, publish `{ eventId, correlationId, data }`, and mark each row `PUBLISHED`.',
            'In each consumer, route Zod parse errors or rows with `attempts >= 3` to an `expenses.dlq` stream or queue and acknowledge the bad message.',
          ],
        },
      ],
    },
  ],
  comparisonProfile: {
    idealTeamSize: '10 to 200+ engineers',
    deploymentUnit: 'Producers, event broker, and consumers',
    scalingStyle: 'Scale consumers independently per topic or queue',
    opsComplexity: 'High',
    devVelocityEarly: 'Medium',
    faultIsolation: 'Very High',
    costAtIdle: 'Broker + Workers',
    dataConsistency: 'Eventual',
    typicalDatastore: 'Durable broker log such as Kafka or RabbitMQ plus per-consumer stores',
    bestFor: 'Real-time fan-out, decoupled multi-consumer workflows, and burst-resilient pipelines',
  },
};
