import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CourseText } from '../components/CourseText';
import { TermDrawer } from '../components/TermDrawer';
import { TermDrawerProvider } from '../context/TermDrawerContext';
import { ABBREVIATION_BY_ID, ABBREVIATIONS } from '../data/abbreviations';

function renderWithDrawer(text: string) {
  return render(
    <TermDrawerProvider>
      <p>
        <CourseText text={text} />
      </p>
      <TermDrawer />
    </TermDrawerProvider>
  );
}

describe('Abbreviation tooltips and right-side TermDrawer', () => {
  it('shows a tooltip on hover and opens the right-side drawer with usage and code on click', async () => {
    renderWithDrawer('Use Postgres RLS and JWTs to keep B2B SaaS APIs safe.');

    // Hovering RLS displays its tooltip portaled to document.body above all other layers
    const rlsTrigger = screen.getByRole('button', { name: 'RLS' });
    fireEvent.mouseEnter(rlsTrigger);
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent(/Row-Level Security/i);
    expect(tooltip).toHaveTextContent(/Click for usage & example code/i);
    expect(tooltip.parentElement).toBe(document.body);
    expect(tooltip.className).toContain('z-[100]');

    // Clicking RLS opens the right-side drawer with explanation, usage, example code, and official links
    fireEvent.click(rlsTrigger);
    const dialog = screen.getByRole('dialog', { name: /RLS — Row-Level Security/i });
    expect(dialog).toBeInTheDocument();
    expect(await screen.findByText(/In Plain English/i)).toBeInTheDocument();
    expect(dialog).toHaveTextContent(/How It’s Used in Backends/i);
    expect(dialog).toHaveTextContent(/SET LOCAL/);
    const officialLink = screen.getByRole('link', { name: /PostgreSQL Row Security Policies Docs/i });
    expect(officialLink).toHaveAttribute(
      'href',
      'https://www.postgresql.org/docs/current/ddl-rowsecurity.html'
    );
    expect(officialLink).toHaveAttribute('target', '_blank');
    expect(officialLink).toHaveAttribute('rel', 'noopener noreferrer');

    // Clicking a related term switches drawer content and shows Back navigation
    const idorButton = screen.getByRole('button', { name: /IDOR/i });
    fireEvent.click(idorButton);
    expect(
      screen.getByRole('dialog', { name: /IDOR — Insecure Direct Object Reference/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Back to RLS/i })).toBeInTheDocument();

    // Going back returns to RLS, and Escape closes the drawer
    fireEvent.click(screen.getByRole('button', { name: /Back to RLS/i }));
    expect(screen.getByRole('dialog', { name: /RLS — Row-Level Security/i })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows tooltips for everyday abbreviations without making them drawer buttons', () => {
    renderWithDrawer('Export a PDF report for B2B clients.');

    // PDF and B2B should not be clickable buttons, yet hovering still shows a tooltip
    expect(screen.queryByRole('button', { name: 'PDF' })).not.toBeInTheDocument();
    const pdfSpan = screen.getByText('PDF');
    fireEvent.mouseEnter(pdfSpan);
    expect(screen.getByRole('tooltip')).toHaveTextContent(/Portable Document Format/i);
  });

  it('renders inline backtick code spans cleanly without false abbreviation splits inside code', () => {
    renderWithDrawer('Send `POST /api/orders` over HTTPS with a valid UUID.');

    expect(screen.getByText('POST /api/orders').tagName).toBe('CODE');
    expect(screen.getByRole('button', { name: 'HTTPS' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'UUID' })).toBeInTheDocument();
  });

  it('renders **bold** prose spans (including nested abbreviations) without breaking exponentiation in code', () => {
    renderWithDrawer(
      'Capture the **raw request buffer** and pick **SQL** before computing `500 * 2 ** attempt`.'
    );

    const rawBuffer = screen.getByText('raw request buffer');
    expect(rawBuffer.tagName).toBe('STRONG');
    expect(screen.getByRole('button', { name: 'SQL' }).closest('strong')).not.toBeNull();
    expect(screen.getByText('500 * 2 ** attempt').tagName).toBe('CODE');
  });

  it('shows tooltips and drawers with official links for frameworks and technologies', async () => {
    renderWithDrawer(
      'Run Fastify on Node.js with PostgreSQL, BullMQ, and Cloudflare Workers via Docker Compose.'
    );

    // Multi-word technologies match cleanly instead of splitting into shorter tokens
    expect(screen.getByRole('button', { name: 'Cloudflare Workers' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Docker Compose' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Node.js' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'PostgreSQL' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'BullMQ' })).toBeInTheDocument();

    const fastifyTrigger = screen.getByRole('button', { name: 'Fastify' });
    fireEvent.mouseEnter(fastifyTrigger);
    expect(screen.getByRole('tooltip')).toHaveTextContent(/High-Performance Node\.js Web Framework/i);

    fireEvent.click(fastifyTrigger);
    const dialog = screen.getByRole('dialog', { name: /Fastify — High-Performance Node\.js Web Framework/i });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveTextContent(/Framework & Tech/i);
    const docsLink = await screen.findByRole('link', { name: /Fastify Official Documentation/i });
    expect(docsLink).toHaveAttribute('href', 'https://fastify.dev/docs/latest/');
    expect(docsLink).toHaveAttribute('target', '_blank');
    expect(docsLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('validates that every entry has unique tokens, valid relatedTerms, and https official links', () => {
    expect(ABBREVIATIONS.length).toBeGreaterThanOrEqual(130);
    const seenIds = new Set<string>();
    const seenTokens = new Set<string>();

    for (const entry of ABBREVIATIONS) {
      expect(seenIds.has(entry.id), `Duplicate term id "${entry.id}"`).toBe(false);
      seenIds.add(entry.id);

      for (const token of [entry.term, ...(entry.aliases ?? [])]) {
        expect(seenTokens.has(token), `Duplicate token "${token}" on "${entry.id}"`).toBe(false);
        seenTokens.add(token);
      }

      expect(entry.fullName.length).toBeGreaterThan(2);
      expect(entry.shortTooltip.length).toBeGreaterThan(10);

      if (entry.drawer) {
        expect(
          entry.drawer.officialLinks?.length ?? 0,
          `Missing officialLinks on drawer-enabled entry "${entry.id}"`
        ).toBeGreaterThanOrEqual(1);

        for (const link of entry.drawer.officialLinks ?? []) {
          expect(link.label.length).toBeGreaterThan(2);
          expect(link.url, `Invalid official link URL on "${entry.id}"`).toMatch(/^https:\/\//);
        }

        if (entry.drawer.relatedTerms) {
          for (const relId of entry.drawer.relatedTerms) {
            const target = ABBREVIATION_BY_ID[relId];
            expect(target, `Missing relatedTerm "${relId}" on "${entry.id}"`).toBeDefined();
            expect(
              target?.drawer,
              `relatedTerm "${relId}" on "${entry.id}" should have a drawer`
            ).toBeDefined();
          }
        }
      }
    }
  });
});
