import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { AppRoutes } from '../App';
import { CodeComparison } from '../components/CodeComparison';
import { ARCHITECTURE_BY_ID } from '../data';
import { writeUiState, clearPersistedUiState } from '../hooks/usePersistedState';
import { getRouteSeoMeta, PRERENDER_ROUTES } from '../routes/seoMeta';
import { renderRoute } from '../entry-server';
import { HIGHLIGHTED_CODE_BY_ID, HIGHLIGHT_PALETTE } from 'virtual:highlighted-code';

function LocationProbe() {
  const { pathname, search } = useLocation();
  return <output data-testid="location-probe">{`${pathname}${search}`}</output>;
}

describe('Vite optimizations: pre-highlighting, SEO metadata, prerendering, and deep links', () => {
  beforeEach(() => {
    clearPersistedUiState();
    window.localStorage.clear();
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  });

  it('pre-highlights every code comparison with Night Owl colors at build time', () => {
    expect(HIGHLIGHT_PALETTE.length).toBeGreaterThanOrEqual(5);

    const sampleItem = ARCHITECTURE_BY_ID['modular-monolith'].codeComparisons[0];
    expect(HIGHLIGHTED_CODE_BY_ID[sampleItem.id]?.problem.length).toBeGreaterThan(5);
    expect(HIGHLIGHTED_CODE_BY_ID[sampleItem.id]?.refactored.length).toBeGreaterThan(5);

    const { container } = render(<CodeComparison item={sampleItem} />);
    const coloredTokens = container.querySelectorAll('pre span[style*="color"]');
    expect(coloredTokens.length).toBeGreaterThan(10);
  });

  it('provides unique titles, descriptions, and canonical URLs for all 12 prerender routes', () => {
    expect(PRERENDER_ROUTES).toHaveLength(12);
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    const canonicals = new Set<string>();

    for (const route of PRERENDER_ROUTES) {
      const meta = getRouteSeoMeta(route);
      expect(meta.title.length).toBeGreaterThan(10);
      expect(meta.description.length).toBeGreaterThan(40);
      expect(meta.canonicalUrl).toMatch(/^https:\/\/backend-architecture-course\.web\.app\//);
      titles.add(meta.title);
      descriptions.add(meta.description);
      canonicals.add(meta.canonicalUrl);
    }

    expect(titles.size).toBe(12);
    expect(descriptions.size).toBe(12);
    expect(canonicals.size).toBe(12);
  });

  it('prerenders module routes with full sections and no loading skeleton', () => {
    const { html, meta } = renderRoute('/modules/serverless');
    expect(meta.title).toContain('Serverless');
    expect(html).toContain('On-Demand Image &amp; Document Processing Pipeline');
    expect(html).toContain('Problematic vs. Refactored Examples');
    expect(html).toContain('Self-Paced Serverless Projects');
    expect(html).not.toContain('data-route-placeholder');
    expect(html).not.toContain('Loading code comparison');
  });

  it('supports deep links for module steps, compare tabs, simulator scenarios, and term drawer', async () => {
    // 1. Module step deep link opens the requested step and updates ?step= via sidebar step links
    const modRender = render(
      <MemoryRouter initialEntries={['/modules/microservices?step=code']}>
        <LocationProbe />
        <AppRoutes />
      </MemoryRouter>
    );
    expect(await screen.findByText(/Problematic vs\. Refactored Examples/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /step 3 of 6/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /all sections/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /open navigation sidebar/i }));
    expect(screen.getByRole('link', { name: /3\. code/i })).toHaveAttribute('aria-current', 'page');
    fireEvent.click(screen.getByRole('link', { name: /4\. dos & don'ts/i }));
    expect(screen.getByTestId('location-probe')).toHaveTextContent(
      '/modules/microservices?step=practices'
    );
    modRender.unmount();

    // 2. Compare step deep link opens the requested tab without an All Sections toggle, and Next advances traffic tier before next step
    const compareRender = render(
      <MemoryRouter initialEntries={['/compare?step=sizing-adr']}>
        <LocationProbe />
        <AppRoutes />
      </MemoryRouter>
    );
    expect(
      await screen.findByRole('heading', {
        name: /5-minute back-of-the-envelope sizing estimator/i,
      })
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /all sections/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /3\. cost intuition/i }));
    expect(screen.getByTestId('location-probe')).toHaveTextContent('/compare?step=cost');
    // Cost step: Next advances 10k -> 10M before moving to Step 4 (sizing-adr)
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(screen.getByRole('button', { name: /10M req \/ mo/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByTestId('location-probe')).toHaveTextContent('/compare?step=cost');
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(screen.getByTestId('location-probe')).toHaveTextContent('/compare?step=sizing-adr');
    compareRender.unmount();

    // 3. Simulator scenario deep link (?scenario=sim-fintech-platform) updates on scenario switch
    const simRender = render(
      <MemoryRouter initialEntries={['/simulator?scenario=sim-fintech-platform']}>
        <LocationProbe />
        <AppRoutes />
      </MemoryRouter>
    );
    expect(await screen.findByText(/Multi-Product Regulated Fintech Platform/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /next case/i }));
    expect(screen.getByTestId('location-probe').textContent).toMatch(
      /^\/simulator\?scenario=sim-/
    );
    expect(screen.getByTestId('location-probe')).not.toHaveTextContent('sim-fintech-platform');
    simRender.unmount();

    // 4. Term drawer deep link syncs via React Router without redirecting away or resetting scroll
    writeUiState('lastRoute', '/modules/serverless');
    const scrollSpy = vi.fn();
    window.scrollTo = scrollSpy as unknown as typeof window.scrollTo;
    const termRender = render(
      <MemoryRouter initialEntries={['/?term=rls']}>
        <LocationProbe />
        <AppRoutes />
      </MemoryRouter>
    );
    expect(
      await screen.findByRole('dialog', { name: /RLS — Row-Level Security/i })
    ).toBeInTheDocument();
    expect(await screen.findByText(/In Plain English/i)).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', {
        name: /learn how to choose & design backend architectures/i,
      })
    ).toBeInTheDocument();
    const scrollCallsBeforeClose = scrollSpy.mock.calls.length;

    fireEvent.click(screen.getByRole('button', { name: /close term explanation drawer/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByTestId('location-probe')).toHaveTextContent(/^\/$/);
    expect(scrollSpy.mock.calls.length).toBe(scrollCallsBeforeClose);
    termRender.unmount();

    // 5. Prototype-key slugs redirect safely instead of crashing the loader
    const protoRender = render(
      <MemoryRouter initialEntries={['/modules/toString']}>
        <LocationProbe />
        <AppRoutes />
      </MemoryRouter>
    );
    expect(
      await screen.findByRole('heading', {
        name: /learn how to choose & design backend architectures/i,
      })
    ).toBeInTheDocument();
    protoRender.unmount();
  });
});
