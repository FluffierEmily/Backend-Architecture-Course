import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>
  );
}

describe('AppRoutes integration — architecture modules and persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.scrollTo = (() => {}) as typeof window.scrollTo;
  });

  it('renders all 4 architecture module pages with guided steps, Next buttons, and no All Sections toggle', async () => {
    const slugs = [
      { slug: 'modular-monolith', heading: 'Modular Monolith' },
      { slug: 'microservices', heading: 'Microservices' },
      { slug: 'serverless', heading: 'Serverless' },
      { slug: 'event-driven', heading: 'Event-Driven Architecture (EDA)' },
    ];

    for (const { slug, heading } of slugs) {
      const { container, unmount } = renderAt(`/modules/${slug}`);
      expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
      // Guided Steps starts cleanly on Step 1 with Foundations-style stepper and active heading only
      expect(screen.getByRole('button', { name: /step 1 of 6/i })).toBeInTheDocument();
      expect(
        screen.getByRole('heading', { level: 2, name: /overview & real-world story/i })
      ).toBeInTheDocument();
      expect(screen.queryByRole('tab', { name: /1\. story/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /all sections/i })).not.toBeInTheDocument();
      expect(
        screen.queryByRole('heading', { level: 2, name: /problematic vs\. refactored examples/i })
      ).not.toBeInTheDocument();
      expect(container.querySelector('main .rounded-lg.border')).toBeNull();

      // Stepping forward with "Next" reveals the full-width diagram and code comparison steps, cardless
      fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
      expect(screen.getByRole('button', { name: /simulate failure \/ spike/i })).toBeInTheDocument();
      expect(container.querySelector('main .rounded-lg.border')).toBeNull();

      fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
      expect(await screen.findByText(/Problematic vs\. Refactored Examples/i)).toBeInTheDocument();
      expect(container.querySelector('main .rounded-lg.border')).toBeNull();
      unmount();
    }
  });

  it('persists the active page and selected elements across a simulated page refresh', async () => {
    // 1. Open Serverless module, go to Step 3 (Code) via step dropdown, switch to Example 2 & Annotation 2
    const firstVisit = renderAt('/modules/serverless');
    expect(await screen.findByRole('heading', { level: 1, name: 'Serverless' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /step 1 of 6/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /3\. problematic vs\. refactored examples/i })
    );
    fireEvent.click(await screen.findByRole('button', { name: /next code example/i }));
    expect(screen.getByText(/Example 2 of 3/i)).toBeInTheDocument();

    const secondHighlightLines = await screen.findAllByTitle(
      /show comment: 2\. clear async contract/i
    );
    fireEvent.click(secondHighlightLines[0]);
    expect(secondHighlightLines[0]).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/Why this breaks · 2\. Clear async contract/i)).toBeInTheDocument();

    firstVisit.unmount();

    // 2. Simulate reopening/refreshing at root '/' -> auto-restores Serverless + Step 3 + Example 2 + Annotation 2
    const refreshed = renderAt('/');
    expect(await screen.findByRole('heading', { level: 1, name: 'Serverless' })).toBeInTheDocument();
    expect(await screen.findByText(/Example 2 of 3/i)).toBeInTheDocument();
    expect(
      await screen.findByText(/Why this breaks · 2\. Clear async contract/i)
    ).toBeInTheDocument();
    const restoredHighlightLines = await screen.findAllByTitle(
      /hide comment: 2\. clear async contract/i
    );
    expect(restoredHighlightLines[0]).toHaveAttribute('aria-expanded', 'true');
    refreshed.unmount();

    // 3. Open Practice Projects, pick Hybrid tab & Folder Layout, then refresh '/projects'
    const projectsVisit = renderAt('/projects');
    expect(
      await screen.findByRole('heading', { name: /practice projects gallery/i })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /hybrid \/ evolution/i }));
    fireEvent.click(screen.getByRole('button', { name: /folder layout/i }));
    expect(screen.getByText(/strangler-capstone\//i)).toBeInTheDocument();
    projectsVisit.unmount();

    const projectsRefreshed = renderAt('/projects');
    expect(await screen.findByRole('tab', { name: /hybrid \/ evolution/i })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(screen.getByText(/strangler-capstone\//i)).toBeInTheDocument();
    projectsRefreshed.unmount();
  });
});
