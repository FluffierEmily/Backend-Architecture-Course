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

  it('renders all 4 architecture module pages with sidebar step nav and lowest-level Next navigation', async () => {
    const slugs = [
      { slug: 'modular-monolith', heading: 'Modular Monolith' },
      { slug: 'microservices', heading: 'Microservices' },
      { slug: 'serverless', heading: 'Serverless' },
      { slug: 'event-driven', heading: 'Event-Driven Architecture (EDA)' },
    ];

    for (const { slug, heading } of slugs) {
      const { container, unmount } = renderAt(`/modules/${slug}`);
      expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
      // First-level step nav lives in the sidebar, not as an in-page Step X of 6 dropdown or tabs
      expect(screen.queryByRole('button', { name: /step 1 of 6/i })).not.toBeInTheDocument();
      expect(
        screen.getByRole('heading', { level: 2, name: /overview & real-world story/i })
      ).toBeInTheDocument();
      expect(screen.queryByRole('tab', { name: /1\. story/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /all sections/i })).not.toBeInTheDocument();
      expect(
        screen.queryByRole('heading', { level: 2, name: /problematic vs\. refactored examples/i })
      ).not.toBeInTheDocument();
      expect(container.querySelector('main .rounded-lg.border')).toBeNull();

      // Open sidebar and confirm step sub-items are rendered with 1. Story active
      fireEvent.click(screen.getByRole('button', { name: /open navigation sidebar/i }));
      expect(screen.getByRole('link', { name: /1\. story/i })).toHaveAttribute(
        'aria-current',
        'page'
      );
      fireEvent.click(screen.getByRole('button', { name: /close navigation menu/i }));

      // Stepping forward with "Next" from Step 1 reveals Step 2 (Visual Flow & Patterns)
      fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
      expect(screen.getByRole('button', { name: /simulate failure \/ spike/i })).toBeInTheDocument();
      expect(screen.getByText(/Pattern 1 of/i)).toBeInTheDocument();
      expect(container.querySelector('main .rounded-lg.border')).toBeNull();

      // Clicking "Next" on Pattern 1 advances to Pattern 2 (lowest nav level) instead of skipping to Step 3
      fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
      expect(screen.getByText(/Pattern 2 of/i)).toBeInTheDocument();
      expect(
        screen.queryByRole('heading', { level: 2, name: /problematic vs\. refactored examples/i })
      ).not.toBeInTheDocument();

      // Jump to Step 3 (Code) via sidebar link and verify cardless code step renders
      fireEvent.click(screen.getByRole('button', { name: /open navigation sidebar/i }));
      fireEvent.click(screen.getByRole('link', { name: /3\. code/i }));
      expect(await screen.findByText(/Problematic vs\. Refactored Examples/i)).toBeInTheDocument();
      expect(container.querySelector('main .rounded-lg.border')).toBeNull();
      unmount();
    }
  });

  it('advances through every lowest-level step before moving to the next parent module step', async () => {
    const { unmount } = renderAt('/modules/serverless?step=code');
    expect(await screen.findByText(/Example 1 of 3/i)).toBeInTheDocument();

    // Code step: Example 1 -> 2 -> 3 -> Step 4 (Practices: Best Practices)
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(screen.getByText(/Example 2 of 3/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(screen.getByText(/Example 3 of 3/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(
      screen.getByRole('heading', { level: 2, name: /best practices & pitfalls/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /best practices/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    // Practices step: Best Practices -> Common Pitfalls -> Step 5 (Checks: Check 1)
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(screen.getByRole('button', { name: /common pitfalls/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(screen.getByRole('heading', { level: 2, name: /test your intuition/i })).toBeInTheDocument();
    expect(screen.getByText(/Check 1 of 2/i)).toBeInTheDocument();

    // Checks step: Check 1 -> Check 2 -> Step 6 (Projects)
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(screen.getByText(/Check 2 of 2/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(
      screen.getByRole('heading', { level: 2, name: /self-paced serverless projects/i })
    ).toBeInTheDocument();
    unmount();
  });

  it('persists the active page and selected elements across a simulated page refresh', async () => {
    // 1. Open Serverless module, go to Step 3 (Code) via sidebar nav, switch to Example 2 & Annotation 2
    const firstVisit = renderAt('/modules/serverless');
    expect(await screen.findByRole('heading', { level: 1, name: 'Serverless' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /open navigation sidebar/i }));
    fireEvent.click(screen.getByRole('link', { name: /3\. code/i }));
    fireEvent.click(await screen.findByRole('button', { name: /next code example/i }));
    expect(screen.getByText(/Example 2 of 3/i)).toBeInTheDocument();

    const secondHighlightLine = await screen.findByTitle('Check line 13');
    fireEvent.click(secondHighlightLine);
    expect(secondHighlightLine).toHaveAttribute('aria-expanded', 'true');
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
