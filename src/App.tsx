import { lazy, Suspense, useCallback, useEffect, useRef, type ComponentType } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { Layout } from './components/Layout';
import { TermDrawer } from './components/TermDrawer';
import { TermDrawerProvider, useTermDrawer } from './context/TermDrawerContext';
import { TERM_INDEX_BY_ID } from 'virtual:abbreviation-index';
import { useCourseProgress, type CourseProgressState } from './hooks/useCourseProgress';
import { useTheme } from './hooks/useTheme';
import { useReadingPrefs } from './hooks/useReadingPrefs';
import { clearPersistedUiState, readUiState, writeUiState } from './hooks/usePersistedState';
import {
  ARCHITECTURE_META_BY_ID,
  FOUNDATION_SECTION_BY_ID,
  type FoundationSectionId,
} from './data/courseMeta';
import {
  loadComparePage,
  loadFoundationsPage,
  loadHomePage,
  loadModulePage,
  loadProjectsPage,
  loadSimulatorPage,
} from './routes/prefetch';
import { getRouteSeoMeta } from './routes/seoMeta';
import type { ArchitectureId, CodeComparisonItem } from './types/course';

const LazyHomePage = lazy(() => loadHomePage().then((m) => ({ default: m.HomePage })));
const LazyFoundationsPage = lazy(() =>
  loadFoundationsPage().then((m) => ({ default: m.FoundationsPage }))
);
const LazyModulePage = lazy(() => loadModulePage().then((m) => ({ default: m.ModulePage })));
const LazyComparePage = lazy(() => loadComparePage().then((m) => ({ default: m.ComparePage })));
const LazySimulatorPage = lazy(() =>
  loadSimulatorPage().then((m) => ({ default: m.SimulatorPage }))
);
const LazyProjectsPage = lazy(() => loadProjectsPage().then((m) => ({ default: m.ProjectsPage })));

const VALID_STATIC_PATHS = new Set(['/', '/foundations', '/compare', '/simulator', '/projects']);

function isValidCoursePath(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (VALID_STATIC_PATHS.has(value)) return true;
  if (value.startsWith('/foundations/')) {
    const slug = value.replace('/foundations/', '') as FoundationSectionId;
    return Object.hasOwn(FOUNDATION_SECTION_BY_ID, slug);
  }
  if (value.startsWith('/modules/')) {
    const slug = value.replace('/modules/', '') as ArchitectureId;
    return Object.hasOwn(ARCHITECTURE_META_BY_ID, slug);
  }
  return false;
}

function RouteFallback() {
  return (
    <div
      className="space-y-6 py-4"
      role="status"
      aria-live="polite"
      aria-label="Loading section"
    >
      <div className="h-8 w-64 animate-pulse rounded-md bg-stone-200 dark:bg-slate-800" />
      <div className="h-4 w-96 max-w-full animate-pulse rounded-sm bg-stone-200/80 dark:bg-slate-800/80" />
      <div className="h-56 w-full animate-pulse rounded-lg border border-stone-200 bg-white dark:border-slate-700/80 dark:bg-[#162033]" />
    </div>
  );
}

function RouteMetadata() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const checkedInitialRestoreRef = useRef(false);
  const initialSearchRef = useRef(search);

  useEffect(() => {
    if (!checkedInitialRestoreRef.current) {
      checkedInitialRestoreRef.current = true;
      if (pathname === '/' && !initialSearchRef.current) {
        const savedPath = readUiState<string>('lastRoute', '/', isValidCoursePath);
        if (savedPath !== '/') {
          navigate(savedPath, { replace: true });
          return;
        }
      }
    }

    if (isValidCoursePath(pathname)) {
      writeUiState('lastRoute', pathname);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    const meta = getRouteSeoMeta(pathname);
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) {
      descEl.setAttribute('content', meta.description);
    }
  }, [pathname, navigate]);

  return null;
}

function TermDrawerUrlSync() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { activeTermMeta, openTerm, closeTerm } = useTermDrawer();

  const rawUrlTerm = searchParams.get('term');
  const urlTerm =
    rawUrlTerm && Object.hasOwn(TERM_INDEX_BY_ID, rawUrlTerm) && TERM_INDEX_BY_ID[rawUrlTerm].hasDrawer
      ? rawUrlTerm
      : null;
  const activeId = activeTermMeta?.id ?? null;

  const prevUrlTermRef = useRef<string | null | undefined>(undefined);
  const prevActiveIdRef = useRef<string | null>(null);

  useEffect(() => {
    const urlChanged = prevUrlTermRef.current !== urlTerm;
    const activeChanged = prevActiveIdRef.current !== activeId;
    prevUrlTermRef.current = urlTerm;
    prevActiveIdRef.current = activeId;

    if (urlChanged) {
      if (urlTerm && urlTerm !== activeId) {
        openTerm(urlTerm);
      } else if (!urlTerm && activeId) {
        closeTerm();
      }
      return;
    }

    if (activeChanged && activeId !== urlTerm) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (activeId) {
            next.set('term', activeId);
          } else {
            next.delete('term');
          }
          return next;
        },
        { replace: true }
      );
    }
  }, [urlTerm, activeId, openTerm, closeTerm, setSearchParams]);

  return null;
}

export interface PrerenderPages {
  HomePage: ComponentType<{ progress: CourseProgressState; overallPercent: number }>;
  FoundationsPage: ComponentType<{ isCompleted: boolean; onMarkComplete: () => void }>;
  ModulePage: ComponentType<{
    progress: CourseProgressState;
    onMarkSectionComplete: (sectionId: string) => void;
    onInspectComparison: (comparisonId: string) => void;
    onCompleteMiniCheck: (checkId: string) => void;
    onToggleMilestone: (milestoneId: string) => void;
    isPrerender?: boolean;
    codeComparisonComponent?: ComponentType<{
      item: CodeComparisonItem;
      onInspect?: (id: string) => void;
    }>;
  }>;
  ComparePage: ComponentType<{ isPrerender?: boolean }>;
  SimulatorPage: ComponentType<{
    completedChoices: Record<string, ArchitectureId>;
    bestFitCount: number;
    onRecordChoice: (scenarioId: string, chosen: ArchitectureId) => void;
  }>;
  ProjectsPage: ComponentType<{
    completedMilestones: string[];
    onToggleMilestone: (milestoneId: string) => void;
  }>;
  CodeComparison: ComponentType<{
    item: CodeComparisonItem;
    onInspect?: (id: string) => void;
  }>;
}

interface AppRoutesProps {
  isPrerender?: boolean;
  prerenderPages?: PrerenderPages;
}

export function AppRoutes({ isPrerender = false, prerenderPages }: AppRoutesProps = {}) {
  const {
    progress,
    overallPercent,
    bestFitSimCount,
    markSectionComplete,
    markComparisonInspected,
    markMiniCheckComplete,
    recordSimulatorAttempt,
    toggleProjectMilestone,
    resetProgress,
  } = useCourseProgress();

  const { theme, toggleTheme } = useTheme();
  const { prefs, toggleCalmMotion } = useReadingPrefs();

  const handleResetProgress = useCallback(() => {
    resetProgress();
    clearPersistedUiState();
  }, [resetProgress]);

  const handleMarkFoundationsComplete = useCallback(() => {
    markSectionComplete('foundations');
  }, [markSectionComplete]);

  const HomeComp = prerenderPages?.HomePage ?? LazyHomePage;
  const FoundationsComp = prerenderPages?.FoundationsPage ?? LazyFoundationsPage;
  const ModuleComp = prerenderPages?.ModulePage ?? LazyModulePage;
  const CompareComp = prerenderPages?.ComparePage ?? LazyComparePage;
  const SimulatorComp = prerenderPages?.SimulatorPage ?? LazySimulatorPage;
  const ProjectsComp = prerenderPages?.ProjectsPage ?? LazyProjectsPage;

  const routesTree = (
    <Routes>
      <Route
        path="/"
        element={<HomeComp progress={progress} overallPercent={overallPercent} />}
      />
      <Route path="/foundations" element={<Navigate to="/foundations/blocks" replace />} />
      <Route
        path="/foundations/:section"
        element={
          <FoundationsComp
            isCompleted={progress.completedSections.includes('foundations')}
            onMarkComplete={handleMarkFoundationsComplete}
          />
        }
      />
      <Route
        path="/modules/:slug"
        element={
          <ModuleComp
            progress={progress}
            onMarkSectionComplete={markSectionComplete}
            onInspectComparison={markComparisonInspected}
            onCompleteMiniCheck={markMiniCheckComplete}
            onToggleMilestone={toggleProjectMilestone}
            isPrerender={isPrerender}
            codeComparisonComponent={prerenderPages?.CodeComparison}
          />
        }
      />
      <Route path="/compare" element={<CompareComp isPrerender={isPrerender} />} />
      <Route
        path="/simulator"
        element={
          <SimulatorComp
            completedChoices={progress.simulatorChoices}
            bestFitCount={bestFitSimCount}
            onRecordChoice={recordSimulatorAttempt}
          />
        }
      />
      <Route
        path="/projects"
        element={
          <ProjectsComp
            completedMilestones={progress.completedMilestones}
            onToggleMilestone={toggleProjectMilestone}
          />
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );

  return (
    <TermDrawerProvider>
      <Layout
        progress={progress}
        overallPercent={overallPercent}
        theme={theme}
        readingPrefs={prefs}
        onToggleTheme={toggleTheme}
        onToggleCalmMotion={toggleCalmMotion}
        onResetProgress={handleResetProgress}
      >
        {!isPrerender && <RouteMetadata />}
        {!isPrerender && <TermDrawerUrlSync />}
        {prerenderPages ? (
          routesTree
        ) : (
          <Suspense fallback={<RouteFallback />}>{routesTree}</Suspense>
        )}
      </Layout>
      <TermDrawer />
    </TermDrawerProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
