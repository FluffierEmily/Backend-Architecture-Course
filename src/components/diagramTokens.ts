/**
 * Calm, theme-adaptive CSS custom property tokens for SVG diagrams.
 * Defined in `src/index.css` for both Warm Light Mode and Calm Dark Mode.
 */
export const D = {
  canvas: 'var(--diag-canvas)',
  grid: 'var(--diag-grid)',
  panel: 'var(--diag-panel)',
  panelBorder: 'var(--diag-panel-border)',
  nodeBg: 'var(--diag-node-bg)',
  nodeBorder: 'var(--diag-node-border)',
  text: 'var(--diag-text)',
  muted: 'var(--diag-muted)',
  subtle: 'var(--diag-subtle)',
  line: 'var(--diag-line)',
  divider: 'var(--diag-divider)',
  indigo: {
    bg: 'var(--diag-indigo-bg)',
    border: 'var(--diag-indigo-border)',
    text: 'var(--diag-indigo-text)',
  },
  sky: {
    bg: 'var(--diag-sky-bg)',
    border: 'var(--diag-sky-border)',
    text: 'var(--diag-sky-text)',
  },
  emerald: {
    bg: 'var(--diag-emerald-bg)',
    border: 'var(--diag-emerald-border)',
    text: 'var(--diag-emerald-text)',
  },
  amber: {
    bg: 'var(--diag-amber-bg)',
    border: 'var(--diag-amber-border)',
    text: 'var(--diag-amber-text)',
  },
  rose: {
    bg: 'var(--diag-rose-bg)',
    border: 'var(--diag-rose-border)',
    text: 'var(--diag-rose-text)',
  },
  violet: {
    bg: 'var(--diag-violet-bg)',
    border: 'var(--diag-violet-border)',
    text: 'var(--diag-violet-text)',
  },
} as const;
