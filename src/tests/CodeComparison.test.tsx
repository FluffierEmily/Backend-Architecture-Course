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

  it('renders both Problematic and Refactored code panels with comments hidden until highlighted code is clicked', () => {
    render(<CodeComparison item={sampleItem} />);

    expect(screen.getByText(byRenderedText(sampleItem.title))).toBeInTheDocument();
    expect(screen.getByText(sampleItem.problemTitle)).toBeInTheDocument();
    expect(screen.getByText(sampleItem.refactoredTitle)).toBeInTheDocument();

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

  it('shows, switches, and toggles off inline tooltip comments by clicking highlighted code lines', () => {
    const onInspect = vi.fn();
    render(<CodeComparison item={sampleItem} onInspect={onInspect} />);

    const firstHighlightLines = screen.getAllByTitle(
      `Show comment: ${sampleItem.annotations[0].label}`
    );
    expect(firstHighlightLines.length).toBeGreaterThan(0);
    fireEvent.click(firstHighlightLines[0]);

    expect(onInspect).toHaveBeenCalledWith(sampleItem.id);
    const problemNote = screen.getByText(
      byRenderedText(sampleItem.annotations[0].problemExplanation)
    );
    const refactoredNote = screen.getByText(
      byRenderedText(sampleItem.annotations[0].refactoredExplanation)
    );
    expect(problemNote.closest('[role="note"]')?.closest('pre')).not.toBeNull();
    expect(refactoredNote.closest('[role="note"]')?.closest('pre')).not.toBeNull();

    // Clicking the second highlighted block switches the inline comment to it
    const secondHighlightLines = screen.getAllByTitle(
      `Show comment: ${sampleItem.annotations[1].label}`
    );
    fireEvent.click(secondHighlightLines[0]);
    expect(
      screen.queryByText(byRenderedText(sampleItem.annotations[0].problemExplanation))
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(byRenderedText(sampleItem.annotations[1].problemExplanation))
    ).toBeInTheDocument();
    expect(
      screen.getByText(byRenderedText(sampleItem.annotations[1].refactoredExplanation))
    ).toBeInTheDocument();

    // Clicking the active highlighted block again toggles the comment off
    const hideSecondLines = screen.getAllByTitle(
      `Hide comment: ${sampleItem.annotations[1].label}`
    );
    fireEvent.click(hideSecondLines[hideSecondLines.length - 1]);
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });

  it('cycles overlapping highlighted lines through each annotation and then toggles off', () => {
    const overlappingItem = ARCHITECTURE_BY_ID['event-driven'].codeComparisons[0];
    render(<CodeComparison item={overlappingItem} />);

    expect(screen.queryByRole('note')).not.toBeInTheDocument();

    // Line 12 in event-driven #1 Problem pane belongs to both annotations[0] (10-15) and annotations[1] (12-15)
    const firstHighlightLines = screen.getAllByTitle(
      `Show comment: ${overlappingItem.annotations[0].label}`
    );
    const overlappingProblemLine = firstHighlightLines[2];

    fireEvent.click(overlappingProblemLine);
    expect(
      screen.getByText(byRenderedText(overlappingItem.annotations[0].problemExplanation))
    ).toBeInTheDocument();

    fireEvent.click(overlappingProblemLine);
    expect(
      screen.getByText(byRenderedText(overlappingItem.annotations[1].problemExplanation))
    ).toBeInTheDocument();
    expect(
      screen.getByText(byRenderedText(overlappingItem.annotations[1].refactoredExplanation))
    ).toBeInTheDocument();

    fireEvent.click(overlappingProblemLine);
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });

  it('supports Quiz Me First mode to spot risky lines before revealing refactored code', () => {
    render(<CodeComparison item={sampleItem} />);

    fireEvent.click(screen.getByRole('button', { name: /quiz me first/i }));
    expect(screen.queryByText(sampleItem.refactoredTitle)).not.toBeInTheDocument();
    expect(screen.getByText(/Spotted 0 of 2/i)).toBeInTheDocument();

    // Click a risky line from the first annotation
    const riskyLineNum = sampleItem.annotations[0].problemLines[0];
    fireEvent.click(screen.getByTitle(`Check line ${riskyLineNum}`));
    expect(screen.getByText(/Spotted 1 of 2/i)).toBeInTheDocument();
    expect(
      screen.getByText(byRenderedText(sampleItem.annotations[0].problemExplanation))
    ).toBeInTheDocument();

    // Reveal refactored code
    fireEvent.click(screen.getByRole('button', { name: /reveal refactored code/i }));
    expect(screen.getByText(sampleItem.refactoredTitle)).toBeInTheDocument();
  });
});
