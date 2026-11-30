import { describe, it, expect } from 'vitest';
import { render } from '../src/entry-server';
import { GLOSSARY } from '../src/glossary/glossary';
import { NOT_FOUND, ROUTES, linkFrom, routeFor } from '../src/site/routes';
import { shareCard } from '../src/site/share';

/**
 * The glossary page (`/glossary/`, CONTEXT.md "Glossary"): the words a newcomer meets, one
 * entry each, every entry addressable by its own fragment.
 */

const html = () => render(routeFor('glossary/')!).html;
const text = (s: string) => s.replace(/<[^>]+>/g, '').replaceAll('&#x27;', "'").replaceAll('&amp;', '&');

describe('the glossary page', () => {
  it('is published at glossary/', () => {
    expect(ROUTES).toContainEqual({ path: 'glossary/', page: 'glossary' });
  });

  it('lands /glossary/#screen-reader on the screen reader definition', () => {
    const entry = html().match(/<dt id="screen-reader"[^>]*>(.*?)<\/dt>\s*<dd>(.*?)<\/dd>/s);
    expect(entry).not.toBeNull();
    expect(text(entry![1]!)).toBe('Screen reader');
    expect(text(entry![2]!)).toMatch(/reads/i);
  });

  it('lists every entry, in order, each under its own id', () => {
    const ids = [...html().matchAll(/<dt id="([^"]+)"/g)].map((m) => m[1]);
    expect(ids).toEqual(GLOSSARY.map((e) => e.id));
  });
});

describe('the glossary entries', () => {
  it('each have a fragment id of lower case words joined by hyphens, used once', () => {
    for (const { id } of GLOSSARY) expect(id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    expect(new Set(GLOSSARY.map((e) => e.id)).size).toBe(GLOSSARY.length);
    expect(new Set(GLOSSARY.map((e) => e.term.toLowerCase())).size).toBe(GLOSSARY.length);
  });

  it('define the words the newcomer meets (spec #98, story 27)', () => {
    const ids = GLOSSARY.map((e) => e.id);
    for (const id of ['accessibility', 'screen-reader', 'wcag', 'success-criterion', 'level', 'contrast-ratio', 'reflow', 'ada'])
      expect(ids).toContain(id);
    expect(GLOSSARY.length).toBeGreaterThanOrEqual(20);
  });
});

describe('the glossary page, found and shared', () => {
  it('draws its breadcrumb: Home, then Glossary as the current page', () => {
    const trail = html().match(/<nav class="trail" aria-label="Breadcrumb">(.*?)<\/nav>/s)?.[1] ?? '';
    expect(trail).toContain('>Home</a>');
    expect(trail).toContain('<span aria-current="page">Glossary</span>');
  });

  it('carries the site share card', () => {
    expect(shareCard(routeFor('glossary/')!)).toEqual(shareCard(routeFor('about/')!));
  });
});

describe('the site navigation', () => {
  // Renders every route, which can pass vitest's 5 s default on a loaded machine.
  it('links to the glossary from the footer of every page', { timeout: 60_000 }, () => {
    for (const route of [...ROUTES, NOT_FOUND]) {
      const footer = render(route).html.split('<footer')[1] ?? '';
      expect(footer, route.path).toContain(`href="${linkFrom(route, 'glossary/')}">Glossary</a>`);
    }
  });
});
