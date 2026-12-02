import { useSearchParams } from 'react-router-dom';
import { DecisionSimulator } from '../components/DecisionSimulator';
import { COURSE_COUNTS } from '../data/courseMeta';
import type { ArchitectureId } from '../types/course';

interface SimulatorPageProps {
  completedChoices: Record<string, ArchitectureId>;
  bestFitCount: number;
  onRecordChoice: (scenarioId: string, chosen: ArchitectureId) => void;
}

export function SimulatorPage({
  completedChoices,
  bestFitCount,
  onRecordChoice,
}: SimulatorPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialScenarioId = searchParams.get('scenario');
  const attemptedCount = Object.keys(completedChoices).length;

  const handleScenarioChange = (scenarioId: string) => {
    if (!searchParams.has('scenario')) return;
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('scenario', scenarioId);
        return next;
      },
      { replace: true }
    );
  };

  return (
    <div className="space-y-6 sm:space-y-7">
      <header className="space-y-2 border-b border-stone-200 pb-5 dark:border-slate-700/80">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
          <span className="text-indigo-600 dark:text-indigo-400">Architect's Workbench</span>
          <span className="font-mono text-slate-500 dark:text-slate-400">
            {bestFitCount}/{COURSE_COUNTS.simulatorScenarios} optimal · {attemptedCount} simulated
          </span>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Architecture Decision Simulator
        </h1>
        <p className="text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-300">
          Read one company brief at a time, pick an architecture, and see what happens 6 months
          later.
        </p>
      </header>

      <DecisionSimulator
        completedChoices={completedChoices}
        onRecordChoice={onRecordChoice}
        initialScenarioId={initialScenarioId}
        onScenarioChange={handleScenarioChange}
      />
    </div>
  );
}
