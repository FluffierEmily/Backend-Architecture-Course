import { memo, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Compass,
  FolderGit2,
  Home,
  Layers,
  Menu,
  Moon,
  PauseCircle,
  PlayCircle,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import {
  ARCHITECTURE_META,
  COURSE_COUNTS,
  FOUNDATION_SECTIONS,
  MODULE_STEPS,
  type ModuleStepId,
} from '../data/courseMeta';
import { prefetchCodeComparison, prefetchRoute } from '../routes/prefetch';
import { ArchitectureIcon, ARCHITECTURE_VISUALS } from './ArchitectureIcon';
import type { CourseProgressState } from '../hooks/useCourseProgress';
import { readUiState } from '../hooks/usePersistedState';
import type { ThemeMode } from '../hooks/useTheme';
import type { ReadingPrefs } from '../hooks/useReadingPrefs';
import { useSwipeNavigation } from '../hooks/useSwipeNavigation';

interface LayoutProps {
  children: ReactNode;
  progress: CourseProgressState;
  overallPercent: number;
  theme: ThemeMode;
  readingPrefs: ReadingPrefs;
  onToggleTheme: () => void;
  onToggleCalmMotion: () => void;
  onResetProgress: () => void;
}

const AUTO_HIDE_DELAY_MS = 200;

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `group flex items-center justify-between gap-2.5 rounded-r-md border-l-2 px-3 py-2 text-sm transition ${
    isActive
      ? 'border-indigo-600 bg-indigo-500/[0.08] font-semibold text-indigo-700 dark:border-indigo-400 dark:bg-indigo-400/[0.12] dark:text-indigo-200'
      : 'border-transparent font-medium text-slate-600 hover:bg-stone-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white'
  }`;

const parentNavLinkClass = ({ isActive }: { isActive: boolean }) =>
  `group flex items-center justify-between gap-2.5 rounded-r-md border-l-2 border-transparent px-3 py-2 text-sm transition ${
    isActive
      ? 'font-semibold text-slate-900 hover:bg-stone-100/70 dark:text-white dark:hover:bg-slate-800/50'
      : 'font-medium text-slate-600 hover:bg-stone-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white'
  }`;

const subNavLinkClass = ({ isActive }: { isActive: boolean }) =>
  `-ml-px flex items-center justify-between gap-2 rounded-r-md border-l-2 py-1.5 pl-4 pr-3 text-[13px] transition ${
    isActive
      ? 'border-indigo-600 bg-indigo-500/[0.08] font-semibold text-indigo-700 dark:border-indigo-400 dark:bg-indigo-400/[0.12] dark:text-indigo-200'
      : 'border-transparent font-medium text-slate-500 hover:border-stone-300 hover:bg-stone-100/60 hover:text-slate-900 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:bg-slate-800/40 dark:hover:text-slate-200'
  }`;

const navIconClass = (isActive: boolean) =>
  `h-4 w-4 shrink-0 transition-colors ${
    isActive
      ? 'text-indigo-600 dark:text-indigo-400'
      : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'
  }`;

interface CourseSidebarProps {
  sidebarOpen: boolean;
  confirmReset: boolean;
  completedSections: string[];
  simulatorAttemptCount: number;
  overallPercent: number;
  theme: ThemeMode;
  calmMotion: boolean;
  onCancelScheduledClose: () => void;
  onScheduleClose: () => void;
  onCloseNow: () => void;
  onToggleTheme: () => void;
  onToggleCalmMotion: () => void;
  onResetProgress: () => void;
  onSetConfirmReset: (value: boolean) => void;
}

const isModuleStepIndex = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < MODULE_STEPS.length;

function getActiveModuleStepId(modId: string, search: string): ModuleStepId {
  const param = new URLSearchParams(search).get('step');
  if (param && MODULE_STEPS.some((step) => step.id === param)) {
    return param as ModuleStepId;
  }
  const savedIdx = readUiState<number>(`module.${modId}.stepIdx`, 0, isModuleStepIndex);
  return MODULE_STEPS[savedIdx]?.id ?? 'story';
}

const CourseSidebar = memo(function CourseSidebar({
  sidebarOpen,
  confirmReset,
  completedSections,
  simulatorAttemptCount,
  overallPercent,
  theme,
  calmMotion,
  onCancelScheduledClose,
  onScheduleClose,
  onCloseNow,
  onToggleTheme,
  onToggleCalmMotion,
  onResetProgress,
  onSetConfirmReset,
}: CourseSidebarProps) {
  const location = useLocation();
  const sidebarSwipeHandlers = useSwipeNavigation({
    onSwipeLeft: onCloseNow,
    enabled: sidebarOpen,
    edgeExclusionPx: 0,
  });

  return (
    <aside
      aria-label="Course sidebar"
      aria-hidden={!sidebarOpen}
      onMouseEnter={onCancelScheduledClose}
      onMouseLeave={onScheduleClose}
      {...sidebarSwipeHandlers}
      className={`fixed inset-y-0 left-0 z-50 h-dvh w-[min(19rem,86vw)] border-r border-stone-200 bg-white shadow-xl will-change-transform transition-[translate,transform,opacity,visibility] duration-300 ease-in-out motion-reduce:transition-none sm:w-72 dark:border-slate-800 dark:bg-[#0c1322] ${
        sidebarOpen
          ? 'visible translate-x-0 opacity-100'
          : 'invisible pointer-events-none -translate-x-full opacity-0'
      }`}
    >
      <div className="flex h-full flex-col">
        {/* Brand */}
        <div className="flex items-center justify-between border-b border-stone-200 px-4 py-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-5 sm:py-5 dark:border-slate-800">
          <Link
            to="/"
            onClick={onCloseNow}
            onMouseEnter={() => prefetchRoute('/')}
            onFocus={() => prefetchRoute('/')}
            className="flex min-w-0 items-center gap-3"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-indigo-600 text-white shadow-xs">
              <Layers className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold leading-tight text-slate-900 dark:text-white">
                Backend Architectures
              </p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Interactive Course
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onCloseNow}
            aria-label="Close navigation menu"
            className="rounded-sm p-2 text-slate-500 hover:bg-stone-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Progress Meter */}
        <div className="border-b border-stone-200 px-5 py-4 dark:border-slate-800">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-600 dark:text-slate-300">
              Course Progress
            </span>
            <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
              {overallPercent}%
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-xs bg-stone-200 dark:bg-slate-800">
            <div
              className="h-full rounded-xs bg-indigo-500 transition-all duration-500"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>

        {/* Navigation */}
        <nav
          className="flex-1 space-y-6 overflow-y-auto px-3 py-5"
          aria-label="Course navigation"
        >
          <div className="space-y-0.5">
            <NavLink
              to="/"
              end
              className={navLinkClass}
              onClick={onCloseNow}
              onMouseEnter={() => prefetchRoute('/')}
              onFocus={() => prefetchRoute('/')}
            >
              {({ isActive }) => (
                <span className="flex items-center gap-2.5">
                  <Home className={navIconClass(isActive)} />
                  Overview
                </span>
              )}
            </NavLink>
            <div>
              <NavLink
                to="/foundations"
                className={parentNavLinkClass}
                onClick={onCloseNow}
                onMouseEnter={() => prefetchRoute('/foundations')}
                onFocus={() => prefetchRoute('/foundations')}
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-2.5">
                      <BookOpen className={navIconClass(isActive)} />
                      0. Foundations
                    </span>
                    {completedSections.includes('foundations') && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    )}
                  </>
                )}
              </NavLink>

              <div
                role="group"
                aria-label="Foundations sections"
                className="mt-0.5 ml-[22px] space-y-0.5 border-l border-stone-200/90 dark:border-slate-800"
              >
                {FOUNDATION_SECTIONS.map((section) => (
                  <NavLink
                    key={section.id}
                    to={section.path}
                    className={subNavLinkClass}
                    onClick={onCloseNow}
                    onMouseEnter={() => prefetchRoute(section.path)}
                    onFocus={() => prefetchRoute(section.path)}
                  >
                    <span className="truncate">{section.numberedLabel}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          </div>

          <div>
            <p className="mb-1.5 px-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Architectures
            </p>
            <div className="space-y-0.5">
              {ARCHITECTURE_META.map((mod) => {
                const modPath = `/modules/${mod.id}`;
                const isActiveModule = location.pathname === modPath;
                const activeStepId = isActiveModule
                  ? getActiveModuleStepId(mod.id, location.search)
                  : null;
                return (
                  <div key={mod.id}>
                    <NavLink
                      to={modPath}
                      className={isActiveModule ? parentNavLinkClass : navLinkClass}
                      onClick={onCloseNow}
                      onMouseEnter={() => prefetchRoute(modPath)}
                      onFocus={() => prefetchRoute(modPath)}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <ArchitectureIcon
                          architectureId={mod.id}
                          className={`h-4 w-4 shrink-0 ${ARCHITECTURE_VISUALS[mod.id].iconColor}`}
                        />
                        <span className="truncate">
                          {mod.order}. {mod.shortName}
                        </span>
                      </span>
                      {completedSections.includes(mod.id) && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                    </NavLink>

                    {isActiveModule && (
                      <div
                        role="group"
                        aria-label={`${mod.shortName} sections`}
                        className="mt-0.5 ml-[22px] space-y-0.5 border-l border-stone-200/90 dark:border-slate-800"
                      >
                        {MODULE_STEPS.map((step) => {
                          const stepPath = `${modPath}?step=${step.id}`;
                          const isActiveStep = activeStepId === step.id;
                          return (
                            <Link
                              key={step.id}
                              to={stepPath}
                              aria-current={isActiveStep ? 'page' : undefined}
                              className={subNavLinkClass({ isActive: isActiveStep })}
                              onClick={onCloseNow}
                              onMouseEnter={() => {
                                prefetchRoute(modPath);
                                if (step.id === 'code') prefetchCodeComparison();
                              }}
                              onFocus={() => {
                                prefetchRoute(modPath);
                                if (step.id === 'code') prefetchCodeComparison();
                              }}
                            >
                              <span className="truncate">{step.numberedLabel}</span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-1.5 px-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Practice &amp; Decide
            </p>
            <div className="space-y-0.5">
              <NavLink
                to="/compare"
                className={navLinkClass}
                onClick={onCloseNow}
                onMouseEnter={() => prefetchRoute('/compare')}
                onFocus={() => prefetchRoute('/compare')}
              >
                {({ isActive }) => (
                  <span className="flex items-center gap-2.5">
                    <SlidersHorizontal className={navIconClass(isActive)} />
                    Compare All 4
                  </span>
                )}
              </NavLink>
              <NavLink
                to="/simulator"
                className={navLinkClass}
                onClick={onCloseNow}
                onMouseEnter={() => prefetchRoute('/simulator')}
                onFocus={() => prefetchRoute('/simulator')}
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-2.5">
                      <Compass className={navIconClass(isActive)} />
                      Decision Simulator
                    </span>
                    <span className="rounded-sm bg-indigo-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300">
                      {simulatorAttemptCount}/{COURSE_COUNTS.simulatorScenarios}
                    </span>
                  </>
                )}
              </NavLink>
              <NavLink
                to="/projects"
                className={navLinkClass}
                onClick={onCloseNow}
                onMouseEnter={() => prefetchRoute('/projects')}
                onFocus={() => prefetchRoute('/projects')}
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-2.5">
                      <FolderGit2 className={navIconClass(isActive)} />
                      Practice Projects
                    </span>
                    <span className="rounded-sm bg-stone-200/80 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {COURSE_COUNTS.practiceProjects}
                    </span>
                  </>
                )}
              </NavLink>
            </div>
          </div>
        </nav>

        {/* Compact Reading Comfort & Theme Footer */}
        <div className="space-y-2 border-t border-stone-200 px-3.5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] dark:border-slate-800/90">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={onToggleCalmMotion}
              aria-pressed={calmMotion}
              title="Pause animated flow lines and transitions"
              className={`flex items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-semibold transition ${
                calmMotion
                  ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-700 dark:text-emerald-200'
                  : 'border-stone-200 bg-stone-50 text-slate-700 hover:bg-stone-100 dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {calmMotion ? (
                <PauseCircle className="h-3.5 w-3.5" />
              ) : (
                <PlayCircle className="h-3.5 w-3.5" />
              )}
              <span>Calm Motion</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Switch to Warm Light Mode' : 'Switch to Calm Dark Mode'}
              className="flex items-center justify-center gap-1.5 rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-stone-100 dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-indigo-500" />
              )}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
          </div>

          {confirmReset ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  onSetConfirmReset(false);
                }}
                className="flex-1 rounded-sm bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-rose-500"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => onSetConfirmReset(false)}
                className="rounded-sm border border-stone-300 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onSetConfirmReset(true)}
              className="flex w-full items-center justify-center gap-1.5 rounded-sm py-1 text-[11px] font-medium text-slate-500 transition hover:bg-stone-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-slate-200"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Progress
            </button>
          )}
        </div>
      </div>
    </aside>
  );
});

export function Layout({
  children,
  progress,
  overallPercent,
  theme,
  readingPrefs,
  onToggleTheme,
  onToggleCalmMotion,
  onResetProgress,
}: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  const { calmMotion } = readingPrefs;
  const simulatorAttemptCount = Object.keys(progress.simulatorChoices).length;

  const cancelScheduledClose = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openSidebar = useCallback(() => {
    cancelScheduledClose();
    setSidebarOpen(true);
  }, [cancelScheduledClose]);

  const closeSidebarNow = useCallback(() => {
    cancelScheduledClose();
    setSidebarOpen(false);
    setConfirmReset(false);
  }, [cancelScheduledClose]);

  const scheduleClose = useCallback(() => {
    cancelScheduledClose();
    closeTimerRef.current = window.setTimeout(() => {
      setSidebarOpen(false);
      setConfirmReset(false);
      closeTimerRef.current = null;
    }, AUTO_HIDE_DELAY_MS);
  }, [cancelScheduledClose]);

  useEffect(() => {
    return () => cancelScheduledClose();
  }, [cancelScheduledClose]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeSidebarNow();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [sidebarOpen, closeSidebarNow]);

  const backdropSwipeHandlers = useSwipeNavigation({
    onSwipeLeft: closeSidebarNow,
    enabled: sidebarOpen,
    edgeExclusionPx: 0,
  });

  return (
    <div className="min-h-dvh bg-[#faf9f6] text-slate-900 dark:bg-[#0f172a] dark:text-slate-100">
      {/* Full-Height Clickable & Hoverable Left Edge Area (Desktop Only) */}
      <button
        type="button"
        onMouseEnter={openSidebar}
        onClick={openSidebar}
        aria-label="Open navigation sidebar"
        aria-expanded={sidebarOpen}
        title="Hover or click to open navigation"
        className="group fixed inset-y-0 left-0 z-30 hidden w-7 cursor-pointer items-center justify-center border-r border-stone-200/80 bg-stone-100/50 transition-all duration-150 hover:w-8 hover:border-indigo-400/50 hover:bg-indigo-500/[0.08] focus-visible:w-8 lg:flex dark:border-slate-800/90 dark:bg-[#0c1322]/60 dark:hover:border-indigo-400/40 dark:hover:bg-indigo-500/[0.12]"
      >
        <span className="flex h-14 w-4 items-center justify-center rounded-sm bg-stone-200/80 text-slate-500 transition group-hover:bg-indigo-600 group-hover:text-white dark:bg-slate-800 dark:text-slate-400 dark:group-hover:bg-indigo-500 dark:group-hover:text-white">
          <ChevronRight className="h-3.5 w-3.5" />
        </span>
      </button>

      {/* Mobile & Tablet Top Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-stone-200 bg-[#faf9f6]/95 px-3.5 pb-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] backdrop-blur sm:px-6 lg:hidden dark:border-slate-800 dark:bg-[#0f172a]/95">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={openSidebar}
            aria-label="Open navigation menu"
            className="inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center gap-2 rounded-md border border-stone-200 bg-white px-2.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-stone-50 sm:px-3 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Menu className="h-4 w-4" />
            <span className="hidden sm:inline">Menu</span>
          </button>
          <Link
            to="/"
            onMouseEnter={() => prefetchRoute('/')}
            onFocus={() => prefetchRoute('/')}
            className="truncate text-sm font-extrabold text-slate-900 dark:text-white"
          >
            Backend Architectures
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={openSidebar}
            aria-label={`Course progress ${overallPercent}%`}
            className="rounded-sm bg-indigo-500/15 px-2.5 py-1 font-mono text-[11px] font-bold text-indigo-700 dark:text-indigo-300"
          >
            {overallPercent}%
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            className="flex min-h-10 min-w-10 items-center justify-center rounded-md border border-stone-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-500" />
            )}
          </button>
        </div>
      </header>

      {/* Backdrop when Sidebar is Open */}
      <div
        aria-hidden="true"
        onClick={closeSidebarNow}
        {...backdropSwipeHandlers}
        className={`fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-[1px] transition-[opacity,visibility] duration-300 ease-in-out motion-reduce:transition-none ${
          sidebarOpen ? 'visible opacity-100' : 'invisible pointer-events-none opacity-0'
        }`}
      />

      {/* Auto-Hiding Overlay Sidebar */}
      <CourseSidebar
        sidebarOpen={sidebarOpen}
        confirmReset={confirmReset}
        completedSections={progress.completedSections}
        simulatorAttemptCount={simulatorAttemptCount}
        overallPercent={overallPercent}
        theme={theme}
        calmMotion={calmMotion}
        onCancelScheduledClose={cancelScheduledClose}
        onScheduleClose={scheduleClose}
        onCloseNow={closeSidebarNow}
        onToggleTheme={onToggleTheme}
        onToggleCalmMotion={onToggleCalmMotion}
        onResetProgress={onResetProgress}
        onSetConfirmReset={setConfirmReset}
      />

      {/* Main Content with Generous Breathing Room */}
      <main className="lg:pl-7">
        <div className="mx-auto max-w-4xl px-4 py-6 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-8 lg:px-10 lg:py-10">
          {children}
        </div>
      </main>
    </div>
  );
}
