import {
  ARCHITECTURE_META,
  ARCHITECTURE_META_BY_ID,
  COURSE_COUNTS,
  FOUNDATION_SECTIONS,
  FOUNDATION_SECTION_BY_ID,
  type FoundationSectionId,
} from '../data/courseMeta';
import type { ArchitectureId } from '../types/course';

export const SITE_ORIGIN = 'https://backend-architecture-course.web.app';
export const BASE_TITLE = 'Interactive Backend Architectures Course';

export interface RouteSeoMeta {
  path: string;
  title: string;
  description: string;
  canonicalUrl: string;
}

const FOUNDATION_DESCRIPTIONS: Record<FoundationSectionId, string> = {
  blocks: `Master ${COURSE_COUNTS.foundationBlocks} core backend building blocks: APIs, databases, caching, queues, reliability, auth, and safe deployments.`,
  labs: 'Run 3 interactive backend resilience labs covering cache hit rates, rate limiting, retries, and circuit breakers in your browser.',
  'languages-databases':
    'Compare backend languages and managed database services across popularity, maintainability, cold starts, latency, and cost.',
  glossary: `Browse ${COURSE_COUNTS.beginnerGlossary} essential backend architecture terms with plain-English explanations, usage notes, and code snippets.`,
};

export const PRERENDER_ROUTES: string[] = [
  '/',
  ...FOUNDATION_SECTIONS.map((s) => s.path),
  ...ARCHITECTURE_META.map((m) => `/modules/${m.id}`),
  '/compare',
  '/simulator',
  '/projects',
];

export function getRouteSeoMeta(pathname: string): RouteSeoMeta {
  const normalized = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;

  if (normalized === '/foundations') {
    return {
      path: '/foundations/blocks',
      title: `Foundations · ${BASE_TITLE}`,
      description: FOUNDATION_DESCRIPTIONS.blocks,
      canonicalUrl: `${SITE_ORIGIN}/foundations/blocks`,
    };
  }

  if (normalized.startsWith('/foundations/')) {
    const slug = normalized.replace('/foundations/', '') as FoundationSectionId;
    if (Object.hasOwn(FOUNDATION_SECTION_BY_ID, slug)) {
      const section = FOUNDATION_SECTION_BY_ID[slug];
      return {
        path: section.path,
        title: `${section.label} · Foundations · ${BASE_TITLE}`,
        description: FOUNDATION_DESCRIPTIONS[slug],
        canonicalUrl: `${SITE_ORIGIN}${section.path}`,
      };
    }
  }

  if (normalized.startsWith('/modules/')) {
    const slug = normalized.replace('/modules/', '') as ArchitectureId;
    if (Object.hasOwn(ARCHITECTURE_META_BY_ID, slug)) {
      const mod = ARCHITECTURE_META_BY_ID[slug];
      return {
        path: `/modules/${mod.id}`,
        title: `${mod.shortName} · ${BASE_TITLE}`,
        description: `${mod.name} (${mod.company} — ${mod.domain}): ${mod.tagline}`,
        canonicalUrl: `${SITE_ORIGIN}/modules/${mod.id}`,
      };
    }
  }

  if (normalized === '/compare') {
    return {
      path: '/compare',
      title: `Compare All 4 · ${BASE_TITLE}`,
      description:
        'Compare Modular Monolith, Microservices, Serverless, and Event-Driven architectures with a side-by-side matrix, Strangler Fig guide, sizing estimator, and ADR template.',
      canonicalUrl: `${SITE_ORIGIN}/compare`,
    };
  }

  if (normalized === '/simulator') {
    return {
      path: '/simulator',
      title: `Decision Simulator · ${BASE_TITLE}`,
      description: `Test your architectural judgment on ${COURSE_COUNTS.simulatorScenarios} real-world company briefs and see 6-month outcomes for each backend architecture.`,
      canonicalUrl: `${SITE_ORIGIN}/simulator`,
    };
  }

  if (normalized === '/projects') {
    return {
      path: '/projects',
      title: `Practice Projects · ${BASE_TITLE}`,
      description: `Build ${COURSE_COUNTS.practiceProjects} self-paced TypeScript backend architecture blueprints with milestones, folder layouts, and Markdown export.`,
      canonicalUrl: `${SITE_ORIGIN}/projects`,
    };
  }

  return {
    path: '/',
    title: BASE_TITLE,
    description:
      'A beginner-friendly interactive course for learning and choosing between Modular Monoliths, Microservices, Serverless, and Event-Driven backend architectures.',
    canonicalUrl: `${SITE_ORIGIN}/`,
  };
}
