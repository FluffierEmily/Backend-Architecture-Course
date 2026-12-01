import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppRoutes, type PrerenderPages } from './App';
import { HomePage } from './pages/HomePage';
import { FoundationsPage } from './pages/FoundationsPage';
import { ModulePage } from './pages/ModulePage';
import { ComparePage } from './pages/ComparePage';
import { SimulatorPage } from './pages/SimulatorPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { CodeComparison } from './components/CodeComparison';
import { ARCHITECTURE_MODULES } from './data/architectures';
import { seedArchitectureModule } from './data/architectures/loaders';
import { getRouteSeoMeta, PRERENDER_ROUTES, SITE_ORIGIN, type RouteSeoMeta } from './routes/seoMeta';

// Seed all 4 architecture modules once so ModulePage renders synchronously during SSR
for (const mod of ARCHITECTURE_MODULES) {
  seedArchitectureModule(mod);
}

const PRERENDER_PAGES: PrerenderPages = {
  HomePage,
  FoundationsPage,
  ModulePage,
  ComparePage,
  SimulatorPage,
  ProjectsPage,
  CodeComparison,
};

export { PRERENDER_ROUTES, SITE_ORIGIN };

export function renderRoute(pathname: string): { html: string; meta: RouteSeoMeta } {
  const html = renderToString(
    <StaticRouter location={pathname}>
      <AppRoutes isPrerender prerenderPages={PRERENDER_PAGES} />
    </StaticRouter>
  );

  return {
    html,
    meta: getRouteSeoMeta(pathname),
  };
}
