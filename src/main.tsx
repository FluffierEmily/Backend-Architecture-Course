import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { prefetchInitialRoute } from './routes/prefetch';

const rootEl = document.getElementById('root')!;

function mountApp() {
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

// Keep prerendered static HTML visible until the active route chunk finishes loading
if (rootEl.hasChildNodes() && typeof window !== 'undefined') {
  void prefetchInitialRoute(window.location.pathname).finally(mountApp);
} else {
  mountApp();
}

// Defer Firebase & Analytics initialization until the main thread is idle
if (typeof window !== 'undefined') {
  const initFirebase = () => {
    void import('./firebase');
  };

  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(initFirebase, { timeout: 2500 });
  } else {
    globalThis.setTimeout(initFirebase, 1500);
  }
}
