import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CodeComparison } from '../components/CodeComparison';
import { ARCHITECTURE_BY_ID } from '../data';
import { clearPersistedUiState } from '../hooks/usePersistedState';

function byRenderedText(rawText: string) {
  const expected = rawText.replace(/`/g, '');
  return (_content: string, element: Element | null) => {
    if (!element || element.textContent !== expected) return false;
    return Array.from(element.children).every((child) => child.textContent !== expected);
  };
}

describe('CodeComparison', () => {
  const sampleItem = ARCHITECTURE_BY_ID['modular-monolith'].codeComparisons[0];

  beforeEach(() => {
    clearPersistedUiState();
    window.localStorage.clear();
  });

  it('starts in quiz mode by default with zero active tooltips, hidden Refactored code, and no mode/focus buttons', () => {
    render(<CodeComparison item={sampleItem} />);

    expect(screen.getByText(byRenderedText(sampleItem.title))).toBeInTheDocument();
    expect(screen.getByText(sampleItem.problemTitle)).toBeInTheDocument();
    expect(screen.queryByText(sampleItem.refactoredTitle)).not.toBeInTheDocument();
    expect(screen.getByText(/Spotted 0 of 2/i)).toBeInTheDocument();

    expect(screen.queryByRole('button', { name: /quiz me first/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /exit quiz mode/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /reveal refactored code/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('tablist', { name: /code highlights/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /previous highlight/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /next highlight/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^both$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^problematic$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^refactored$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /view all explainers/i })).not.toBeInTheDocument();

    expect(screen.queryByRole('note')).not.toBeInTheDocument();
    for (const ann of sampleItem.annotations) {
      expect(screen.queryByText(byRenderedText(ann.problemExplanation))).not.toBeInTheDocument();
      expect(screen.queryByText(byRenderedText(ann.refactoredExplanation))).not.toBeInTheDocument();
    }
  });

  it('reveals Refactored code once all problematic lines are spotted and toggles inline tooltips on click', () => {
    const onInspect = vi.fn();
    render(<CodeComparison item={sampleItem} onInspect={onInspect} />);

    // Clicking a safe line shows a hint without opening a tooltip or revealing Refactored
    fireEvent.click(screen.getByTitle('Check line 1'));
    expect(screen.getByText(/Line 1 looks safe/i)).toBeInTheDocument();
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
    expect(screen.queryByText(sampleItem.refactoredTitle)).not.toBeInTheDocument();

    // Spot the first pitfall -> opens inline comment, Refactored stays hidden
    const firstRiskyLine = sampleItem.annotations[0].problemLines[0];
    fireEvent.click(screen.getByTitle(`Check line ${firstRiskyLine}`));
    expect(onInspect).toHaveBeenCalledWith(sampleItem.id);
    expect(screen.getByText(/Spotted 1 of 2/i)).toBeInTheDocument();
    expect(screen.queryByText(sampleItem.refactoredTitle)).not.toBeInTheDocument();
    const firstProblemNote = screen.getByText(
      byRenderedText(sampleItem.annotations[0].problemExplanation)
    );
    expect(firstProblemNote.closest('[role="note"]')?.closest('pre')).not.toBeNull();

    // Clicking the spotted line again toggles its tooltip off
    fireEvent.click(screen.getAllByTitle(`Hide comment: ${sampleItem.annotations[0].label}`)[0]);
    expect(screen.queryByRole('note')).not.toBeInTheDocument();

    // Spot the second pitfall -> automatically reveals Refactored underneath with synced tooltips
    const secondRiskyLine = sampleItem.annotations[1].problemLines[0];
    fireEvent.click(screen.getByTitle(`Check line ${secondRiskyLine}`));
    expect(screen.getByText(/Spotted 2 of 2/i)).toBeInTheDocument();
    expect(screen.getByText(sampleItem.refactoredTitle)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /reveal refactored code/i })).not.toBeInTheDocument();

    const secondProblemNote = screen.getByText(
      byRenderedText(sampleItem.annotations[1].problemExplanation)
    );
    const secondRefactoredNote = screen.getByText(
      byRenderedText(sampleItem.annotations[1].refactoredExplanation)
    );
    expect(secondProblemNote.closest('[role="note"]')?.closest('pre')).not.toBeNull();
    expect(secondRefactoredNote.closest('[role="note"]')?.closest('pre')).not.toBeNull();

    // Clicking the active highlighted line in Refactored toggles both tooltips off
    const hideSecondLines = screen.getAllByTitle(
      `Hide comment: ${sampleItem.annotations[1].label}`
    );
    fireEvent.click(hideSecondLines[hideSecondLines.length - 1]);
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });

  it('spots overlapping risky lines sequentially, unlocks Refactored, and toggles off cleanly', () => {
    const overlappingItem = ARCHITECTURE_BY_ID['event-driven'].codeComparisons[0];
    render(<CodeComparison item={overlappingItem} />);

    expect(screen.queryByRole('note')).not.toBeInTheDocument();
    expect(screen.queryByText(overlappingItem.refactoredTitle)).not.toBeInTheDocument();

    // Line 12 in event-driven #1 belongs to both annotations[0] (10-15) and annotations[1] (12-15)
    const overlappingLine = screen.getByTitle('Check line 12');

    // Click 1: spots annotation 1
    fireEvent.click(overlappingLine);
    expect(screen.getByText(/Spotted 1 of 2/i)).toBeInTheDocument();
    expect(
      screen.getByText(byRenderedText(overlappingItem.annotations[0].problemExplanation))
    ).toBeInTheDocument();
    expect(screen.queryByText(overlappingItem.refactoredTitle)).not.toBeInTheDocument();

    // Click 2: spots annotation 2 and unlocks Refactored underneath
    fireEvent.click(overlappingLine);
    expect(screen.getByText(/Spotted 2 of 2/i)).toBeInTheDocument();
    expect(screen.getByText(overlappingItem.refactoredTitle)).toBeInTheDocument();
    expect(
      screen.getByText(byRenderedText(overlappingItem.annotations[1].problemExplanation))
    ).toBeInTheDocument();
    expect(
      screen.getByText(byRenderedText(overlappingItem.annotations[1].refactoredExplanation))
    ).toBeInTheDocument();

    // Click 3: toggles tooltips off
    fireEvent.click(overlappingLine);
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });
});
