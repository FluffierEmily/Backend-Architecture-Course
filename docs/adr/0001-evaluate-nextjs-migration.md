---
status: accepted
date: 2026-12-01
---

# Keep Vite and React Router instead of migrating to Next.js

This course stays on Vite, React Router v7, and free static Firebase Hosting instead of migrating to Next.js. The site has 12 fixed routes, stores all course data in TypeScript, keeps learner state in `localStorage`, and has no planned server features. Targeted Vite optimizations deliver the SEO and load-time gains we want without rewriting routing, component boundaries, or the 12 Vitest suites in `src/tests/`.

## Why the current build is slow

The current SEO and load limits come from data coupling and SPA output, not Vite itself:

- `dist/index.html` ships an empty `#root` with one `<title>` and one `<meta name="description">` for all 12 routes.
- `src/App.tsx` renders `TermDrawer` at the root and pulls `src/data/abbreviations.ts` at 114.9 KB raw and `src/data/technologies.ts` at 72.8 KB raw into the 475.6 KB raw, 150.0 KB gzip entry bundle.
- `src/pages/ModulePage.tsx` imports the four-module barrel `src/data/architectures/index.ts` and loads all modules into one 135.2 KB raw shared chunk.
- `src/components/CodeComparison.tsx` ships `prism-react-renderer` at 97.3 KB raw for static snippets, and `index.html` fetches Google Fonts externally.

## Considered options

- **Keep Vite and React Router v7 with targeted optimizations.** This is the chosen option. Lazy-load drawer term details and per-slug architecture modules, pre-highlight code snippets at build time, self-host fonts, and prerender the 12 routes with per-route metadata and Open Graph tags. Firebase Hosting stays on the free Spark tier, `.github/workflows/` stays unchanged, and all 12 test suites stay intact.
- **Next.js App Router with `output: 'export'`.** Adds built-in SSG, `generateMetadata`, and `next/font`, yet a shallow `'use client'` port keeps the same heavy bundles. Sixteen of 25 UI files use client hooks, so real bundle cuts still require refactoring `CourseText`, `TermDrawer`, `CodeComparison`, and `ModulePage`, plus rewriting router tests.
- **Next.js App Router with dynamic SSR.** Enables dynamic OG images and runtime middleware, but Firebase App Hosting requires Blaze billing and adds Cloud Run cold starts. Every route is identical for anonymous visitors, so dynamic SSR adds cost and operational risk with no benefit.

## Consequences

- Each Vite optimization ships as a small pull request on `backend-architecture-course.web.app`, with deep links handled via URL query parameters or static sub-routes.
- Prerendering requires three local fixes: expose Guided-mode steps in `src/pages/ModulePage.tsx` to crawlers, keep the `lastRoute` redirect in `src/App.tsx` strictly post-hydration or replace it with a resume banner, and sync `src/hooks/useTheme.ts` before first paint to prevent a theme flash.
- **Revisit triggers.** Reconsider Next.js if the course adds user accounts, server-backed progress, a headless CMS that needs incremental revalidation, or dynamic per-result OG images.
