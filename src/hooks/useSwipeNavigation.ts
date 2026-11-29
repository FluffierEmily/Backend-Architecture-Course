import { useCallback, useRef, type TouchEvent, type TouchEventHandler } from 'react';

export interface SwipeNavigationOptions {
  /** Triggered when finger swipes right-to-left (advance / next / dismiss left drawer) */
  onSwipeLeft?: () => void;
  /** Triggered when finger swipes left-to-right (go back / previous) */
  onSwipeRight?: () => void;
  /** Toggle gesture handling on/off (default: true) */
  enabled?: boolean;
  /** Minimum horizontal distance in pixels to trigger navigation (default: 56) */
  threshold?: number;
  /** Maximum |dy| / |dx| ratio allowed so diagonal scrolling doesn't misfire (default: 0.6) */
  maxVerticalRatio?: number;
  /** Maximum gesture duration in ms so slow drags don't misfire (default: 650) */
  maxDurationMs?: number;
  /**
   * Ignore touches starting within this many pixels of the left/right viewport edge
   * so native browser back/forward edge swipes aren't hijacked (default: 24).
   * Pass 0 for overlays like an open sidebar drawer.
   */
  edgeExclusionPx?: number;
}

export interface SwipeHandlers {
  onTouchStart: TouchEventHandler<HTMLElement>;
  onTouchMove: TouchEventHandler<HTMLElement>;
  onTouchEnd: TouchEventHandler<HTMLElement>;
  onTouchCancel: TouchEventHandler<HTMLElement>;
}

interface TouchOrigin {
  x: number;
  y: number;
  time: number;
  cancelled: boolean;
}

/**
 * Tracks native TouchEvents already handled by an inner swipe container so nested
 * swipeable regions (e.g. a block/pattern/check card inside a guided page) don't
 * double-navigate when the event bubbles up.
 */
const handledTouchEvents = new WeakSet<Event>();

const INTERACTIVE_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [role="slider"], [role="tablist"], [data-swipe-ignore]';

function isInsideInteractiveControl(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest(INTERACTIVE_SELECTOR));
}

function isInsideHorizontallyScrollableAncestor(
  target: EventTarget | null,
  stopAt: EventTarget | null
): boolean {
  if (!(target instanceof Element)) return false;
  let current: Element | null = target;

  while (current && current !== stopAt && current !== document.documentElement) {
    if (current.scrollWidth > current.clientWidth + 2) {
      const style = window.getComputedStyle(current);
      if (style.overflowX === 'auto' || style.overflowX === 'scroll') {
        return true;
      }
    }
    current = current.parentElement;
  }

  return false;
}

function hasActiveTextSelection(): boolean {
  if (typeof window === 'undefined' || typeof window.getSelection !== 'function') {
    return false;
  }
  const selection = window.getSelection();
  return Boolean(selection && selection.toString().length > 0);
}

/**
 * Lightweight, conflict-safe horizontal swipe gesture hook for mobile navigation.
 *
 * Automatically ignores:
 * - Multi-touch gestures (pinch-to-zoom)
 * - Touches inside inputs, sliders, or `[data-swipe-ignore]` elements
 * - Touches inside horizontally scrollable regions (code blocks, SVG diagrams, wide tables, tab strips)
 * - Active text selections and OS edge-swipe zones
 * - Events already handled by a nested inner swipe container
 */
export function useSwipeNavigation({
  onSwipeLeft,
  onSwipeRight,
  enabled = true,
  threshold = 56,
  maxVerticalRatio = 0.6,
  maxDurationMs = 650,
  edgeExclusionPx = 24,
}: SwipeNavigationOptions): SwipeHandlers {
  const originRef = useRef<TouchOrigin | null>(null);

  const onTouchStart = useCallback(
    (e: TouchEvent<HTMLElement>) => {
      originRef.current = null;

      if (!enabled || (!onSwipeLeft && !onSwipeRight)) return;
      if (e.touches.length !== 1) return;

      const touch = e.touches[0];
      if (!touch) return;

      if (edgeExclusionPx > 0 && typeof window !== 'undefined' && window.innerWidth > 0) {
        if (
          touch.clientX < edgeExclusionPx ||
          touch.clientX > window.innerWidth - edgeExclusionPx
        ) {
          return;
        }
      }

      if (isInsideInteractiveControl(e.target)) return;
      if (isInsideHorizontallyScrollableAncestor(e.target, e.currentTarget)) return;

      originRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now(),
        cancelled: false,
      };
    },
    [enabled, onSwipeLeft, onSwipeRight, edgeExclusionPx]
  );

  const onTouchMove = useCallback((e: TouchEvent<HTMLElement>) => {
    const origin = originRef.current;
    if (!origin || origin.cancelled) return;

    if (e.touches.length !== 1) {
      origin.cancelled = true;
    }
  }, []);

  const onTouchCancel = useCallback(() => {
    originRef.current = null;
  }, []);

  const onTouchEnd = useCallback(
    (e: TouchEvent<HTMLElement>) => {
      const origin = originRef.current;
      originRef.current = null;

      if (!origin || origin.cancelled || !enabled) return;
      if (handledTouchEvents.has(e.nativeEvent)) return;
      if (hasActiveTextSelection()) return;

      const touch = e.changedTouches[0];
      if (!touch) return;

      const elapsed = Date.now() - origin.time;
      if (elapsed > maxDurationMs) return;

      const dx = touch.clientX - origin.x;
      const dy = touch.clientY - origin.y;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);

      if (absDx < threshold) return;
      if (absDy > absDx * maxVerticalRatio) return;

      if (dx < 0 && onSwipeLeft) {
        handledTouchEvents.add(e.nativeEvent);
        onSwipeLeft();
      } else if (dx > 0 && onSwipeRight) {
        handledTouchEvents.add(e.nativeEvent);
        onSwipeRight();
      }
    },
    [enabled, threshold, maxVerticalRatio, maxDurationMs, onSwipeLeft, onSwipeRight]
  );

  return {
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    onTouchCancel,
  };
}
