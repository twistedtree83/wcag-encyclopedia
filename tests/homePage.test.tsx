import { describe, it, expect } from 'vitest';
import { feedLink } from '../src/blog/feed';
import { render, ROUTES } from '../src/entry-server';
import { routeFor } from '../src/site/routes';
import { SOURCE_DOMAINS } from './writing';
import { GLOSSARY } from '../src/glossary/glossary';
import { TERM_WORDS } from '../src/glossary/terms';
import type { AxNode } from '../src/labs/shared/announce';
import { find, findAll, labelled, parseMarkup, tag, textOf } from './markup';

/**
 * Home as the build writes it (design guide §9.1): the static HTML a reader gets before any
 * script runs. The hero, then eight sections in order, every count taken from the corpus.
 */

const home = () => render(routeFor('')!);
const main = (html: string) => html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const text = (s: string) =>
  s
    .replace(/<[^>]+>/g, '')
    .replaceAll('&#x27;', "'")
    .replaceAll('&quot;', '"')
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>');
const h2s = (html: string) =>
  [...main(html).matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((m) => text(m[1]!));

/** Home's main content, read as markup (ADR 0003). */
const page = () => parseMarkup(main(home().html));
/** An element under `node` that `match` accepts; fails the test if there is none. */
const one = (node: AxNode, match: (el: AxNode) => boolean, what: string) => {
  const found = find(node, match);
  if (!found) throw new Error(`Home has no ${what}`);
  return found;
};
const hasClass = (name: string) => (el: AxNode) => (el.attrs.class ?? '').split(' ').includes(name);
/** The hero. */
const hero = () => one(page(), labelled('home-title'), 'hero');
/** The section with this id. */
const section = (id: string) => one(page(), (el) => el.tag === 'section' && el.attrs.id === id, `section ${id}`);
const lede = () => textOf(one(hero(), hasClass('lede'), 'lede'));
const links = (node: AxNode) => findAll(node, tag('a')).map((a) => ({ href: a.attrs.href, text: textOf(a), a }));

describe('the home route', () => {
  it('is published at the site root as the home page', () => {
    expect(ROUTES).toContainEqual({ path: '', page: 'home' });
  });

  // Renders every route (61 pages), which can pass vitest's 5 s default on a loaded machine.
  it(
    'carries the old #number redirect in its head, and no other page does',
    () => {
      expect(home().head).toContain('location.replace');
      expect(home().head).toContain('"1.4.3"');
      for (const route of ROUTES.filter((r) => r.page !== 'home')) {
        // The blog pages' head holds the feed link (S-09) and nothing else.
        const blog = route.page === 'blog' || route.page === 'post';
        expect(render(route).head, route.path).toBe(blog ? feedLink(route) : '');
      }
    },
    30_000,
  );

  it('has a title and a description', () => {
    expect(home().title).toMatch(/WCAG Encyclopedia/);
    expect(home().description).toMatch(/55/);
  });
});

describe('the home page', () => {
  it('has one h1, the hero headline, under the eyebrow', () => {
    const h1s = findAll(page(), tag('h1'));
    expect(h1s.map(textOf)).toEqual(['Build websites everyone can use']);
    expect(textOf(hero())).toContain('Web accessibility, explained');
  });

  it('opens with a two-sentence lede: what web accessibility is, then what the site does', () => {
    const said = lede();
    expect(said).toMatch(/^Web accessibility means /);
    // Two sentences, so the first screen on a phone reaches the buttons (#147).
    expect(said.split(/(?<=[.!?])\s+/)).toHaveLength(2);
    for (const term of [
      /success criteri/i,
      /\bLevel\b/,
      /\bAAA?\b/,
      /conformance/i,
      /principle/i,
      /assistive technology/i,
      /screen reader/i,
      /\bARIA\b/,
    ]) {
      expect(said, String(term)).not.toMatch(term);
    }
  });

  it('says what WCAG is in the "What is WCAG?" intro, spelt out the first time it appears', () => {
    const intro = textOf(one(section('wcag'), tag('p'), 'What is WCAG? intro'));
    expect(intro).toContain('Web Content Accessibility Guidelines (WCAG)');
    expect(intro.indexOf('WCAG')).toBe(intro.indexOf('(WCAG)') + 1);
  });

  it('gives the WHO figure in the "What is WCAG?" intro and links the WHO fact sheet', () => {
    const intro = one(section('wcag'), tag('p'), 'What is WCAG? intro');
    expect(textOf(intro)).toContain('about one in six people worldwide');
    expect(links(intro).map((l) => l.href)).toContain(
      'https://www.who.int/news-room/fact-sheets/detail/disability-and-health',
    );
  });

  it('cites only sources on the writing standard’s allowed domains', () => {
    const external = links(page())
      .map((l) => l.href ?? '')
      .filter((href) => /^https?:\/\//.test(href));
    expect(external.length).toBeGreaterThan(0);
    for (const href of external) {
      const host = new URL(href).hostname;
      expect(SOURCE_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`)), href).toBe(true);
    }
  });

  it('says what the site does, with the count from the corpus', () => {
    expect(lede()).toContain('the 55 checks');
    expect(lede()).toContain('broken and then fixed');
  });

  it('points the hero buttons at Start here and the index', () => {
    const buttons = links(hero()).map(({ a, href, text }) => [a.attrs.class, href, text]);
    expect(buttons).toContainEqual(['btn p', '#start', 'Start here ↓']);
    expect(buttons).toContainEqual(['btn o', 'criteria/', 'Browse all 55 criteria']);
  });

  it('holds no colour check in the hero, and keeps one lower down with the pairs', () => {
    expect(find(hero(), hasClass('chk'))).toBeUndefined();
    const pairs = section('pairs');
    expect(find(pairs, (el) => el.attrs.id === 'hc')).toBeDefined();
    expect(find(pairs, (el) => el.attrs['aria-label'] === 'Text colour hex code')).toBeDefined();
    expect(textOf(pairs)).toContain('Check a colour pair');
  });

  it('renders the sections in the agreed order', () => {
    expect(h2s(home().html)).toEqual([
      'What is WCAG?',
      'Start here',
      'Four principles',
      'Try it: fade the text',
      'Done badly, done well',
      'All criteria',
      'New in 2.2',
      'This site meets the criteria it explains.',
    ]);
  });

  it('explains WCAG in four cards, with counts from the corpus', () => {
    const basics = section('wcag');
    const cards = findAll(basics, tag('h3')).map(textOf);
    expect(cards).toEqual([
      'A success criterion is one check',
      'Levels A, AA and AAA',
      'AA is the usual target',
      'Laws point to WCAG',
    ]);
    const t = textOf(basics);
    expect(t).toContain('success criteria, the testable checks a web page has to pass');
    expect(t).toContain('31 at Level A and 24 at Level AA');
  });

  it('starts the learning path with its six criteria in order, each with what it teaches', () => {
    const steps = findAll(section('start'), tag('li')).map((li) => one(li, tag('a'), 'step link'));
    expect(steps.map((a) => a.attrs.href)).toEqual([
      'criteria/1.1.1/',
      'criteria/1.4.3/',
      'criteria/2.1.1/',
      'criteria/2.4.7/',
      'criteria/1.3.1/',
      'criteria/3.3.2/',
    ]);
    expect(textOf(steps[0]!)).toContain('1.1.1');
    expect(textOf(steps[0]!)).toContain('Non-text Content');
    for (const a of steps) expect(textOf(one(a, tag('p'), 'line')), a.attrs.href).toBeTruthy();
  });

  it('gives each step card a reading time taken from its page’s words, and no read mark (#157)', () => {
    const steps = findAll(section('start'), tag('li')).map((li) => one(li, tag('a'), 'step link'));
    const times = steps.map((a) => one(a, hasClass('time'), 'reading time'));
    // Seen: "4 min"; heard: "About 4 minutes to read." The figures follow each record's words.
    expect(times.map((t) => textOf(t).replace(/\s+/g, ' ').trim())).toEqual([
      '4 min About 4 minutes to read.',
      '3 min About 3 minutes to read.',
      '4 min About 4 minutes to read.',
      '3 min About 3 minutes to read.',
      '4 min About 4 minutes to read.',
      '3 min About 3 minutes to read.',
    ]);
    // The read mark exists only in the browser: the server writes its slot, empty.
    for (const a of steps)
      expect(textOf(one(a, hasClass('read'), 'read slot')), a.attrs.href).toBe('');
  });

  it('makes each principle card one link to All criteria filtered to it, marked by its number', () => {
    const cards = [...main(home().html).matchAll(/<li><a href="([^"]+)" class="pc p(\d)">(.*?)<\/a><\/li>/g)];
    expect(cards.map((c) => c[1])).toEqual([
      'criteria/?p=1',
      'criteria/?p=2',
      'criteria/?p=3',
      'criteria/?p=4',
    ]);
    const counts = cards.map((c) => text(c[3]!.match(/<span class="ct">(.*?)<\/span>/)![1]!));
    expect(counts).toEqual(['20 criteria', '20 criteria', '13 criteria', '2 criteria']);
    const marks = cards.map((c) => text(c[3]!.match(/<span class="mark">(.*?)<\/span>/)![1]!));
    expect(marks).toEqual(['1', '2', '3', '4']);
  });

  it('says who each principle helps', () => {
    const taglines = findAll(section('principles'), tag('li')).map((li) => textOf(one(li, tag('p'), 'tagline')));
    expect(taglines).toHaveLength(4);
    for (const t of taglines) expect(t).toMatch(/\bpeople (who|with)\b/);
    // Curly apostrophes, as elsewhere on the site.
    for (const t of taglines) expect(t).not.toContain("'");
  });

  it('says the principle grouping is carried by colour and number', () => {
    const html = main(home().html);
    const intro = text(html.slice(html.indexOf('id="principles"'), html.indexOf('<ul class="princ"')));
    expect(intro).toContain('Each principle has a colour and a number here');
  });

  it('shows the search panel, no index cards, the idle line and a link to all 55', () => {
    const index = section('index');
    expect(find(index, (el) => el.tag === 'form' && el.attrs.role === 'search')).toBeTruthy();
    expect(findAll(index, (el) => el.tag === 'a' && hasClass('surf')(el))).toHaveLength(0);
    expect(textOf(index)).not.toMatch(/Showing \d+ of 55 criteria/);
    // The idle line is in the built page, so a screen reader reads it as content, not news.
    const count = one(index, hasClass('count'), 'count line');
    expect(count.attrs['aria-live']).toBe('polite');
    expect(textOf(count)).toBe('Search, or pick a principle or level, to list criteria.');
    expect(links(index).map(({ a, href, text }) => [a.attrs.class, href, text])).toContainEqual([
      'btn o',
      'criteria/',
      'Browse all 55 criteria',
    ]);
  });

  it('lists the six criteria new in 2.2, each linking to its page', () => {
    const html = main(home().html);
    const news = html.slice(html.indexOf('class="news"'));
    const links = [...news.matchAll(/<a href="(criteria\/[^"]+)"/g)].map((m) => m[1]);
    expect(links).toEqual([
      'criteria/2.4.11/',
      'criteria/2.5.7/',
      'criteria/2.5.8/',
      'criteria/3.2.6/',
      'criteria/3.3.7/',
      'criteria/3.3.8/',
    ]);
  });

  it('leaves the three contrast thresholds to the colour check page', () => {
    const t = text(main(home().html));
    expect(t).not.toContain('Three contrast thresholds');
    expect(t).not.toMatch(/contrast rules/i);
    expect(home().html).not.toContain('criteria/1.4.6/');
  });

  it('names a deaf reader in the lede, beside the blind and keyboard examples', () => {
    expect(lede()).toContain('who read captions instead of listening');
  });

  it('gives the laws card the current US and European standards, each with its source', () => {
    const laws = one(
      section('wcag'),
      (el) => el.tag === 'li' && textOf(one(el, tag('h3'), 'card title')) === 'Laws point to WCAG',
      'laws card',
    );
    expect(textOf(laws)).toContain(
      'The 2024 US rule for state and local government websites names WCAG 2.1 Level AA. ' +
        'Europe’s standard, EN 301 549, used WCAG 2.1 Level AA until its 2026 edition moved to 2.2. ' +
        'A page that meets 2.2 at Level AA also meets 2.1.',
    );
    // The US rule, EN 301 549 V4.1.1, and W3C's statement that 2.2 is backwards compatible.
    const sources = links(laws).map(({ href, text }) => [href, text]);
    expect(sources).toEqual([
      ['https://www.ada.gov/resources/2024-03-08-web-rule/', 'The 2024 US rule for state and local government websites'],
      ['https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/', '2026 edition'],
      [
        'https://www.w3.org/WAI/standards-guidelines/wcag/faq/#parsing411',
        'A page that meets 2.2 at Level AA also meets 2.1.',
      ],
    ]);
  });

  it('says who the Operable and Robust principles help, in the owner’s words', () => {
    const t = textOf(section('principles'));
    expect(t).toContain(
      'Makes every control work for people who use a keyboard, their voice or a switch instead of a mouse, and for people who need more time.',
    );
    expect(t).toContain(
      'Helps people who use assistive technology, such as a screen reader that reads the page aloud. Those tools can only pass on what the code says.',
    );
  });

  it('links the first use of every glossary term it uses, once, outside other links and headings', () => {
    // A term inside a link (a card that is one link) or a heading cannot carry a link, so its
    // first use elsewhere is the one linked. TERM_WORDS says which words mean which entry.
    const seen = new Set<string>();
    let before = '';
    const read = (node: AxNode | string): void => {
      if (typeof node === 'string') {
        before += node;
        return;
      }
      const id = node.tag === 'a' ? /^glossary\/#([a-z0-9-]+)$/.exec(node.attrs.href ?? '')?.[1] : undefined;
      // A heading or another link cannot carry a glossary link: skip it.
      if (/^h[1-6]$/.test(node.tag) || (node.tag === 'a' && !id)) {
        before += ' ';
        return;
      }
      if (id) {
        expect(GLOSSARY.map((e) => e.id), id).toContain(id);
        expect(seen.has(id), `${id} linked twice`).toBe(false);
        const pattern = TERM_WORDS[id];
        if (pattern) expect(pattern.test(before), `${id} used before its link`).toBe(false);
        seen.add(id);
      }
      node.children.forEach(read);
    };
    read(page());
    for (const [id, pattern] of Object.entries(TERM_WORDS))
      if (pattern.test(before)) expect(seen, `${id} used and never linked`).toContain(id);
    for (const id of ['wcag', 'success-criterion', 'level', 'principle', 'contrast-ratio', 'screen-reader'])
      expect(seen).toContain(id);
  });

  it('marks Home current in the main nav', () => {
    expect(home().html).toMatch(/<a href="\.\/" aria-current="page">Home<\/a>/);
  });
});
