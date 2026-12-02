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

describe('AppRoutes integration — foundations and diagrams', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.scrollTo = (() => {}) as typeof window.scrollTo;
  });

  it('renders Foundations page via sidebar sub-items and interactive resilience labs', async () => {
    const { container } = renderAt('/foundations');
    expect(
      await screen.findByRole('heading', { name: /backend architecture foundations/i })
    ).toBeInTheDocument();
    const main = container.querySelector('main') as HTMLElement;
    const header = container.querySelector('main header') as HTMLElement;
    expect(main).not.toBeNull();
    expect(header).not.toBeNull();
    expect(header).not.toHaveTextContent(/module 0/i);
    expect(main).not.toHaveTextContent(/1\. building blocks/i);
    expect(container.querySelector('main .rounded-lg.border')).toBeNull();
    expect(document.title).toBe(
      'Building Blocks · Foundations · Interactive Backend Architectures Course'
    );
    // Page-level first nav tabs were moved into the sidebar
    expect(screen.queryByRole('tab', { name: /1\. building blocks/i })).not.toBeInTheDocument();

    // Open sidebar and verify Foundations sub-items
    fireEvent.click(screen.getByRole('button', { name: /open navigation sidebar/i }));
    expect(screen.getByRole('link', { name: /1\. building blocks/i })).toHaveAttribute(
      'aria-current',
      'page'
    );

    // Navigate to Step 2 (Interactive Labs) via sidebar sub-item
    fireEvent.click(screen.getByRole('link', { name: /2\. interactive labs/i }));
    expect(document.title).toBe(
      'Interactive Labs · Foundations · Interactive Backend Architectures Course'
    );
    fireEvent.click(screen.getByRole('button', { name: /trigger 10x flash spike/i }));
    expect(screen.getByText(/OVERLOADED \(503 Errors!\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Absorbing Spike Smoothly/i)).toBeInTheDocument();
    expect(container.querySelector('main .rounded-lg.border')).toBeNull();

    // Switch to Circuit Breaker lab and trip it open
    fireEvent.click(screen.getByRole('tab', { name: /lab 2 · circuit breaker states/i }));
    const failBtn = screen.getByRole('button', { name: /inject downstream failure/i });
    fireEvent.click(failBtn);
    fireEvent.click(failBtn);
    fireEvent.click(failBtn);
    expect(screen.getByText(/OPEN \(Fail-Fast Fallback\)/i)).toBeInTheDocument();

    // Switch to Availability & Outbox lab and simulate crash
    fireEvent.click(screen.getByRole('tab', { name: /lab 3 · availability math/i }));
    fireEvent.click(screen.getByRole('button', { name: /simulate crash right after db commit/i }));
    expect(screen.getByText(/Event Lost!/i)).toBeInTheDocument();
    expect(screen.getByText(/Zero Loss!/i)).toBeInTheDocument();

    // Navigate to Step 3 (Languages & Databases) via sidebar sub-item
    fireEvent.click(screen.getByRole('button', { name: /open navigation sidebar/i }));
    fireEvent.click(screen.getByRole('link', { name: /3\. languages & databases/i }));
    expect(document.title).toBe(
      'Languages & Databases · Foundations · Interactive Backend Architectures Course'
    );
    const tableHeading = screen.getByRole('heading', { name: /backend languages comparison table/i });
    const explainerHeading = screen.getByRole('heading', { name: /backend languages explainers/i });
    expect(
      tableHeading.compareDocumentPosition(explainerHeading) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(container.querySelector('main .rounded-lg.border')).toBeNull();

    // Table metric badges reveal full explanations in portaled tooltips without cramping cells
    const goMaintainabilityBadge = screen.getByRole('button', {
      name: /go maintainability: very high/i,
    });
    fireEvent.mouseEnter(goMaintainabilityBadge);
    const metricTooltip = screen.getByRole('tooltip');
    expect(metricTooltip).toHaveTextContent(/gofmt/i);
    expect(metricTooltip.parentElement).toBe(document.body);
    fireEvent.mouseLeave(goMaintainabilityBadge);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    // Clicking pins the tooltip for touch/keyboard users, hovering another cell replaces it, and Escape dismisses it
    fireEvent.click(goMaintainabilityBadge);
    expect(screen.getByRole('tooltip')).toHaveTextContent(/gofmt/i);
    const goColdStartBadge = screen.getByRole('button', {
      name: /go cold start time: very fast/i,
    });
    fireEvent.mouseEnter(goColdStartBadge);
    const activeTooltips = screen.getAllByRole('tooltip');
    expect(activeTooltips).toHaveLength(1);
    expect(activeTooltips[0]).toHaveTextContent(/20 to 100 ms/i);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    // Accordion headers omit short descriptions and expanded bodies avoid repeating table categories
    const goTrigger = screen.getByRole('button', { name: /go\s+net\/http/i });
    expect(goTrigger).toHaveAttribute('aria-expanded', 'false');
    expect(goTrigger.textContent).not.toMatch(/high-throughput microservices/i);
    fireEvent.click(goTrigger);
    expect(goTrigger).toHaveAttribute('aria-expanded', 'true');
    const goPanel = document.getElementById(goTrigger.getAttribute('aria-controls') ?? '');
    expect(goPanel).not.toBeNull();
    expect(goPanel).toHaveTextContent(/goroutines/i);
    expect(goPanel).toHaveTextContent(/best fit for/i);
    expect(goPanel).toHaveTextContent(/watch out:/i);
    expect(goPanel).not.toHaveTextContent(/cold start time/i);
    expect(goPanel).not.toHaveTextContent(/config & engineering overhead/i);

    // Switch to Database Services view and verify comparison table + accordion
    fireEvent.click(screen.getByRole('button', { name: /databases \(7\)/i }));
    expect(
      screen.getByRole('heading', { name: /database services comparison table/i })
    ).toBeInTheDocument();
    const dynamoTrigger = screen.getByRole('button', {
      name: /managed key-value nosql\s+amazon dynamodb/i,
    });
    expect(dynamoTrigger).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(dynamoTrigger);
    expect(dynamoTrigger).toHaveAttribute('aria-expanded', 'true');

    // Navigate to Step 4 (Quick Glossary) via sidebar sub-item
    fireEvent.click(screen.getByRole('button', { name: /open navigation sidebar/i }));
    fireEvent.click(screen.getByRole('link', { name: /4\. quick glossary/i }));
    expect(document.title).toBe(
      'Quick Glossary · Foundations · Interactive Backend Architectures Course'
    );
    expect(
      screen.getByRole('heading', { name: /architecture terms you'll hear everywhere/i })
    ).toBeInTheDocument();
    expect(container.querySelector('main .rounded-lg.border')).toBeNull();
  });

  it('renders visual diagrams selectively where they aid understanding', async () => {
    // 1. Foundations: first block (client-http) stays clean without redundant SVG; caching renders its Cache-Aside diagram
    const foundations = renderAt('/foundations');
    expect(
      await screen.findByRole('heading', { name: /backend architecture foundations/i })
    ).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /block 1 of/i }));
    fireEvent.click(screen.getByRole('button', { name: /7\. caching/i }));
    expect(
      screen.getByRole('img', { name: /cache-aside diagram showing cache hit and cache miss/i })
    ).toBeInTheDocument();
    foundations.unmount();

    // 2. Microservices Step 2 shows Saga forward + compensating actions diagram
    const ms = renderAt('/modules/microservices');
    expect(await screen.findByRole('heading', { level: 1, name: 'Microservices' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /open navigation sidebar/i }));
    fireEvent.click(screen.getByRole('link', { name: /2\. visual flow/i }));
    expect(
      screen.getByRole('img', { name: /saga workflow diagram showing reserve stock/i })
    ).toBeInTheDocument();
    ms.unmount();

    // 3. Compare page shows Decision Flowchart (Step 1) and Strangler Fig diagram (Step 2)
    const compare = renderAt('/compare');
    expect(
      await screen.findByRole('img', { name: /decision flowchart showing when to choose/i })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /2\. hybrids & strangler fig/i }));
    expect(
      screen.getByRole('img', { name: /three-stage strangler fig migration diagram/i })
    ).toBeInTheDocument();
    compare.unmount();
  });

  it('advances Foundations Next button through labs and stack tabs before moving to the next section', async () => {
    renderAt('/foundations/labs');
    expect(
      await screen.findByRole('tab', { name: /lab 1 · traffic spike/i })
    ).toHaveAttribute('aria-selected', 'true');

    // Labs: Lab 1 -> Lab 2 -> Lab 3 -> Languages & Databases (Languages tab)
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(screen.getByRole('tab', { name: /lab 2 · circuit breaker/i })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(screen.getByRole('tab', { name: /lab 3 · availability math/i })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(
      await screen.findByRole('heading', { name: /backend languages & database services/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /languages/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    // Languages & Databases: Languages -> Databases -> Quick Glossary
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(screen.getByRole('button', { name: /databases/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(
      await screen.findByRole('heading', { name: /architecture terms you'll hear everywhere/i })
    ).toBeInTheDocument();
  });
});
