import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';

// Route integration tests do not need full Prism tokenization across 24 code panels;
// real prism-react-renderer highlighting is covered in CodeComparison.test.tsx.
vi.mock('prism-react-renderer', () => ({
  themes: { nightOwl: {} },
  Highlight: ({
    code,
    children,
  }: {
    code: string;
    children: (props: {
      tokens: { content: string }[][];
      getLineProps: () => Record<string, never>;
      getTokenProps: (input: { token: { content: string } }) => { children: string };
    }) => ReactNode;
  }) =>
    children({
      tokens: code.split('\n').map((line) => [{ content: line }]),
      getLineProps: () => ({}),
      getTokenProps: ({ token }) => ({ children: token.content }),
    }),
}));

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

  it('renders all 4 architecture module pages with guided steps and All Sections mode', async () => {
    const slugs = [
      { slug: 'modular-monolith', heading: 'Modular Monolith' },
      { slug: 'microservices', heading: 'Microservices' },
      { slug: 'serverless', heading: 'Serverless' },
      { slug: 'event-driven', heading: 'Event-Driven Architecture (EDA)' },
    ];

    for (const { slug, heading } of slugs) {
      const { unmount } = renderAt(`/modules/${slug}`);
      expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
      // Guided Steps starts cleanly on Step 1 (Story)
      expect(screen.getByText(/Step 1 of 6/i)).toBeInTheDocument();

      // Switching to All Sections reveals diagram and code comparisons together
      fireEvent.click(screen.getByRole('button', { name: /all sections/i }));
      expect(await screen.findByText(/Problematic vs\. Refactored Examples/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /simulate failure \/ spike/i })).toBeInTheDocument();
      unmount();
    }
  });

  it('persists the active page and selected elements across a simulated page refresh', async () => {
    // 1. Open Serverless module, go to Step 3 (Code), switch to Example 2 & Annotation 2
    const firstVisit = renderAt('/modules/serverless');
    expect(await screen.findByRole('heading', { level: 1, name: 'Serverless' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /3\. code/i }));
    fireEvent.click(await screen.findByRole('button', { name: /next code example/i }));
    expect(screen.getByText(/Example 2 of 3/i)).toBeInTheDocument();

    const secondFocusTab = await screen.findByRole('tab', { name: /2\. clear async contract/i });
    fireEvent.click(secondFocusTab);
    expect(secondFocusTab).toHaveAttribute('aria-selected', 'true');

    firstVisit.unmount();

    // 2. Simulate reopening/refreshing at root '/' -> auto-restores Serverless + Step 3 + Example 2 + Annotation 2
    const refreshed = renderAt('/');
    expect(await screen.findByRole('heading', { level: 1, name: 'Serverless' })).toBeInTheDocument();
    expect(await screen.findByText(/Example 2 of 3/i)).toBeInTheDocument();
    expect(await screen.findByRole('tab', { name: /2\. clear async contract/i })).toHaveAttribute(
      'aria-selected',
      'true'
    );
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
