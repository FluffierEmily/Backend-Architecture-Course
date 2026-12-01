import { ARCHITECTURE_META_BY_ID } from '../data/courseMeta';
import { loadArchitectureModule } from '../data/architectures/loaders';
import type { ArchitectureId } from '../types/course';

export const loadHomePage = () => import('../pages/HomePage');
export const loadFoundationsPage = () => import('../pages/FoundationsPage');
export const loadModulePage = () => import('../pages/ModulePage');
export const loadComparePage = () => import('../pages/ComparePage');
export const loadSimulatorPage = () => import('../pages/SimulatorPage');
export const loadProjectsPage = () => import('../pages/ProjectsPage');
export const loadCodeComparison = () => import('../components/CodeComparison');

const prefetchedKeys = new Set<string>();

function runOnce(key: string, loader: () => Promise<unknown>): Promise<unknown> {
  if (prefetchedKeys.has(key)) return Promise.resolve();
  prefetchedKeys.add(key);
  return loader().catch(() => {
    prefetchedKeys.delete(key);
  });
}

function getModuleSlug(pathname: string): ArchitectureId | null {
  if (!pathname.startsWith('/modules/')) return null;
  const slug = pathname.replace('/modules/', '').split('/')[0] as ArchitectureId;
  return Object.hasOwn(ARCHITECTURE_META_BY_ID, slug) ? slug : null;
}

export function prefetchRoute(pathname: string): void {
  if (pathname === '/') {
    void runOnce('home', loadHomePage);
  } else if (pathname === '/foundations' || pathname.startsWith('/foundations/')) {
    void runOnce('foundations', loadFoundationsPage);
  } else if (pathname.startsWith('/modules/')) {
    void runOnce('module', loadModulePage);
    const slug = getModuleSlug(pathname);
    if (slug) {
      void runOnce(`module-data:${slug}`, () => loadArchitectureModule(slug));
    }
  } else if (pathname === '/compare') {
    void runOnce('compare', loadComparePage);
  } else if (pathname === '/simulator') {
    void runOnce('simulator', loadSimulatorPage);
  } else if (pathname === '/projects') {
    void runOnce('projects', loadProjectsPage);
  }
}

export async function prefetchInitialRoute(pathname: string): Promise<void> {
  if (pathname === '/') {
    await runOnce('home', loadHomePage);
  } else if (pathname === '/foundations' || pathname.startsWith('/foundations/')) {
    await runOnce('foundations', loadFoundationsPage);
  } else if (pathname.startsWith('/modules/')) {
    const slug = getModuleSlug(pathname);
    await Promise.all([
      runOnce('module', loadModulePage),
      slug ? runOnce(`module-data:${slug}`, () => loadArchitectureModule(slug)) : Promise.resolve(),
    ]);
  } else if (pathname === '/compare') {
    await runOnce('compare', loadComparePage);
  } else if (pathname === '/simulator') {
    await runOnce('simulator', loadSimulatorPage);
  } else if (pathname === '/projects') {
    await runOnce('projects', loadProjectsPage);
  }
}

export function prefetchCodeComparison(): void {
  void runOnce('code-comparison', loadCodeComparison);
}
