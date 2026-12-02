import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { ALL_PRACTICE_PROJECTS } from '../data';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>
  );
}

describe('AppRoutes integration — core pages', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.scrollTo = (() => {}) as typeof window.scrollTo;
  });

  it('renders Home page and links to Foundations, Simulator, and Projects', async () => {
    const { container } = renderAt('/');
    expect(
      await screen.findByRole('heading', {
        name: /learn how to choose & design backend architectures/i,
      })
    ).toBeInTheDocument();
    expect(container.querySelector('main .rounded-lg.border')).not.toBeNull();
    expect(screen.getByRole('link', { name: /start with foundations/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /try decision simulator/i })).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: new RegExp(`browse ${ALL_PRACTICE_PROJECTS.length} practice projects`, 'i'),
      })
    ).toBeInTheDocument();
    expect(document.title).toBe('Interactive Backend Architectures Course');
  });

  it('opens the auto-hiding sidebar via the left edge trigger and toggles Calm Motion', async () => {
    renderAt('/');
    await screen.findByRole('heading', {
      name: /learn how to choose & design backend architectures/i,
    });
    const edgeTrigger = screen.getByRole('button', { name: /open navigation sidebar/i });
    expect(edgeTrigger).toHaveAttribute('aria-expanded', 'false');

    fireEvent.mouseEnter(edgeTrigger);
    expect(edgeTrigger).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(screen.getByRole('button', { name: /calm motion/i }));
    expect(document.documentElement.classList.contains('calm-motion')).toBe(true);

    expect(screen.queryByRole('button', { name: /focus mode/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /close navigation menu/i }));
    expect(edgeTrigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders Compare page and highlights matching architectures on priority selection', async () => {
    const { container } = renderAt('/compare');
    expect(
      await screen.findByRole('heading', { name: /compare all 4 backend architectures/i })
    ).toBeInTheDocument();
    expect(container.querySelector('main .rounded-lg.border')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /spiky traffic \/ zero idle cost/i }));
    expect(screen.getAllByText(/★ Strong Match/i).length).toBe(2);

    fireEvent.click(screen.getByRole('tab', { name: /2\. hybrids & strangler fig/i }));
    expect(
      screen.getByRole('heading', { name: /the strangler fig pattern/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/splitting the shared database safely/i)).toBeInTheDocument();
    expect(container.querySelector('main .rounded-lg.border')).toBeNull();

    fireEvent.click(screen.getByRole('tab', { name: /3\. cost intuition/i }));
    expect(
      screen.getByRole('heading', { name: /cloud cost intuition/i })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /10m req \/ mo/i }));
    expect(screen.getByText(/\$120 – \$350 \/ mo/i)).toBeInTheDocument();
    expect(container.querySelector('main .rounded-lg.border')).toBeNull();

    fireEvent.click(screen.getByRole('tab', { name: /4\. sizing & adr kit/i }));
    expect(
      screen.getByRole('heading', { name: /5-minute back-of-the-envelope sizing estimator/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /lightweight architecture decision record \(adr\) template/i })
    ).toBeInTheDocument();
    expect(container.querySelector('main .rounded-lg.border')).toBeNull();
  });

  it('renders Practice Projects gallery, filters by difficulty and Hybrid tab, and toggles milestones', async () => {
    const totalMilestones = ALL_PRACTICE_PROJECTS.reduce((sum, p) => sum + p.milestones.length, 0);
    const { container } = renderAt('/projects');
    expect(
      await screen.findByRole('heading', { name: /practice projects gallery/i })
    ).toBeInTheDocument();
    expect(container.querySelector('main .rounded-lg.border')).toBeNull();

    fireEvent.click(screen.getByRole('tab', { name: /hybrid \/ evolution/i }));
    expect(
      screen.getByRole('heading', { name: /strangler fig capstone/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /^all \(/i }));
    fireEvent.click(screen.getByRole('button', { name: /^starter$/i }));
    expect(screen.getAllByText(/Starter Project/i).length).toBe(4);
    expect(screen.queryByText(/Stretch Project/i)).not.toBeInTheDocument();

    const firstMilestone = screen.getByRole('button', {
      name: /set up the 3 domain module folders/i,
    });
    fireEvent.click(firstMilestone);
    expect(
      screen.getByText(new RegExp(`1 / ${totalMilestones} Milestones Checked`, 'i'))
    ).toBeInTheDocument();
  });
});
