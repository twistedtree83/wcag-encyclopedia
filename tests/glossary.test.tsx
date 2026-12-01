import { describe, it, expect } from 'vitest';
import { render } from '../src/entry-server';
import { GLOSSARY } from '../src/glossary/glossary';
import { NOT_FOUND, ROUTES, linkFrom, routeFor } from '../src/site/routes';
import { shareCard } from '../src/site/share';
import { find, findAll, parseMarkup, tag, textOf } from './markup';

/**
 * The glossary page (`/glossary/`, CONTEXT.md "Glossary"): the words a newcomer meets, one
 * entry each, every entry addressable by its own fragment.
 */

const html = () => render(routeFor('glossary/')!).html;
/** The part of a page from `<tag` to `</tag>`, read as markup (ADR 0003). */
const part = (doc: string, name: string) =>
  parseMarkup(doc.slice(doc.indexOf(`<${name}`), doc.indexOf(`</${name}>`) + name.length + 3));

describe('the glossary page', () => {
  it('is published at glossary/', () => {
    expect(ROUTES).toContainEqual({ path: 'glossary/', page: 'glossary' });
  });

  it('lands /glossary/#screen-reader on the screen reader definition', () => {
    // The element holding the entry's term and its definition.
    const entry = find(part(html(), 'main'), (el) =>
      el.children.some((c) => typeof c !== 'string' && c.tag === 'dt' && c.attrs.id === 'screen-reader'),
    );
    expect(entry).toBeDefined();
    expect(textOf(find(entry!, tag('dt'))!)).toBe('Screen reader');
    expect(textOf(find(entry!, tag('dd'))!)).toMatch(/reads/i);
  });

  it('lists every entry, in order, each under its own id', () => {
    const ids = findAll(part(html(), 'main'), tag('dt')).map((dt) => dt.attrs.id);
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
    const trail = find(part(html(), 'main'), (el) => el.attrs['aria-label'] === 'Breadcrumb')!;
    expect(findAll(trail, tag('a')).map(textOf)).toEqual(['Home']);
    const current = find(trail, (el) => el.attrs['aria-current'] === 'page')!;
    expect([current.tag, textOf(current)]).toEqual(['span', 'Glossary']);
  });

  it('carries the site share card', () => {
    expect(shareCard(routeFor('glossary/')!)).toEqual(shareCard(routeFor('about/')!));
  });
});

describe('the site navigation', () => {
  // Renders every route, which can pass vitest's 5 s default on a loaded machine.
  it('links to the glossary from the footer of every page', { timeout: 60_000 }, () => {
    for (const route of [...ROUTES, NOT_FOUND]) {
      const links = findAll(part(render(route).html, 'footer'), tag('a'));
      expect(
        links.map((a) => [a.attrs.href, textOf(a)]),
        route.path,
      ).toContainEqual([linkFrom(route, 'glossary/'), 'Glossary']);
    }
  });
});
