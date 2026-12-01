# Interactive backend architectures course

This browser-based course teaches and compares four backend architectures. You run it in the browser without Docker or blank-editor exams.

The live site is at [backend-architecture-course.web.app](https://backend-architecture-course.web.app/).

## What's inside

- **Backend foundations.** Module 0 covers 18 building blocks such as APIs, databases, caching, queues, reliability, authentication, and deployments. It also includes 3 interactive mini-labs, a languages and databases comparison, and a 34-term glossary.
- **Four architecture modules.** PulseBoard uses a modular monolith, StreamFlix uses microservices, SnapResize uses serverless functions, and SwiftRide uses an event-driven architecture.
- **Code breakdowns.** Side-by-side TypeScript and Node.js examples compare problematic and refactored implementations. Click highlighted lines for explanations, or turn on Quiz Me First mode.
- **Interactive diagrams.** Click any component to inspect its role, or switch between normal flow and simulated failure views.
- **Comparison and decision tools.** Use the comparison matrix, Strangler Fig migration guide, queries-per-second and egress calculator, one-page architecture decision record template, and 13-scenario decision simulator.
- **Practice projects.** Work through 9 self-paced TypeScript blueprints, with a starter and a stretch build for each architecture plus a Strangler Fig capstone. The app saves your milestones and copies each project brief as Markdown.

## Getting started

```bash
pnpm install
pnpm dev
```

Open the local URL that Vite prints in your browser. The app saves your progress and theme preference in `localStorage`.

## Available scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Vite development server. |
| `pnpm build` | Type-check and create the production bundle. |
| `pnpm preview` | Serve the production bundle locally. |
| `pnpm typecheck` | Run TypeScript checks with `tsc --noEmit`. |
| `pnpm test --run` | Run the unit, component, and content-integrity tests. |
| `pnpm run deploy` | Build and deploy the production bundle to Firebase Hosting. |
| `pnpm deploy:preview` | Build and deploy the production bundle to a temporary Firebase Hosting preview channel. |
| `pnpm firebase:emulate` | Build and serve the production bundle at `http://localhost:5000` with the Firebase Hosting emulator. |

## Deploying to Firebase Hosting

[Firebase Hosting](https://firebase.google.com/docs/hosting) reads its configuration from `firebase.json` and `.firebaserc`. The `firebase.json` file sets the public directory to Vite's `dist/` output, rewrites all routes to `/index.html`, and sets immutable cache headers on `/assets/**`. The `.firebaserc` file sets the default project to `backend-architecture-course`.

1. Install and sign in to the Firebase CLI once on your machine.

   ```bash
   pnpm add -g firebase-tools
   firebase login
   ```

2. Copy `.env.example` to `.env.local` and add your web app configuration from the Firebase Console. Git ignores `.env.local`.

   ```bash
   cp .env.example .env.local
   ```

   Set these environment variables:

   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`

   Set `VITE_FIREBASE_MEASUREMENT_ID` as well if you want Firebase Analytics.

3. Run the Firebase Hosting emulator to test the production bundle locally before deploying. Skip this step if you do not need a local check.

   ```bash
   pnpm firebase:emulate
   ```

   This command serves the production bundle at `http://localhost:5000` with the rewrites and cache headers from `firebase.json`.

4. Deploy to a preview channel or production.

   ```bash
   # Deploy to a temporary preview URL that expires after 7 days by default
   pnpm deploy:preview

   # Deploy to production at backend-architecture-course.web.app
   pnpm run deploy
   ```

## Project structure

```text
src/
├── components/        # CodeComparison, ArchitectureDiagram, DecisionSimulator, PracticeProjectCard, Layout
├── data/              # Foundations, 4 architecture modules, 13 simulator scenarios
├── hooks/             # useCourseProgress, usePersistedState, useReadingPrefs, useSwipeNavigation, useTheme
├── pages/             # Home, Foundations, Module, Compare, Simulator, Projects
├── tests/             # Content integrity, component, and hook tests
└── types/             # Course and simulator TypeScript types
```
