import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { useSwipeNavigation, type SwipeNavigationOptions } from '../hooks/useSwipeNavigation';
import { AppRoutes } from '../App';

function swipe(
  target: Element,
  {
    startX,
    endX,
    startY = 200,
    endY = 200,
  }: { startX: number; endX: number; startY?: number; endY?: number }
) {
  fireEvent.touchStart(target, {
    touches: [{ clientX: startX, clientY: startY }],
  });
  fireEvent.touchMove(target, {
    touches: [{ clientX: endX, clientY: endY }],
  });
  fireEvent.touchEnd(target, {
    changedTouches: [{ clientX: endX, clientY: endY }],
  });
}

function SwipeHarness(props: SwipeNavigationOptions) {
  const handlers = useSwipeNavigation(props);
  return (
    <div data-testid="swipe-area" {...handlers}>
      <p data-testid="body-text">Lesson content</p>
      <input data-testid="range-input" type="range" min={0} max={100} defaultValue={50} />
      <div data-testid="tab-strip" role="tablist">
        <button type="button" role="tab" aria-selected="true">
          Tab 1
        </button>
      </div>
      <div data-testid="scrollable-code" style={{ overflowX: 'auto' }}>
        <pre data-testid="code-inner">const x = 1;</pre>
      </div>
    </div>
  );
}

function NestedSwipeHarness({
  onOuterLeft,
  onOuterRight,
  onInnerLeft,
  onInnerRight,
}: {
  onOuterLeft?: () => void;
  onOuterRight?: () => void;
  onInnerLeft?: () => void;
  onInnerRight?: () => void;
}) {
  const outer = useSwipeNavigation({ onSwipeLeft: onOuterLeft, onSwipeRight: onOuterRight });
  const inner = useSwipeNavigation({ onSwipeLeft: onInnerLeft, onSwipeRight: onInnerRight });

  return (
    <div data-testid="outer" {...outer}>
      <div data-testid="inner" {...inner}>
        Inner panel
      </div>
    </div>
  );
}

describe('useSwipeNavigation', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.scrollTo = (() => {}) as typeof window.scrollTo;
    Object.defineProperty(window, 'innerWidth', { value: 390, configurable: true });
  });

  it('triggers onSwipeLeft and onSwipeRight for deliberate horizontal swipes', () => {
    const onSwipeLeft = vi.fn();
    const onSwipeRight = vi.fn();
    render(<SwipeHarness onSwipeLeft={onSwipeLeft} onSwipeRight={onSwipeRight} />);

    const area = screen.getByTestId('body-text');
    swipe(area, { startX: 260, endX: 160 });
    expect(onSwipeLeft).toHaveBeenCalledTimes(1);
    expect(onSwipeRight).not.toHaveBeenCalled();

    swipe(area, { startX: 140, endX: 240 });
    expect(onSwipeRight).toHaveBeenCalledTimes(1);
  });

  it('ignores short drags, mostly-vertical scrolls, multi-touch, and OS edge swipes', () => {
    const onSwipeLeft = vi.fn();
    const onSwipeRight = vi.fn();
    render(<SwipeHarness onSwipeLeft={onSwipeLeft} onSwipeRight={onSwipeRight} />);

    const area = screen.getByTestId('body-text');

    // Too short (< 56px default threshold)
    swipe(area, { startX: 200, endX: 165 });

    // Mostly vertical scroll
    swipe(area, { startX: 240, endX: 160, startY: 100, endY: 220 });

    // Starts inside left OS edge exclusion zone (< 24px)
    swipe(area, { startX: 10, endX: 140 });

    // Multi-touch gesture (pinch)
    fireEvent.touchStart(area, {
      touches: [
        { clientX: 200, clientY: 200 },
        { clientX: 240, clientY: 200 },
      ],
    });
    fireEvent.touchEnd(area, {
      changedTouches: [{ clientX: 100, clientY: 200 }],
    });

    expect(onSwipeLeft).not.toHaveBeenCalled();
    expect(onSwipeRight).not.toHaveBeenCalled();
  });

  it('ignores swipes starting on inputs, tablists, and horizontally scrollable containers', () => {
    const onSwipeLeft = vi.fn();
    render(<SwipeHarness onSwipeLeft={onSwipeLeft} />);

    // Range slider
    swipe(screen.getByTestId('range-input'), { startX: 240, endX: 120 });

    // Tab strip
    swipe(screen.getByRole('tab', { name: 'Tab 1' }), { startX: 240, endX: 120 });

    // Horizontally overflowing code container
    const scrollable = screen.getByTestId('scrollable-code');
    Object.defineProperty(scrollable, 'scrollWidth', { value: 600, configurable: true });
    Object.defineProperty(scrollable, 'clientWidth', { value: 300, configurable: true });
    swipe(screen.getByTestId('code-inner'), { startX: 260, endX: 120 });

    expect(onSwipeLeft).not.toHaveBeenCalled();
  });

  it('deduplicates nested swipe containers and bubbles cleanly at inner boundaries', () => {
    const onOuterLeft = vi.fn();
    const onOuterRight = vi.fn();
    const onInnerLeft = vi.fn();

    render(
      <NestedSwipeHarness
        onOuterLeft={onOuterLeft}
        onOuterRight={onOuterRight}
        onInnerLeft={onInnerLeft}
        onInnerRight={undefined}
      />
    );

    const inner = screen.getByTestId('inner');

    // Inner handles swipe left -> outer must NOT double-fire
    swipe(inner, { startX: 260, endX: 140 });
    expect(onInnerLeft).toHaveBeenCalledTimes(1);
    expect(onOuterLeft).not.toHaveBeenCalled();

    // Inner is at left boundary (onInnerRight undefined) -> bubbles cleanly to outer
    swipe(inner, { startX: 120, endX: 240 });
    expect(onOuterRight).toHaveBeenCalledTimes(1);
  });

  it('supports horizontal swipe navigation on Foundations blocks and sidebar dismissal', async () => {
    render(
      <MemoryRouter initialEntries={['/foundations']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(await screen.findByText(/Block 1 of 18/i)).toBeInTheDocument();

    // Swipe left on the block panel -> advances to Block 2 of 18
    const blockHeading = screen.getByRole('heading', { level: 2 });
    swipe(blockHeading, { startX: 280, endX: 140 });
    expect(screen.getByText(/Block 2 of 18/i)).toBeInTheDocument();

    // Swipe right -> returns to Block 1 of 18
    swipe(screen.getByRole('heading', { level: 2 }), { startX: 120, endX: 260 });
    expect(screen.getByText(/Block 1 of 18/i)).toBeInTheDocument();

    // Open mobile sidebar and swipe left to close it
    fireEvent.click(screen.getByRole('button', { name: /open navigation menu/i }));
    const sidebar = screen.getByLabelText('Course sidebar');
    expect(sidebar).toHaveAttribute('aria-hidden', 'false');

    swipe(sidebar, { startX: 220, endX: 90 });
    expect(sidebar).toHaveAttribute('aria-hidden', 'true');
  });

  it('supports horizontal swipe navigation across ModulePage steps', async () => {
    render(
      <MemoryRouter initialEntries={['/modules/modular-monolith']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { level: 2, name: /overview & real-world story/i })
    ).toBeInTheDocument();

    // Swipe left on Step 1 -> advances to Step 2
    const heading = screen.getByRole('heading', { level: 1, name: /Modular Monolith/i });
    swipe(heading, { startX: 280, endX: 140 });
    expect(
      screen.getByRole('heading', { level: 2, name: /interactive flow & mental models/i })
    ).toBeInTheDocument();

    // Swipe right -> returns to Step 1
    swipe(heading, { startX: 120, endX: 260 });
    expect(
      screen.getByRole('heading', { level: 2, name: /overview & real-world story/i })
    ).toBeInTheDocument();
  });
});
