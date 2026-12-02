import { lazy, Suspense, type ReactElement } from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { CodeComparisonPlaceholder, RoutePlaceholder } from '../components/RoutePlaceholder';

function renderPlaceholderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <RoutePlaceholder />
    </MemoryRouter>
  );
}

describe('RoutePlaceholder', () => {
  it('renders a tailored placeholder for every course route and shares the cardless module skeleton', () => {
    const cases: { path: string; variant: string; label: RegExp; icon?: string; cardless?: boolean }[] = [
      { path: '/', variant: 'home', label: /loading home/i },
      { path: '/foundations', variant: 'module', label: /loading building blocks/i, cardless: true },
      {
        path: '/foundations/blocks',
        variant: 'module',
        label: /loading building blocks/i,
        cardless: true,
      },
      {
        path: '/foundations/labs',
        variant: 'module',
        label: /loading interactive labs/i,
        cardless: true,
      },
      {
        path: '/foundations/languages-databases',
        variant: 'module',
        label: /loading languages & databases/i,
        cardless: true,
      },
      {
        path: '/foundations/glossary',
        variant: 'module',
        label: /loading quick glossary/i,
        cardless: true,
      },
      {
        path: '/modules/modular-monolith',
        variant: 'module',
        label: /loading modular monolith module/i,
        icon: 'modular-monolith',
        cardless: true,
      },
      {
        path: '/modules/microservices',
        variant: 'module',
        label: /loading microservices module/i,
        icon: 'microservices',
        cardless: true,
      },
      {
        path: '/modules/serverless',
        variant: 'module',
        label: /loading serverless module/i,
        icon: 'serverless',
        cardless: true,
      },
      {
        path: '/modules/event-driven',
        variant: 'module',
        label: /loading event-driven architecture \(eda\) module/i,
        icon: 'event-driven',
        cardless: true,
      },
      { path: '/compare', variant: 'compare', label: /loading compare all 4/i, cardless: true },
      { path: '/simulator', variant: 'simulator', label: /loading decision simulator/i, cardless: true },
      { path: '/projects', variant: 'projects', label: /loading practice projects/i, cardless: true },
      { path: '/compare/', variant: 'compare', label: /loading compare all 4/i, cardless: true },
      { path: '/modules/toString', variant: 'home', label: /loading home/i },
      { path: '/foundations/toString', variant: 'module', label: /loading building blocks/i, cardless: true },
      { path: '/unknown-route', variant: 'home', label: /loading home/i },
    ];

    for (const c of cases) {
      const { container, unmount } = renderPlaceholderAt(c.path);
      const status = screen.getByRole('status', { name: c.label });
      expect(status).toHaveAttribute('data-route-placeholder', c.variant);
      expect(status).toHaveAttribute('aria-live', 'polite');

      if (c.icon) {
        expect(
          container.querySelector(`svg[data-architecture-icon="${c.icon}"]`)
        ).toBeInTheDocument();
      }

      if (c.cardless) {
        expect(status.querySelector('.rounded-lg.border')).toBeNull();
      }

      unmount();
    }
  });

  it('shows the route-matched placeholder while a lazy route is suspended and replaces it on resolve', async () => {
    let resolveChunk!: (mod: { default: () => ReactElement }) => void;
    const DeferredSimulator = lazy(
      () =>
        new Promise<{ default: () => ReactElement }>((resolve) => {
          resolveChunk = resolve;
        })
    );

    render(
      <MemoryRouter initialEntries={['/simulator']}>
        <Suspense fallback={<RoutePlaceholder />}>
          <Routes>
            <Route path="/simulator" element={<DeferredSimulator />} />
          </Routes>
        </Suspense>
      </MemoryRouter>
    );

    expect(screen.getByRole('status', { name: /loading decision simulator/i })).toHaveAttribute(
      'data-route-placeholder',
      'simulator'
    );

    resolveChunk({ default: () => <h1>Loaded Simulator</h1> });

    expect(await screen.findByRole('heading', { name: 'Loaded Simulator' })).toBeInTheDocument();
    expect(screen.queryByRole('status', { name: /loading decision simulator/i })).not.toBeInTheDocument();
  });

  it('renders a cardless dual-pane code skeleton for CodeComparisonPlaceholder', () => {
    render(<CodeComparisonPlaceholder />);
    const status = screen.getByRole('status', { name: /loading code comparison/i });
    expect(status).toHaveAttribute('data-route-placeholder', 'code-comparison');
    expect(status.className).not.toContain('rounded-lg');
  });
});
