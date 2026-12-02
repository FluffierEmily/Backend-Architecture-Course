import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { ArchitectureDiagram } from '../components/ArchitectureDiagram';
import { ARCHITECTURE_BY_ID } from '../data';
import { clearPersistedUiState } from '../hooks/usePersistedState';

function byRenderedText(rawText: string) {
  const expected = rawText.replace(/`/g, '');
  return (_content: string, element: Element | null) => {
    if (!element || element.textContent !== expected) return false;
    return Array.from(element.children).every((child) => child.textContent !== expected);
  };
}

describe('ArchitectureDiagram', () => {
  const diagramData = ARCHITECTURE_BY_ID['modular-monolith'].diagram;
  const webAppNode = diagramData.nodes[0];
  const billingNode = diagramData.nodes[3];

  beforeEach(() => {
    clearPersistedUiState();
    window.localStorage.clear();
  });

  it('renders no component inspector below the graph or open popover initially', () => {
    render(<ArchitectureDiagram data={diagramData} storageKey="test-diagram" />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText(/selected component/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/normal operation/i)).not.toBeInTheDocument();
    expect(screen.queryByText(byRenderedText(webAppNode.beginnerSummary))).not.toBeInTheDocument();
    expect(screen.queryByText(byRenderedText(webAppNode.failureNote))).not.toBeInTheDocument();
  });

  it('opens a minimal click popover for the active mode and updates when toggling failure mode', () => {
    render(<ArchitectureDiagram data={diagramData} storageKey="test-diagram" />);

    const webAppTrigger = screen.getByRole('button', {
      name: `${webAppNode.label}, ${webAppNode.sublabel}`,
    });
    expect(webAppTrigger).toHaveAttribute('aria-expanded', 'false');

    // Click opens popover with only the category badge and Normal Flow explanation
    fireEvent.click(webAppTrigger);
    expect(webAppTrigger).toHaveAttribute('aria-expanded', 'true');

    const dialog = screen.getByRole('dialog', { name: `${webAppNode.label} details` });
    expect(within(dialog).getByText('Client')).toBeInTheDocument();
    expect(within(dialog).getByText(byRenderedText(webAppNode.beginnerSummary))).toBeInTheDocument();
    expect(within(dialog).queryByText(byRenderedText(webAppNode.failureNote))).not.toBeInTheDocument();
    expect(within(dialog).queryByText(webAppNode.label)).not.toBeInTheDocument();
    expect(within(dialog).queryByText(webAppNode.sublabel!)).not.toBeInTheDocument();

    // Toggling Simulate Failure / Spike keeps popover open and swaps to the failure note
    fireEvent.pointerDown(screen.getByRole('button', { name: /simulate failure \/ spike/i }));
    fireEvent.click(screen.getByRole('button', { name: /simulate failure \/ spike/i }));

    expect(within(dialog).getByText('Failure / Spike')).toBeInTheDocument();
    expect(within(dialog).getByText(byRenderedText(webAppNode.failureNote))).toBeInTheDocument();
    expect(within(dialog).queryByText(byRenderedText(webAppNode.beginnerSummary))).not.toBeInTheDocument();

    // Clicking another node switches the popover target
    const billingTrigger = screen.getByRole('button', {
      name: `${billingNode.label}, ${billingNode.sublabel}`,
    });
    fireEvent.pointerDown(billingTrigger);
    fireEvent.click(billingTrigger);

    const billingDialog = screen.getByRole('dialog', { name: `${billingNode.label} details` });
    expect(within(billingDialog).getByText(byRenderedText(billingNode.failureNote))).toBeInTheDocument();
    expect(webAppTrigger).toHaveAttribute('aria-expanded', 'false');
    expect(billingTrigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('closes the popover on repeat click, close button, Escape, and outside click', () => {
    render(<ArchitectureDiagram data={diagramData} storageKey="test-diagram" />);

    const webAppTrigger = screen.getByRole('button', {
      name: `${webAppNode.label}, ${webAppNode.sublabel}`,
    });

    // Repeat click toggles closed
    fireEvent.click(webAppTrigger);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.pointerDown(webAppTrigger);
    fireEvent.click(webAppTrigger);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Close button dismisses
    fireEvent.click(webAppTrigger);
    fireEvent.click(screen.getByRole('button', { name: `Close ${webAppNode.label} details` }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Escape dismisses
    fireEvent.click(webAppTrigger);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Outside pointerdown dismisses
    fireEvent.click(webAppTrigger);
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens for a partially scrolled-off node and ignores a fully hidden node', () => {
    const { container } = render(
      <ArchitectureDiagram data={diagramData} storageKey="test-diagram" />
    );

    const scrollContainer = container.querySelector('.overflow-x-auto') as HTMLDivElement;
    const billingTrigger = screen.getByRole('button', {
      name: `${billingNode.label}, ${billingNode.sublabel}`,
    });

    vi.spyOn(scrollContainer, 'getBoundingClientRect').mockReturnValue({
      left: 16,
      right: 374,
      top: 100,
      bottom: 400,
      width: 358,
      height: 300,
      x: 16,
      y: 100,
      toJSON: () => ({}),
    });

    // Partially visible node (center at 380 > container right 374, but left 330..374 is visible)
    const rectSpy = vi.spyOn(billingTrigger, 'getBoundingClientRect').mockReturnValue({
      left: 330,
      right: 430,
      top: 220,
      bottom: 270,
      width: 100,
      height: 50,
      x: 330,
      y: 220,
      toJSON: () => ({}),
    });

    fireEvent.click(billingTrigger);
    expect(screen.getByRole('dialog', { name: `${billingNode.label} details` })).toBeInTheDocument();
    expect(billingTrigger).toHaveAttribute('aria-expanded', 'true');

    // Close and move node completely past the container right edge
    fireEvent.keyDown(window, { key: 'Escape' });
    rectSpy.mockReturnValue({
      left: 380,
      right: 480,
      top: 220,
      bottom: 270,
      width: 100,
      height: 50,
      x: 380,
      y: 220,
      toJSON: () => ({}),
    });

    fireEvent.click(billingTrigger);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(billingTrigger).toHaveAttribute('aria-expanded', 'false');
  });
});
