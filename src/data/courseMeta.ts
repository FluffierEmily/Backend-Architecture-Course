import type { ArchitectureId } from '../types/course';

export interface ArchitectureMeta {
  id: ArchitectureId;
  order: number;
  name: string;
  shortName: string;
  tagline: string;
  company: string;
  domain: string;
  codeComparisonsCount: number;
  practiceProjectsCount: number;
}

export const ARCHITECTURE_META: ArchitectureMeta[] = [
  {
    id: 'modular-monolith',
    order: 1,
    name: 'Modular Monolith',
    shortName: 'Modular Monolith',
    tagline: 'One deployable backend divided into independent business modules with explicit boundaries.',
    company: 'PulseBoard',
    domain: 'B2B Team Project Management SaaS',
    codeComparisonsCount: 4,
    practiceProjectsCount: 2,
  },
  {
    id: 'microservices',
    order: 2,
    name: 'Microservices',
    shortName: 'Microservices',
    tagline: 'Independently deployable services where each service owns one business capability and its own database.',
    company: 'StreamFlix',
    domain: 'Global Video Streaming Platform',
    codeComparisonsCount: 4,
    practiceProjectsCount: 2,
  },
  {
    id: 'serverless',
    order: 3,
    name: 'Serverless',
    shortName: 'Serverless',
    tagline: 'Pay-per-execution functions that scale from zero to thousands of concurrent runs during traffic spikes.',
    company: 'SnapResize',
    domain: 'On-Demand Image & Document Processing Pipeline',
    codeComparisonsCount: 3,
    practiceProjectsCount: 2,
  },
  {
    id: 'event-driven',
    order: 4,
    name: 'Event-Driven Architecture (EDA)',
    shortName: 'Event-Driven',
    tagline: 'Producers publish immutable facts about what happened, and independent consumers react asynchronously.',
    company: 'SwiftRide',
    domain: 'Real-Time Ride-Hailing & Dispatch Platform',
    codeComparisonsCount: 4,
    practiceProjectsCount: 2,
  },
];

export const ARCHITECTURE_META_BY_ID: Record<ArchitectureId, ArchitectureMeta> = {
  'modular-monolith': ARCHITECTURE_META[0],
  microservices: ARCHITECTURE_META[1],
  serverless: ARCHITECTURE_META[2],
  'event-driven': ARCHITECTURE_META[3],
};

export interface SimulatorScenarioMeta {
  id: string;
  bestFit: ArchitectureId;
}

export const SIMULATOR_SCENARIO_META: SimulatorScenarioMeta[] = [
  { id: 'sim-clinic-saas', bestFit: 'modular-monolith' },
  { id: 'sim-global-marketplace', bestFit: 'microservices' },
  { id: 'sim-invoice-ocr', bestFit: 'serverless' },
  { id: 'sim-food-delivery', bestFit: 'event-driven' },
  { id: 'sim-hr-payroll', bestFit: 'modular-monolith' },
  { id: 'sim-webhook-enrichment', bestFit: 'serverless' },
  { id: 'sim-iot-telemetry', bestFit: 'event-driven' },
  { id: 'sim-fintech-platform', bestFit: 'microservices' },
  { id: 'sim-evolve-pdf-monolith', bestFit: 'serverless' },
  { id: 'sim-evolve-order-webhooks', bestFit: 'event-driven' },
  { id: 'sim-ai-doc-assistant', bestFit: 'event-driven' },
  { id: 'sim-multitenant-saas', bestFit: 'modular-monolith' },
  { id: 'sim-realtime-collab', bestFit: 'microservices' },
];

export const FOUNDATION_SECTIONS = [
  {
    id: 'blocks',
    path: '/foundations/blocks',
    label: 'Building Blocks',
    numberedLabel: '1. Building Blocks',
  },
  {
    id: 'labs',
    path: '/foundations/labs',
    label: 'Interactive Labs',
    numberedLabel: '2. Interactive Labs',
  },
  {
    id: 'languages-databases',
    path: '/foundations/languages-databases',
    label: 'Languages & Databases',
    numberedLabel: '3. Languages & Databases',
  },
  {
    id: 'glossary',
    path: '/foundations/glossary',
    label: 'Quick Glossary',
    numberedLabel: '4. Quick Glossary',
  },
] as const;

export type FoundationSectionId = (typeof FOUNDATION_SECTIONS)[number]['id'];

export const FOUNDATION_SECTION_BY_ID: Record<
  FoundationSectionId,
  (typeof FOUNDATION_SECTIONS)[number]
> = {
  blocks: FOUNDATION_SECTIONS[0],
  labs: FOUNDATION_SECTIONS[1],
  'languages-databases': FOUNDATION_SECTIONS[2],
  glossary: FOUNDATION_SECTIONS[3],
};

export const MODULE_STEPS = [
  {
    id: 'story',
    label: 'Story',
    numberedLabel: '1. Story',
    fullLabel: 'Overview & Real-World Story',
  },
  {
    id: 'diagram',
    label: 'Visual Flow',
    numberedLabel: '2. Visual Flow',
    fullLabel: 'Interactive Flow & Mental Models',
  },
  {
    id: 'code',
    label: 'Code',
    numberedLabel: '3. Code',
    fullLabel: 'Problematic vs. Refactored Examples',
  },
  {
    id: 'practices',
    label: "Dos & Don'ts",
    numberedLabel: "4. Dos & Don'ts",
    fullLabel: 'Best Practices & Pitfalls',
  },
  {
    id: 'checks',
    label: 'Quick Check',
    numberedLabel: '5. Quick Check',
    fullLabel: 'Test Your Intuition',
  },
  {
    id: 'projects',
    label: 'Projects',
    numberedLabel: '6. Projects',
    fullLabel: 'Self-Paced Practice Projects',
  },
] as const;

export type ModuleStepId = (typeof MODULE_STEPS)[number]['id'];

export const COURSE_COUNTS = {
  foundationBlocks: 18,
  beginnerGlossary: 34,
  practiceProjects: 9,
  simulatorScenarios: SIMULATOR_SCENARIO_META.length,
} as const;
