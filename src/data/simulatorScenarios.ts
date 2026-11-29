import type { SimulatorScenario } from '../types/course';

export const SIMULATOR_SCENARIOS: SimulatorScenario[] = [
  {
    id: 'sim-clinic-saas',
    title: 'Seed-Stage Veterinary Clinic SaaS',
    company: 'PawSchedule',
    brief:
      'A 3-person startup is building an appointment booking, pet medical records, and invoicing platform for local clinics. Customer calls change product requirements every week, and billing records must stay consistent with bookings.',
    constraints: {
      teamSize: '3 full-stack developers',
      trafficPattern: 'Steady weekday traffic at about 15 requests per second',
      budgetOps: 'Tight seed budget with no dedicated DevOps engineer',
      latencyConsistency: 'ACID consistency across bookings and invoices',
      timeToMarket: 'Launch the MVP in 8 weeks',
    },
    bestFit: 'modular-monolith',
    outcomes: {
      'modular-monolith': {
        verdict: 'best-fit',
        headline: 'Weekly launches stay fast without distributed infrastructure overhead.',
        sixMonthsLater:
          'PawSchedule launched in week 7. Separate internal modules for `appointments`, `records`, and `billing` made pricing changes quick, and one PostgreSQL database handled every ACID transaction in a single query path.',
        whatWorked: [
          'One repository, one CI/CD pipeline, and local debugging kept feature delivery fast.',
          'ACID transactions prevented double-booked appointments and mismatched invoices.',
          'Explicit module facades let the team extract a service later if traffic requires it.',
        ],
        whatHurt: [
          'Monthly appointment reminder emails later required a small background worker.',
        ],
        scores: { devSpeed: 5, opsSimplicity: 5, scaling: 4, costEfficiency: 5, faultIsolation: 3 },
      },
      microservices: {
        verdict: 'over-engineered',
        headline: 'Three engineers spend most of the week on infrastructure instead of features.',
        sixMonthsLater:
          'Splitting the product into 5 services created 5 repositories, Docker networking failures, and distributed saga code just to cancel an appointment and refund an invoice. Launch slipped by 3 months.',
        whatWorked: [
          'Billing failures stayed isolated from appointment scheduling.',
        ],
        whatHurt: [
          'The 3-person team spent 60% of each week maintaining CI/CD pipelines, API contracts, and distributed tracing.',
          'Keeping appointments and invoices consistent across separate databases required extra coordination code.',
        ],
        scores: { devSpeed: 2, opsSimplicity: 1, scaling: 5, costEfficiency: 2, faultIsolation: 5 },
      },
      serverless: {
        verdict: 'viable',
        headline: 'Hosting stays cheap, but splitting linked CRUD operations across many functions slows iteration.',
        sixMonthsLater:
          'Cloud bills stayed low during early adoption. Splitting booking and invoice transactions across 25 functions, debugging cold starts, and tuning database connection pooling still slowed weekly releases.',
        whatWorked: [
          'Pay-per-request pricing kept the cloud bill low during quiet early months.',
          'The team patched zero servers.',
        ],
        whatHurt: [
          'Local end-to-end testing and relational DB connection pooling required extra setup.',
          'Cold starts added noticeable delays for clinic receptionists during morning check-in.',
        ],
        howToMitigate: [
          'Shrink function bundles with esbuild, initialize one small `Pool({ max: 2 })` outside the handler pointing at PgBouncer or RDS Proxy, and enable Provisioned Concurrency only on the check-in route.',
        ],
        scores: { devSpeed: 3, opsSimplicity: 4, scaling: 5, costEfficiency: 5, faultIsolation: 4 },
      },
      'event-driven': {
        verdict: 'over-engineered',
        headline: 'Eventual consistency adds user confusion to a straightforward CRUD product.',
        sixMonthsLater:
          'Placing a message broker between bookings and invoices caused clinic receptionists to see "Invoice pending" after checkout. The delay confused staff without solving any real scaling problem.',
        whatWorked: [
          'Asynchronous delivery handled appointment reminder emails without blocking HTTP responses.',
        ],
        whatHurt: [
          'Operating and monitoring a message broker for 15 requests per second added unnecessary work.',
          'Tracing why an invoice lagged behind a booking slowed down the small team.',
        ],
        scores: { devSpeed: 2, opsSimplicity: 2, scaling: 5, costEfficiency: 3, faultIsolation: 4 },
      },
    },
  },
  {
    id: 'sim-global-marketplace',
    title: 'Global Multi-Team E-Commerce Marketplace',
    company: 'BazaarGrid',
    brief:
      'BazaarGrid employs 95 engineers across 12 autonomous squads that own Search, Checkout, Seller Payouts, Reviews, Python Fraud ML, and Shipping. Squads wait in line every day to deploy through a shared monolith release train.',
    constraints: {
      teamSize: '95 engineers across 12 squads writing TypeScript, Go, and Python',
      trafficPattern: 'High global traffic with large spikes in Search and Browse',
      budgetOps: 'Dedicated SRE and platform engineering team',
      latencyConsistency: 'Checkout must stay online when Reviews fails',
      timeToMarket: 'Squads need independent daily deployments',
    },
    bestFit: 'microservices',
    outcomes: {
      microservices: {
        verdict: 'best-fit',
        headline: 'Squads ship independently and Search scales without affecting Checkout.',
        sixMonthsLater:
          'Each squad owns its service and private database. Python ML engineers deploy fraud models twice a day, Search scales 20 times higher during holiday sales, and a Reviews outage never interrupts Checkout.',
        whatWorked: [
          'Independent pipelines removed the 95-person merge queue and release bottleneck.',
          'Fault isolation kept Checkout at 99.99% uptime during Reviews incidents.',
          'Language flexibility let the Fraud squad run Python while Checkout ran TypeScript and Go.',
        ],
        whatHurt: [
          'The organization had to invest in API versioning, OpenTelemetry tracing, and internal platform tooling.',
        ],
        scores: { devSpeed: 4, opsSimplicity: 2, scaling: 5, costEfficiency: 3, faultIsolation: 5 },
      },
      'modular-monolith': {
        verdict: 'risky',
        headline: 'Ninety-five engineers wait on one shared deployment pipeline.',
        sixMonthsLater:
          'Even with well-organized modules, a broken test in Reviews blocked Checkout hotfixes. Python ML engineers could not deploy models inside the Node.js binary, and scaling Search meant over-provisioning the entire application.',
        whatWorked: [
          'New engineers onboarded quickly into one codebase and one language.',
        ],
        whatHurt: [
          'Merge conflicts and 45-minute CI/CD queues slowed all 12 squads.',
          'A single memory leak in Reviews could crash global Checkout.',
        ],
        scores: { devSpeed: 2, opsSimplicity: 4, scaling: 2, costEfficiency: 3, faultIsolation: 2 },
      },
      serverless: {
        verdict: 'viable',
        headline: 'Serverless works for auxiliary tasks, but running the entire core platform on it raises costs and fragmentation.',
        sixMonthsLater:
          'Running continuous high-volume Search and Checkout traffic on per-invocation functions cost 3 times more than reserved containers. Coordinating more than 300 functions across 12 squads also created governance overhead.',
        whatWorked: [
          'Automatic scaling absorbed sudden flash-sale traffic without manual capacity planning.',
        ],
        whatHurt: [
          'Continuous 24/7 baseline traffic made per-invocation compute more expensive than reserved containers.',
          'Managing permissions, schemas, and deployments across hundreds of small functions slowed cross-team work.',
        ],
        scores: { devSpeed: 3, opsSimplicity: 3, scaling: 4, costEfficiency: 2, faultIsolation: 4 },
      },
      'event-driven': {
        verdict: 'viable',
        headline: 'Events help with fulfillment fan-out, but squads still need clear service ownership boundaries.',
        sixMonthsLater:
          'Asynchronous events decoupled post-checkout fulfillment and notifications. Core synchronous requests such as Search, Cart, and Checkout authorization still required independent microservices.',
        whatWorked: [
          'Order events decoupled downstream updates across Shipping, Seller Payouts, and Analytics.',
        ],
        whatHurt: [
          'Routing synchronous user queries like Search through asynchronous event loops added unnecessary latency.',
        ],
        scores: { devSpeed: 3, opsSimplicity: 2, scaling: 5, costEfficiency: 3, faultIsolation: 5 },
      },
    },
  },
  {
    id: 'sim-invoice-ocr',
    title: 'Month-End Invoice OCR & PDF Generator',
    company: 'TaxSnap',
    brief:
      'Small businesses upload receipts and generate monthly tax PDFs. Traffic sits near zero for 28 days each month, then jumps to 60,000 uploads during the final two days. Two engineers maintain the entire system.',
    constraints: {
      teamSize: '2 backend engineers',
      trafficPattern: '95% idle with 2-day month-end spikes',
      budgetOps: 'Bootstrap budget with no room for idle servers',
      latencyConsistency: 'Asynchronous processing of 5 to 15 seconds per PDF is acceptable',
      timeToMarket: 'Launch fast with minimal infrastructure work',
    },
    bestFit: 'serverless',
    outcomes: {
      serverless: {
        verdict: 'best-fit',
        headline: 'Idle days cost almost nothing, and parallel functions process month-end bursts.',
        sixMonthsLater:
          'Object storage uploads trigger stateless OCR and PDF generation functions automatically. TaxSnap pays under $45 per month for compute, and 60,000 month-end documents finish in minutes without manual intervention.',
        whatWorked: [
          'Scale-to-zero billing eliminated wasted compute across 28 quiet days each month.',
          'Parallel function execution processed month-end upload bursts in minutes.',
          'Two engineers spent zero hours operating Kubernetes or auto-scaling groups.',
        ],
        whatHurt: [
          'The team had to add concurrency caps and connection pooling so upload spikes did not exhaust PostgreSQL connections.',
        ],
        scores: { devSpeed: 5, opsSimplicity: 5, scaling: 5, costEfficiency: 5, faultIsolation: 5 },
      },
      'modular-monolith': {
        verdict: 'risky',
        headline: 'Always-on servers either overload on day 30 or waste budget idling all month.',
        sixMonthsLater:
          'A small always-on server ran out of CPU during month-end OCR bursts. Provisioning 15 large servers 24/7 to handle two busy days exceeded the bootstrap budget.',
        whatWorked: [
          'A single codebase was fast to write at the start.',
        ],
        whatHurt: [
          'The team had to scale servers manually or pay for unused CPU 95% of the month.',
          'CPU-heavy OCR jobs slowed normal web login requests on the same server.',
        ],
        scores: { devSpeed: 4, opsSimplicity: 4, scaling: 2, costEfficiency: 2, faultIsolation: 2 },
      },
      microservices: {
        verdict: 'over-engineered',
        headline: 'Always-on container clusters add too much cost and work for a 2-person bursty tool.',
        sixMonthsLater:
          'Running container clusters, service meshes, and always-on worker pods for a workload that sits idle 28 days a month wasted both budget and engineering time.',
        whatWorked: [
          'Separate services isolated OCR workers from the upload API.',
        ],
        whatHurt: [
          'Base cluster fees wasted money throughout the quiet weeks.',
          'Operating multiple services created heavy maintenance work for 2 engineers.',
        ],
        scores: { devSpeed: 2, opsSimplicity: 1, scaling: 4, costEfficiency: 2, faultIsolation: 4 },
      },
      'event-driven': {
        verdict: 'viable',
        headline: 'Queues buffer the burst, but always-on brokers and workers cost more during idle weeks.',
        sixMonthsLater:
          'Queueing OCR jobs absorbed the month-end burst without dropping uploads. Running a managed Kafka cluster 24/7 for two busy days each month still cost far more than serverless triggers.',
        whatWorked: [
          'Durable queues prevented dropped receipts during month-end bursts.',
        ],
        whatHurt: [
          'The team paid 24/7 broker fees during 28 idle days each month.',
          'Worker containers still required a separate auto-scaling configuration.',
        ],
        scores: { devSpeed: 3, opsSimplicity: 3, scaling: 4, costEfficiency: 3, faultIsolation: 4 },
      },
    },
  },
  {
    id: 'sim-food-delivery',
    title: 'Real-Time Food Delivery Order Fan-Out',
    company: 'CraveDash',
    brief:
      'Every time a customer places an order or a courier picks up food, 6 systems must react at once. Those systems are Restaurant POS, Courier Dispatch, Live Map, Push Notifications, Loyalty Points, and Fraud Scoring.',
    constraints: {
      teamSize: '28 engineers across 5 domain teams',
      trafficPattern: 'Dinner-rush bursts reaching 5,000 status updates per second',
      budgetOps: 'Mid-sized platform team available',
      latencyConsistency: 'Checkout must stay fast when Loyalty or Push Notifications slows down',
      timeToMarket: 'New teams regularly subscribe to order updates',
    },
    bestFit: 'event-driven',
    outcomes: {
      'event-driven': {
        verdict: 'best-fit',
        headline: 'One order event fans out to 6 independent consumers without slowing checkout.',
        sixMonthsLater:
          'Order Service publishes `OrderPlaced` and `OrderPickedUp` through a transactional Outbox to the event broker. When Push Notifications slowed down on Super Bowl Sunday, checkout and courier dispatch continued at normal latency.',
        whatWorked: [
          'Adding a 7th consumer for SMS updates required zero changes to Order Service.',
          'The broker buffered dinner-rush traffic spikes so slower consumers caught up later.',
          'Idempotency keys prevented duplicate loyalty points and duplicate kitchen tickets.',
        ],
        whatHurt: [
          'Teams had to maintain event schema versions and correlation IDs to trace flows across consumers.',
        ],
        scores: { devSpeed: 4, opsSimplicity: 3, scaling: 5, costEfficiency: 4, faultIsolation: 5 },
      },
      'modular-monolith': {
        verdict: 'risky',
        headline: 'Synchronous partner calls inside one request create dinner-rush timeouts.',
        sixMonthsLater:
          'Calling POS webhooks, push APIs, fraud checks, and loyalty logic inside one monolithic request caused checkout timeouts whenever any external partner slowed down.',
        whatWorked: [
          'The team shipped the first prototype quickly.',
        ],
        whatHurt: [
          'Slow restaurant POS APIs blocked worker threads across the shared application process.',
          'Five domain teams edited the same `placeOrder()` function and caused frequent merge conflicts.',
        ],
        scores: { devSpeed: 3, opsSimplicity: 4, scaling: 2, costEfficiency: 4, faultIsolation: 2 },
      },
      microservices: {
        verdict: 'viable',
        headline: 'Separate services help only if you avoid synchronous 6-service call chains.',
        sixMonthsLater:
          'Using synchronous HTTP calls from Order Service to 6 downstream services forced Order Service to track every consumer and run 6 retry loops. Any downstream endpoint change broke checkout deployments.',
        whatWorked: [
          'Domain teams deployed their services independently.',
        ],
        whatHurt: [
          'Point-to-point synchronous HTTP fan-out failed under dinner-rush load spikes.',
          'Adding a new downstream consumer required editing and redeploying Order Service.',
        ],
        scores: { devSpeed: 3, opsSimplicity: 2, scaling: 4, costEfficiency: 3, faultIsolation: 3 },
      },
      serverless: {
        verdict: 'viable',
        headline: 'Functions fit individual consumers, but the system still needs an event broker at its core.',
        sixMonthsLater:
          'Serverless functions executed Push Notifications and Loyalty Points without server upkeep. Sustaining 5,000 messages per second during dinner rush still required pairing those functions with a dedicated EDA broker.',
        whatWorked: [
          'Automatic scaling handled lightweight notification consumers without manual tuning.',
        ],
        whatHurt: [
          'Coordinating 6 consumers without an event broker and schema registry became hard to maintain.',
        ],
        scores: { devSpeed: 4, opsSimplicity: 3, scaling: 4, costEfficiency: 3, faultIsolation: 4 },
      },
    },
  },
  {
    id: 'sim-hr-payroll',
    title: 'Internal HR, Leave & Payroll Portal',
    company: 'PeopleCore',
    brief:
      'A 6-person internal engineering team is building an HR portal for 4,000 employees. The portal handles leave approvals, organization charts, expense reimbursements, and monthly payroll exports.',
    constraints: {
      teamSize: '6 TypeScript engineers',
      trafficPattern: 'Predictable office-hours traffic at about 20 requests per second',
      budgetOps: 'Single auditable deployment preferred',
      latencyConsistency: 'Relational accuracy across leave balances and payroll',
      timeToMarket: 'Replace legacy spreadsheets in 3 months',
    },
    bestFit: 'modular-monolith',
    outcomes: {
      'modular-monolith': {
        verdict: 'best-fit',
        headline: 'One deployment delivers auditable security and relational integrity.',
        sixMonthsLater:
          'Separate modules for `directory`, `leave`, `expenses`, and `payroll` inside one TypeScript and PostgreSQL application made compliance audits straightforward. The 6-person team replaced the legacy spreadsheets on schedule.',
        whatWorked: [
          'One ACID transaction guaranteed that approved leave matched payroll deductions.',
          'Single-artifact deployment simplified backups and internal security audits.',
          'Engineers debugged requests locally with zero distributed tracing overhead.',
        ],
        whatHurt: [
          'The team had to enforce ESLint boundary rules so `payroll` never queried `leave` tables directly.',
        ],
        scores: { devSpeed: 5, opsSimplicity: 5, scaling: 4, costEfficiency: 5, faultIsolation: 3 },
      },
      microservices: {
        verdict: 'over-engineered',
        headline: 'Six services add heavy operational cost for 20 internal requests per second.',
        sixMonthsLater:
          'Splitting HR into 6 microservices introduced distributed transactions between Leave and Payroll. Internal security review also took 3 times longer across 6 separate deployments.',
        whatWorked: [
          'Domain boundaries stayed physically separated across repositories.',
        ],
        whatHurt: [
          'Syncing employee IDs and leave totals across 6 databases caused payroll discrepancies.',
          'Six engineers spent too much time maintaining service pipelines and deployments.',
        ],
        scores: { devSpeed: 2, opsSimplicity: 1, scaling: 5, costEfficiency: 2, faultIsolation: 4 },
      },
      serverless: {
        verdict: 'viable',
        headline: 'Functions fit the monthly export, but steady office-hours CRUD is simpler as one application.',
        sixMonthsLater:
          'Serverless ran the monthly payroll CSV export job on demand. Splitting every internal CRUD endpoint into separate functions made local development and multi-table SQL transactions harder.',
        whatWorked: [
          'The monthly CSV export scaled on demand without reserving extra server capacity.',
        ],
        whatHurt: [
          'Every function required extra wiring for authentication, shared validation, and SQL connection pooling.',
        ],
        scores: { devSpeed: 3, opsSimplicity: 4, scaling: 4, costEfficiency: 4, faultIsolation: 4 },
      },
      'event-driven': {
        verdict: 'over-engineered',
        headline: 'Eventual consistency breaks immediate payroll cutoff workflows.',
        sixMonthsLater:
          'HR managers approved a leave request and ran the payroll export right after. The export missed the approved leave because the asynchronous event was still waiting in the queue.',
        whatWorked: [
          'Appending events produced a complete audit log.',
        ],
        whatHurt: [
          'Eventual consistency conflicted with immediate read-after-write HR workflows.',
          'Operating a message broker for 20 requests per second added needless maintenance.',
        ],
        scores: { devSpeed: 2, opsSimplicity: 2, scaling: 4, costEfficiency: 3, faultIsolation: 4 },
      },
    },
  },
  {
    id: 'sim-webhook-enrichment',
    title: 'Marketing Webhook & Lead-Enrichment Glue',
    company: 'LeadSpark',
    brief:
      'When a prospect submits a landing page form or clicks a webinar link, LeadSpark validates the webhook, calls 2 enrichment APIs, and syncs the lead to HubSpot. Traffic arrives in sudden bursts right after email newsletters go out.',
    constraints: {
      teamSize: '1 growth engineer',
      trafficPattern: 'Mostly idle with sudden bursts of 3,000 webhooks after newsletters',
      budgetOps: 'No time for server administration',
      latencyConsistency: 'Return HTTP 202 fast and finish enrichment within 2 to 5 seconds',
      timeToMarket: 'Go live this week',
    },
    bestFit: 'serverless',
    outcomes: {
      serverless: {
        verdict: 'best-fit',
        headline: 'Managed functions handle newsletter bursts with zero server maintenance.',
        sixMonthsLater:
          'One intake function returns HTTP `202` in 25 milliseconds and pushes leads onto a managed queue that triggers enrichment functions. The monthly cloud bill stays at $12 with zero downtime.',
        whatWorked: [
          'One engineer built and deployed the pipeline in two days.',
          'Managed queues and worker functions absorbed 3,000-lead newsletter bursts automatically.',
          'Built-in retries recovered from transient third-party CRM API failures.',
        ],
        whatHurt: [
          'Worker functions needed rate-limit throttling so bursts did not exceed HubSpot API limits.',
        ],
        howToMitigate: [
          'Cap worker concurrency per external vendor, for example at most 20 in-flight HubSpot requests, and handle HTTP `429` by reading `Retry-After` with jitter to delay retries instead of exhausting the DLQ.',
        ],
        scores: { devSpeed: 5, opsSimplicity: 5, scaling: 5, costEfficiency: 5, faultIsolation: 5 },
      },
      'modular-monolith': {
        verdict: 'viable',
        headline: 'Low-volume webhooks work, but a solo engineer has to manage server uptime and bursts.',
        sixMonthsLater:
          'The single Node.js server was quick to build. A large newsletter blast still overloaded the small VM and dropped incoming webhooks until the engineer added a background queue.',
        whatWorked: [
          'One familiar Node.js server kept the initial code simple.',
        ],
        whatHurt: [
          'An always-on VM billed around the clock even when no newsletters went out.',
          'Large webhook bursts dropped requests until the engineer added separate queue workers.',
        ],
        scores: { devSpeed: 4, opsSimplicity: 3, scaling: 2, costEfficiency: 3, faultIsolation: 2 },
      },
      microservices: {
        verdict: 'over-engineered',
        headline: 'One engineer should not maintain a microservices cluster for webhook integrations.',
        sixMonthsLater:
          'Container orchestration, service discovery, and multiple repositories turned a 2-day webhook integration into a 6-week infrastructure project.',
        whatWorked: [
          'Intake and enrichment ran as separate processes.',
        ],
        whatHurt: [
          'Cluster operations overwhelmed a solo engineer.',
          'Fixed container hosting costs exceeded the value of the workload.',
        ],
        scores: { devSpeed: 1, opsSimplicity: 1, scaling: 4, costEfficiency: 1, faultIsolation: 4 },
      },
      'event-driven': {
        verdict: 'viable',
        headline: 'Asynchronous decoupling is right, but a dedicated broker cluster is heavy for one engineer.',
        sixMonthsLater:
          'Decoupling webhook intake from HubSpot sync protected the intake endpoint from CRM outages. Managing a dedicated broker cluster took more operations work than serverless functions paired with a managed queue.',
        whatWorked: [
          'Queued events kept webhook intake running during HubSpot outages.',
        ],
        whatHurt: [
          'Broker setup and monitoring created more infrastructure work than a solo growth engineer needed.',
        ],
        scores: { devSpeed: 3, opsSimplicity: 3, scaling: 5, costEfficiency: 3, faultIsolation: 4 },
      },
    },
  },
  {
    id: 'sim-iot-telemetry',
    title: 'Smart-Home IoT Sensor Stream & Alerting',
    company: 'HomePulse',
    brief:
      'Half a million smart thermostats and smoke detectors emit readings every 10 seconds. Four separate systems consume this stream: Emergency Smoke Alerts, Energy Dashboards, Predictive Maintenance ML, and Long-Term Archival.',
    constraints: {
      teamSize: '20 backend and data engineers',
      trafficPattern: 'Continuous stream of 50,000 messages per second',
      budgetOps: 'Engineering team experienced with streaming brokers',
      latencyConsistency: 'Smoke alerts must fire in under 2 seconds while dashboards can lag',
      timeToMarket: 'Support adding new analytics consumers without changing ingest',
    },
    bestFit: 'event-driven',
    outcomes: {
      'event-driven': {
        verdict: 'best-fit',
        headline: 'A partitioned event log handles 50,000 sensor readings per second across independent consumers.',
        sixMonthsLater:
          'Kafka or Event Hubs ingests 50,000 sensor events per second continuously. Emergency Smoke Alerts runs in a dedicated high-priority consumer group while Long-Term Archival batches writes to object storage.',
        whatWorked: [
          'Partitioned brokers sustained 50,000 events per second with predictable latency.',
          'Smoke alerts stayed under 1 second even when Energy Dashboards fell behind.',
          'Replayable event logs let the ML team retrain models on historical sensor streams.',
        ],
        whatHurt: [
          'Engineers had to partition topics by `deviceId` to preserve per-device reading order.',
        ],
        scores: { devSpeed: 4, opsSimplicity: 3, scaling: 5, costEfficiency: 5, faultIsolation: 5 },
      },
      'modular-monolith': {
        verdict: 'risky',
        headline: 'Fifty thousand sensor writes per second saturate one application and database.',
        sixMonthsLater:
          'Writing 50,000 sensor readings per second directly into one monolithic application and database exhausted connection pools. Write contention then delayed life-safety smoke alarms.',
        whatWorked: [
          'Device registration CRUD endpoints stayed simple to build.',
        ],
        whatHurt: [
          'Database write locks delayed emergency smoke alerts.',
          'The team could not scale alerting independently from long-term archival.',
        ],
        scores: { devSpeed: 2, opsSimplicity: 3, scaling: 1, costEfficiency: 2, faultIsolation: 1 },
      },
      serverless: {
        verdict: 'risky',
        headline: 'Per-invocation billing gets expensive on a continuous stream of 50,000 messages per second.',
        sixMonthsLater:
          'Without aggressive batching, invoking 4.3 billion functions per day drove cloud bills far higher than running a dedicated streaming broker cluster.',
        whatWorked: [
          'The team built a working prototype for 1,000 test devices quickly.',
        ],
        whatHurt: [
          'Per-request pricing multiplied on continuous 24/7 telemetry volume.',
        ],
        scores: { devSpeed: 3, opsSimplicity: 4, scaling: 4, costEfficiency: 1, faultIsolation: 4 },
      },
      microservices: {
        verdict: 'viable',
        headline: 'Service boundaries help, but synchronous HTTP fan-out fails at 50,000 events per second.',
        sixMonthsLater:
          'Ingest services fanning out 50,000 synchronous HTTP calls per second to 4 downstream microservices saturated internal networks until the team placed an EDA broker between them.',
        whatWorked: [
          'Alerting and ML teams owned clear service boundaries.',
        ],
        whatHurt: [
          'Point-to-point HTTP fan-out could not buffer traffic spikes or replay historical streams.',
        ],
        scores: { devSpeed: 3, opsSimplicity: 2, scaling: 3, costEfficiency: 3, faultIsolation: 4 },
      },
    },
  },
  {
    id: 'sim-fintech-platform',
    title: 'Multi-Product Regulated Fintech Platform',
    company: 'VaultWave',
    brief:
      'VaultWave offers Debit Cards, Crypto Custody, Lending, and Real-Time Fraud Detection. Financial regulations require physical network and database isolation for Card PCI workloads, and 70 engineers work across 8 specialized squads.',
    constraints: {
      teamSize: '70 engineers across 8 specialized squads',
      trafficPattern: 'High 24/7 global card authorization traffic',
      budgetOps: 'Dedicated security and DevOps platform team',
      latencyConsistency: 'Physical PCI isolation and independent fault domains',
      timeToMarket: 'Each product line ships on its own compliance cadence',
    },
    bestFit: 'microservices',
    outcomes: {
      microservices: {
        verdict: 'best-fit',
        headline: 'Isolated services contain PCI audit scope and let 8 regulated squads ship safely.',
        sixMonthsLater:
          'Card Authorization runs inside an isolated PCI network zone with its own database and an SLA under 100 milliseconds. Lending and Marketing deploy frequently outside PCI compliance scope.',
        whatWorked: [
          'Physical isolation restricted PCI audit scope to the Card Vault service.',
          'Eight squads deployed independently with separate failure domains.',
          'Reserved container clusters handled steady 24/7 traffic cost-effectively.',
        ],
        whatHurt: [
          'The platform required mature observability, contract testing, and dedicated internal tooling.',
        ],
        scores: { devSpeed: 4, opsSimplicity: 2, scaling: 5, costEfficiency: 4, faultIsolation: 5 },
      },
      'modular-monolith': {
        verdict: 'risky',
        headline: 'One shared codebase pulls all 70 engineers into PCI compliance scope.',
        sixMonthsLater:
          'Because Card Authorization shared a deployment and database with Lending and Marketing, every minor UI change triggered a PCI security review. Compliance gates slowed all 8 squads.',
        whatWorked: [
          'Early multi-table transactions were straightforward to write.',
        ],
        whatHurt: [
          'A single deployment expanded PCI compliance scope across unrelated product teams.',
          'Seventy engineers waited on shared release approvals.',
        ],
        scores: { devSpeed: 1, opsSimplicity: 3, scaling: 2, costEfficiency: 3, faultIsolation: 1 },
      },
      serverless: {
        verdict: 'risky',
        headline: 'Cold starts and 24/7 card authorization volume conflict with SLAs under 100 milliseconds.',
        sixMonthsLater:
          'Card networks decline authorizations that miss tight millisecond timeouts. Paying per invocation for steady 24/7 global payment traffic also cost more than dedicated containers.',
        whatWorked: [
          'Serverless functions ran scheduled compliance report exports without idle servers.',
        ],
        whatHurt: [
          'Cold-start latency spikes risked declined card transactions.',
          'Per-invocation compute cost more than reserved containers on steady 24/7 volume.',
        ],
        scores: { devSpeed: 3, opsSimplicity: 3, scaling: 4, costEfficiency: 2, faultIsolation: 4 },
      },
      'event-driven': {
        verdict: 'viable',
        headline: 'Events fit post-transaction fraud and ledger feeds, while card swipes need synchronous authorization.',
        sixMonthsLater:
          'Asynchronous events powered post-transaction fraud scoring and customer push receipts. Live card terminal approvals still required isolated synchronous microservices.',
        whatWorked: [
          'Event streams produced a durable audit trail and powered post-authorization fraud checks.',
        ],
        whatHurt: [
          'Asynchronous queues alone could not return synchronous card-terminal approval decisions.',
        ],
        scores: { devSpeed: 3, opsSimplicity: 2, scaling: 5, costEfficiency: 4, faultIsolation: 5 },
      },
    },
  },
  {
    id: 'sim-evolve-pdf-monolith',
    title: 'Evolve a System: Monolith Whose Month-End PDFs Crash Checkout',
    company: 'LedgerLeaf',
    brief:
      'LedgerLeaf runs a Modular Monolith maintained by 8 engineers. On the last two days of every month, thousands of CPU-heavy PDF report exports saturate the web servers and cause Checkout requests to time out. Which architecture should you extract only the PDF reporting slice into?',
    constraints: {
      teamSize: '8 engineers who want to keep the core monolith simple',
      trafficPattern: 'Steady core traffic with 95% idle PDF exports that spike at month-end',
      budgetOps: 'No budget or timeline for a 9-month full rewrite',
      latencyConsistency: 'Checkout must stay fast while PDFs finish asynchronously in 10 to 20 seconds',
      timeToMarket: 'Stop month-end Checkout outages before the next billing cycle',
    },
    bestFit: 'serverless',
    hybridNote:
      'Keep Authentication, Billing, and Ledger inside the Modular Monolith, and extract only the month-end PDF worker into Serverless with S3 presigned URLs.',
    outcomes: {
      serverless: {
        verdict: 'best-fit',
        headline: 'Extracting only the PDF slice keeps the monolith simple while Serverless absorbs month-end bursts.',
        sixMonthsLater:
          'LedgerLeaf kept Authentication, Ledger, and Checkout inside its Modular Monolith and moved only PDF generation to a queue-triggered Serverless function. Checkout stayed fast during month-end, and PDF compute cost under $30 per month.',
        whatWorked: [
          'The team eliminated month-end Checkout outages in 2 weeks without rewriting the core application.',
          'CPU-heavy PDF rendering moved off the monolith Node.js event loop.',
          'Scale-to-zero pricing kept PDF compute near $0 across the 28 quiet days each month.',
        ],
        whatHurt: [
          'Engineers had to add a presigned S3 download link and a status polling badge to the UI.',
        ],
        scores: { devSpeed: 5, opsSimplicity: 5, scaling: 5, costEfficiency: 5, faultIsolation: 5 },
      },
      'modular-monolith': {
        verdict: 'risky',
        headline: 'Keeping CPU-heavy PDF bursts inside the web monolith continues to degrade Checkout.',
        sixMonthsLater:
          'Without moving PDF generation off the web tier, every month-end required manually scaling up large application servers. Even then, one oversized PDF export spiked Checkout p99 latency.',
        whatWorked: [
          'The team configured zero new deployment targets.',
        ],
        whatHurt: [
          'LedgerLeaf paid for oversized web containers all month just to handle 2 days of PDF spikes.',
          'Shared CPU and event-loop contention kept causing Checkout timeouts.',
        ],
        scores: { devSpeed: 4, opsSimplicity: 4, scaling: 2, costEfficiency: 2, faultIsolation: 2 },
      },
      microservices: {
        verdict: 'over-engineered',
        headline: 'A full microservices rewrite freezes product work for months to fix one overloaded endpoint.',
        sixMonthsLater:
          'Splitting the 8-person monolith into 7 always-on container microservices missed the deadline and introduced distributed billing bugs. Idle container costs also exceeded the cost of one Serverless worker.',
        whatWorked: [
          'Separate services isolated PDF rendering from Checkout.',
        ],
        whatHurt: [
          'A full rewrite halted feature delivery for months.',
          'Eight engineers ended up operating Kubernetes for a single bursty feature.',
        ],
        scores: { devSpeed: 1, opsSimplicity: 1, scaling: 4, costEfficiency: 2, faultIsolation: 4 },
      },
      'event-driven': {
        verdict: 'viable',
        headline: 'Queues protect Checkout, but an always-on broker and worker fleet is heavier than Serverless here.',
        sixMonthsLater:
          'Queueing PDF jobs stopped month-end Checkout timeouts. Running a managed streaming broker and dedicated worker containers 24/7 still cost more and required more maintenance than a queue-triggered serverless function.',
        whatWorked: [
          'Checkout stopped timing out during month-end reporting surges.',
        ],
        whatHurt: [
          'Always-on broker and worker capacity sat idle 95% of the month.',
        ],
        scores: { devSpeed: 3, opsSimplicity: 3, scaling: 4, costEfficiency: 3, faultIsolation: 4 },
      },
    },
  },
  {
    id: 'sim-evolve-order-webhooks',
    title: 'Evolve a System: Untangling a Brittle 6-Partner Checkout Handler',
    company: 'CraftBay',
    brief:
      'CraftBay runs a backend where `completeOrder()` synchronously calls Inventory, Shipping Labels, Loyalty Points, Fraud Analytics, Email Receipts, and Partner Webhooks in one request. Whenever any single partner slows down, customers hit checkout errors and abandon their carts.',
    constraints: {
      teamSize: '22 engineers across 4 product squads',
      trafficPattern: 'Weekend flash-sale surges reaching 2,500 orders per minute',
      budgetOps: 'Team can operate a managed broker such as RabbitMQ, Kafka, or SQS with SNS',
      latencyConsistency: 'Order payment must reply fast while all 5 downstream reactions run asynchronously',
      timeToMarket: 'Stop partner slowdowns from breaking Checkout within 6 weeks',
    },
    bestFit: 'event-driven',
    hybridNote:
      'Keep synchronous payment confirmation inside Checkout with an `Idempotency-Key` and an Outbox, and fan out all 5 partner integrations through an EDA broker.',
    outcomes: {
      'event-driven': {
        verdict: 'best-fit',
        headline: 'One Outbox event replaces 6 fragile synchronous partner calls.',
        sixMonthsLater:
          'CraftBay refactored `completeOrder()` to save the order and an `OrderConfirmed` Outbox row in one transaction, then return immediately. Five idempotent consumers now react through the broker, so a 30-minute Shipping API outage loses zero sales.',
        whatWorked: [
          'Checkout p99 latency dropped from 3.4 seconds to 180 milliseconds.',
          'Unreliable partner APIs retry in the background with Dead Letter Queues.',
          'Adding a 7th downstream subscriber for SMS alerts required zero changes to Checkout.',
        ],
        whatHurt: [
          'Teams had to add idempotency keys, correlation IDs, and consumer-lag alerts.',
        ],
        scores: { devSpeed: 4, opsSimplicity: 3, scaling: 5, costEfficiency: 4, faultIsolation: 5 },
      },
      'modular-monolith': {
        verdict: 'risky',
        headline: 'Keeping 6 synchronous external calls in one handler leaves Checkout fragile.',
        sixMonthsLater:
          'Reorganizing folders inside the monolith improved code readability. As long as `completeOrder()` waited synchronously on 6 external partners, weekend sales still failed whenever Email or Shipping timed out.',
        whatWorked: [
          'The team avoided changing the deployment topology.',
        ],
        whatHurt: [
          'Partner timeouts continued to cause direct checkout failures and lost revenue.',
          'All 4 squads edited the same checkout orchestration file and caused merge conflicts.',
        ],
        scores: { devSpeed: 3, opsSimplicity: 4, scaling: 2, costEfficiency: 4, faultIsolation: 1 },
      },
      microservices: {
        verdict: 'viable',
        headline: 'Synchronous HTTP microservices still leave fragile point-to-point fan-out.',
        sixMonthsLater:
          'Moving Loyalty and Shipping into separate HTTP services without an event broker turned in-process failures into network timeout chains. Checkout still tracked and retried all 5 downstream service URLs.',
        whatWorked: [
          'Each domain squad gained independent deployments.',
        ],
        whatHurt: [
          'Point-to-point synchronous HTTP calls remained tightly coupled during flash sales.',
        ],
        scores: { devSpeed: 2, opsSimplicity: 2, scaling: 4, costEfficiency: 3, faultIsolation: 3 },
      },
      serverless: {
        verdict: 'viable',
        headline: 'Functions fit individual partner workers, but the system still needs an EDA publish-subscribe core.',
        sixMonthsLater:
          'Serverless functions executed unreliable Partner Webhooks with automatic retries. Coordinating 6 independent subscribers reliably still required an EDA Outbox and a publish-subscribe broker.',
        whatWorked: [
          'Automatic scaling handled lightweight webhook retry workers.',
        ],
        whatHurt: [
          'Tracking fan-out status stayed difficult without a durable event broker and standard event envelope.',
        ],
        scores: { devSpeed: 3, opsSimplicity: 3, scaling: 4, costEfficiency: 3, faultIsolation: 4 },
      },
    },
  },
  {
    id: 'sim-ai-doc-assistant',
    title: 'AI Legal Document Ingestion & Streaming Q&A',
    company: 'CiteFlow',
    brief:
      'Law firms upload 200-page contracts that go through OCR, chunking, PII redaction, LLM embedding under RPM rate limits, and vector search indexing. Lawyers also ask questions and receive 15-second token-streamed answers.',
    constraints: {
      teamSize: '12 backend and AI engineers',
      trafficPattern: 'Batch uploads of 500 PDFs at once alongside steady daytime SSE chat',
      budgetOps: 'Team is comfortable operating managed queues, brokers, and vector storage',
      latencyConsistency: 'Uploads return HTTP 202 fast and chat streams tokens over SSE with TTFT under 1 second',
      timeToMarket: 'Handle retries and backpressure against LLM HTTP 429 rate limits',
    },
    bestFit: 'event-driven',
    hybridNote:
      'Run the multi-stage ingestion pipeline of OCR, redaction, embedding, and indexing on an EDA broker with rate-limited workers, and pair it with a thin SSE web service for live LLM chat.',
    outcomes: {
      'event-driven': {
        verdict: 'best-fit',
        headline: 'Staged queues handle multi-step AI pipelines, backpressure, and LLM rate-limit retries.',
        sixMonthsLater:
          'Uploaded PDFs go straight to S3 under the Claim Check pattern and trigger staged events in order: `DocumentUploaded`, then `ChunksReady`, then `EmbeddingsIndexed`. Rate-limited embedding workers stay within LLM provider quotas without dropping contracts.',
        whatWorked: [
          'Backpressure and bounded concurrency prevented HTTP 429 retry storms during 500-PDF bulk uploads.',
          'Dead Letter Queues isolated corrupted scanned PDFs without blocking other law firms.',
          'Adding a Citation Audit consumer required zero changes to upload intake.',
        ],
        whatHurt: [
          'The team still needed a lightweight HTTP and SSE service for interactive chat streaming and job status.',
        ],
        scores: { devSpeed: 4, opsSimplicity: 3, scaling: 5, costEfficiency: 4, faultIsolation: 5 },
      },
      'modular-monolith': {
        verdict: 'risky',
        headline: 'Inline OCR and embedding loops block live SSE chat streams.',
        sixMonthsLater:
          'Running heavy PDF parsing and 40-second LLM retry loops inside the web server exhausted connections. Interactive lawyer chat failed whenever a firm uploaded a large case bundle.',
        whatWorked: [
          'Authentication, billing, and SSE chat endpoints were simple to build at first.',
        ],
        whatHurt: [
          'Long-running embedding jobs blocked event loops and crashed containers during bulk uploads.',
          'The web tier had no built-in backpressure when LLM APIs returned HTTP 429 rate limits.',
        ],
        scores: { devSpeed: 3, opsSimplicity: 4, scaling: 2, costEfficiency: 3, faultIsolation: 2 },
      },
      serverless: {
        verdict: 'viable',
        headline: 'Serverless works for OCR triggers, but long LLM streams and unthrottled bursts create problems.',
        sixMonthsLater:
          'Serverless OCR functions scaled fast, yet 500 parallel functions hit the LLM embedding API RPM limit within seconds. Holding 30-second SSE chat streams open also increased GB-second compute charges.',
        whatWorked: [
          'Overnight batch uploads incurred zero idle compute cost.',
        ],
        whatHurt: [
          'Unthrottled parallel bursts triggered repeated LLM HTTP 429 errors without queue concurrency caps.',
          'Paying for idle wait time during 20 to 40 second LLM streaming calls raised compute bills.',
        ],
        howToMitigate: [
          'Set reserved concurrency or token-bucket limits on embedding workers, delay HTTP `429` jobs with `Retry-After` and jitter, and host long SSE chat streams on containers or streaming-optimized edge workers.',
        ],
        scores: { devSpeed: 4, opsSimplicity: 4, scaling: 4, costEfficiency: 3, faultIsolation: 4 },
      },
      microservices: {
        verdict: 'viable',
        headline: 'Service isolation helps, but synchronous RPC chains time out across slow LLM stages.',
        sixMonthsLater:
          'Splitting OCR, redaction, and indexing into synchronous HTTP microservices caused cascading 30-second timeouts until the team placed an asynchronous EDA broker between stages.',
        whatWorked: [
          'Python OCR and ML workers stayed isolated from TypeScript API services.',
        ],
        whatHurt: [
          'Synchronous HTTP calls across 4 slow AI stages timed out under load.',
        ],
        scores: { devSpeed: 2, opsSimplicity: 2, scaling: 4, costEfficiency: 3, faultIsolation: 4 },
      },
    },
  },
  {
    id: 'sim-multitenant-saas',
    title: 'Multi-Tenant B2B Analytics SaaS with Noisy Neighbors',
    company: 'MetricForge',
    brief:
      'A 14-person team serves 1,200 B2B customer organizations with dashboards, role permissions, billing, and scheduled CSV report exports. Tenant data isolation is mandatory, and 3 large enterprise tenants run heavy reporting queries.',
    constraints: {
      teamSize: '14 engineers using TypeScript and PostgreSQL',
      trafficPattern: 'Steady 120 requests per second during business hours with occasional heavy tenant reports',
      budgetOps: 'Lean team that wants strong security without Kubernetes complexity',
      latencyConsistency: 'Tenant data isolation with zero IDOR leaks and ACID billing',
      timeToMarket: 'Ship enterprise RBAC and SOC2 audit trails this quarter',
    },
    bestFit: 'modular-monolith',
    hybridNote:
      'Keep multi-tenant CRUD, RBAC, and Billing in a Modular Monolith backed by PostgreSQL Row-Level Security and a Read Replica, and offload heavy enterprise CSV exports to an isolated worker queue or Serverless function.',
    outcomes: {
      'modular-monolith': {
        verdict: 'best-fit',
        headline: 'One monolith simplifies PostgreSQL RLS, feature delivery, and SOC2 audits.',
        sixMonthsLater:
          'MetricForge kept Users, RBAC, Billing, and Dashboards inside one Modular Monolith where PostgreSQL RLS enforces `tenant_id` on every query. Routing heavy enterprise reports to a read replica and a separate worker process ended noisy-neighbor slowdowns.',
        whatWorked: [
          'One PostgreSQL RLS policy paired with tenant-scoped Redis keys eliminated cross-tenant IDOR bugs.',
          'Fourteen engineers shipped SOC2 audit logging and enterprise RBAC ahead of schedule.',
          'A read replica and background worker isolated the 3 large tenants without rewriting the application.',
        ],
        whatHurt: [
          'The team had to enforce cursor pagination and per-tenant rate limits so large exports could not consume all worker capacity.',
        ],
        howToMitigate: [
          'Use composite `(created_at, id)` cursor pagination, separate interactive jobs from bulk export queues with fair per-tenant caps, and route heavy reporting reads to a Read Replica.',
        ],
        scores: { devSpeed: 5, opsSimplicity: 5, scaling: 4, costEfficiency: 5, faultIsolation: 4 },
      },
      microservices: {
        verdict: 'over-engineered',
        headline: 'Duplicating RBAC and tenant context across 7 databases slowed SOC2 compliance.',
        sixMonthsLater:
          'Propagating tenant roles, permissions, and audit trails across 7 services caused authorization drift. Operating container clusters also took time away from product work for the 14-person team.',
        whatWorked: [
          'Heavy reporting ran on dedicated compute.',
        ],
        whatHurt: [
          'Every service had to re-verify tenant permissions and synchronize organization memberships.',
          'Cluster operations created heavy maintenance work for a 14-engineer SaaS team.',
        ],
        scores: { devSpeed: 2, opsSimplicity: 2, scaling: 5, costEfficiency: 2, faultIsolation: 5 },
      },
      serverless: {
        verdict: 'viable',
        headline: 'Serverless fits enterprise CSV exports, while pooled relational RLS requires extra care.',
        sixMonthsLater:
          'Setting per-request PostgreSQL RLS session variables safely through shared serverless connection poolers required careful transaction scoping. Steady daytime traffic also ran cheaper on containers.',
        whatWorked: [
          'Spiky enterprise CSV exports ran off the main web tier.',
        ],
        whatHurt: [
          'Transaction-mode connection pooling with PostgreSQL session RLS required extra database boilerplate.',
        ],
        howToMitigate: [
          'Wrap every tenant query in a DB transaction and run `SELECT set_config(\'app.tenant_id\', $1, true)` via `SET LOCAL`. Never run connection-wide `SET`, which leaks Tenant A into Tenant B on reused pooled connections.',
        ],
        scores: { devSpeed: 3, opsSimplicity: 4, scaling: 4, costEfficiency: 4, faultIsolation: 4 },
      },
      'event-driven': {
        verdict: 'over-engineered',
        headline: 'Eventual consistency broke admin expectations when updating RBAC roles and permissions.',
        sixMonthsLater:
          'When an IT admin revoked access for a departing employee, asynchronous permission propagation delays triggered SOC2 audit findings.',
        whatWorked: [
          'An append-only event stream recorded compliance audit logs.',
        ],
        whatHurt: [
          'Permission and billing updates required immediate ACID reads rather than eventual consistency.',
        ],
        howToMitigate: [
          'Keep RBAC and session revocation synchronous by checking primary PostgreSQL or a Redis `revoked:user:{id}` key on 5 to 15 minute JWTs. Send compliance audit logs asynchronously.',
        ],
        scores: { devSpeed: 2, opsSimplicity: 2, scaling: 4, costEfficiency: 3, faultIsolation: 4 },
      },
    },
  },
  {
    id: 'sim-realtime-collab',
    title: 'Real-Time Multiplayer Whiteboard & AI Diagramming Suite',
    company: 'SyncCanvas',
    brief:
      'Fifty engineers across 6 squads run a global collaborative whiteboard. Hundreds of users edit the same board live over persistent WebSockets, while separate teams build Python AI diagram generation, enterprise SSO and billing, and high-resolution PNG and PDF exports.',
    constraints: {
      teamSize: '50 engineers across 6 squads using TypeScript, Rust, and Python',
      trafficPattern: '250,000 concurrent persistent WebSocket connections with spiky AI and export jobs',
      budgetOps: 'Dedicated platform and SRE squad',
      latencyConsistency: 'Live cursor and edit fan-out under 40 milliseconds with Billing isolated from real-time traffic',
      timeToMarket: 'Squads deploy independently with zero WebSocket drops during Billing releases',
    },
    bestFit: 'microservices',
    hybridNote:
      'Isolate stateful WebSocket collaboration pods backed by Redis Pub/Sub room fan-out as a dedicated service separate from Billing, Authentication, Python AI services, and Serverless PNG and PDF export workers.',
    outcomes: {
      microservices: {
        verdict: 'best-fit',
        headline: 'Dedicated WebSocket services stay online while Billing and AI squads ship daily.',
        sixMonthsLater:
          'The Realtime Sync squad runs dedicated stateful WebSocket servers with Redis Pub/Sub cross-node fan-out. Billing deploys 3 times a day without disconnecting active whiteboard sessions, and Python AI engineers ship independently on GPU nodes.',
        whatWorked: [
          'Deploying Billing or SSO fixes never disconnected 250,000 open WebSocket connections.',
          'Language flexibility let Realtime run Rust and Node.js while AI ran Python on GPUs.',
          'Dedicated L7 load balancing and per-service scaling matched distinct workload profiles.',
        ],
        whatHurt: [
          'The team had to implement graceful WebSocket draining on Realtime deploys and maintain distributed tracing.',
        ],
        howToMitigate: [
          'On `SIGTERM`, stop accepting new sockets and close existing connections in staggered batches with close code `1012` over 15 to 30 seconds. Pair that with client exponential backoff and random jitter so 250,000 clients do not reconnect at once.',
        ],
        scores: { devSpeed: 4, opsSimplicity: 2, scaling: 5, costEfficiency: 4, faultIsolation: 5 },
      },
      'modular-monolith': {
        verdict: 'risky',
        headline: 'Every Billing or UI deployment disconnects 250,000 live WebSocket users.',
        sixMonthsLater:
          'Restarting the shared monolith to ship an invoice bug fix triggered reconnect storms across every active whiteboard. Python AI models also could not run inside the same runtime.',
        whatWorked: [
          'An early prototype for 500 users was simple to build.',
        ],
        whatHurt: [
          'Shared deployments caused frequent WebSocket reconnect storms.',
          'Fifty engineers working across 3 languages blocked one another in the same repository.',
        ],
        howToMitigate: [
          'While WebSockets remain on a shared application, add client reconnect backoff with full jitter and staggered `SIGTERM` socket draining before extracting the Realtime service.',
        ],
        scores: { devSpeed: 2, opsSimplicity: 3, scaling: 1, costEfficiency: 3, faultIsolation: 1 },
      },
      serverless: {
        verdict: 'risky',
        headline: 'Stateless short-lived functions do not fit 250,000 persistent low-latency WebSockets.',
        sixMonthsLater:
          'Serverless handled on-demand PNG and PDF exports without idle compute. Running multiplayer board state under 40 milliseconds and high-frequency cursor broadcasts through stateless FaaS added latency and steep per-message gateway fees.',
        whatWorked: [
          'Pay-per-use functions fit bursty PNG and PDF board exports.',
        ],
        whatHurt: [
          'Stateless functions were a poor fit for stateful, high-frequency WebSocket collaboration rooms.',
        ],
        scores: { devSpeed: 3, opsSimplicity: 3, scaling: 3, costEfficiency: 2, faultIsolation: 4 },
      },
      'event-driven': {
        verdict: 'viable',
        headline: 'Publish-subscribe fan-out connects WebSocket nodes, but squads still need isolated services.',
        sixMonthsLater:
          'Redis Pub/Sub and Kafka handled cross-server room synchronization and asynchronous activity feeds. Team autonomy, GPU AI isolation, and protecting live sockets from Billing deployments still required microservices.',
        whatWorked: [
          'Publish-subscribe messaging fanned out board edits across horizontally scaled WebSocket nodes.',
        ],
        whatHurt: [
          'Events alone did not provide polyglot GPU isolation or separate Billing and Realtime deployment lifecycles.',
        ],
        scores: { devSpeed: 3, opsSimplicity: 2, scaling: 5, costEfficiency: 3, faultIsolation: 4 },
      },
    },
  },
];
