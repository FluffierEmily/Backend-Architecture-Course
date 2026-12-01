import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { TERM_INDEX_BY_ID, type TermIndexEntry } from 'virtual:abbreviation-index';
import type { AbbreviationEntry } from '../data/abbreviations';

let cachedDetailsById: Record<string, AbbreviationEntry> | null = null;
let pendingDetailsLoad: Promise<Record<string, AbbreviationEntry>> | null = null;

export function loadTermDetails(): Promise<Record<string, AbbreviationEntry>> {
  if (cachedDetailsById) {
    return Promise.resolve(cachedDetailsById);
  }
  if (!pendingDetailsLoad) {
    pendingDetailsLoad = import('../data/abbreviations')
      .then((mod) => {
        cachedDetailsById = mod.ABBREVIATION_BY_ID;
        return cachedDetailsById;
      })
      .catch((err) => {
        pendingDetailsLoad = null;
        throw err;
      });
  }
  return pendingDetailsLoad;
}

export function prefetchTermDetails(): void {
  if (cachedDetailsById) return;
  void loadTermDetails().catch(() => {});
}

interface TermDrawerContextValue {
  activeTermMeta: TermIndexEntry | null;
  previousTermMeta: TermIndexEntry | null;
  activeTerm: AbbreviationEntry | null;
  isLoadingTerm: boolean;
  openTerm: (termId: string) => void;
  goBack: () => void;
  closeTerm: () => void;
}

const NOOP_CONTEXT: TermDrawerContextValue = {
  activeTermMeta: null,
  previousTermMeta: null,
  activeTerm: null,
  isLoadingTerm: false,
  openTerm: () => {},
  goBack: () => {},
  closeTerm: () => {},
};

const TermDrawerContext = createContext<TermDrawerContextValue>(NOOP_CONTEXT);

export function TermDrawerProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<string[]>([]);
  const [detailsById, setDetailsById] = useState<Record<string, AbbreviationEntry> | null>(
    () => cachedDetailsById
  );

  const activeId = history.length > 0 ? history[history.length - 1] : null;
  const prevId = history.length > 1 ? history[history.length - 2] : null;

  const activeTermMeta = activeId ? (TERM_INDEX_BY_ID[activeId] ?? null) : null;
  const previousTermMeta = prevId ? (TERM_INDEX_BY_ID[prevId] ?? null) : null;

  const activeTerm = activeId && detailsById ? (detailsById[activeId] ?? null) : null;
  const isLoadingTerm = Boolean(activeTermMeta && !activeTerm);

  useEffect(() => {
    if (!activeId || detailsById) return;
    let cancelled = false;
    void loadTermDetails()
      .then((loaded) => {
        if (!cancelled) {
          setDetailsById(loaded);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeId, detailsById]);

  const openTerm = useCallback((termId: string) => {
    const meta = TERM_INDEX_BY_ID[termId];
    if (!meta?.hasDrawer) return;
    prefetchTermDetails();
    setHistory((prev) => {
      if (prev[prev.length - 1] === termId) return prev;
      return [...prev.slice(-9), termId];
    });
  }, []);

  const goBack = useCallback(() => {
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  const closeTerm = useCallback(() => {
    setHistory([]);
  }, []);

  useEffect(() => {
    if (!activeTermMeta) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeTerm();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTermMeta, closeTerm]);

  const value = useMemo<TermDrawerContextValue>(
    () => ({
      activeTermMeta,
      previousTermMeta,
      activeTerm,
      isLoadingTerm,
      openTerm,
      goBack,
      closeTerm,
    }),
    [activeTermMeta, previousTermMeta, activeTerm, isLoadingTerm, openTerm, goBack, closeTerm]
  );

  return <TermDrawerContext.Provider value={value}>{children}</TermDrawerContext.Provider>;
}

export function useTermDrawer(): TermDrawerContextValue {
  return useContext(TermDrawerContext);
}
