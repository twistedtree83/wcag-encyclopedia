import { describe, it, expect } from 'vitest';
import { feedLink } from '../src/blog/feed';
import { render, ROUTES } from '../src/entry-server';
import { routeFor } from '../src/site/routes';
import { SOURCE_DOMAINS } from './writing';
import { GLOSSARY } from '../src/glossary/glossary';
import { TERM_WORDS } from '../src/glossary/terms';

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

/** The hero: the first section in main. */
const hero = (html: string) => {
  const m = main(html);
  const at = m.indexOf('<section class="hero"');
  return m.slice(at, m.indexOf('</section>', at));
};
/** The section whose element has this id, up to its close. */
const section = (html: string, id: string) => {
  const m = main(html);
  const at = m.indexOf(`id="${id}"`);
  return m.slice(at, m.indexOf('</section>', at));
};
const lede = (html: string) => text(hero(html).match(/<p class="lede">(.*?)<\/p>/s)![1]!);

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
    const html = main(home().html);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(text(html.match(/<h1[^>]*>(.*?)<\/h1>/)![1]!)).toBe('Build websites everyone can use');
    expect(text(hero(home().html))).toContain('Web accessibility, explained');
  });

  it('opens by saying what web accessibility and WCAG are, before any jargon', () => {
    const first = lede(home().html);
    expect(first).toMatch(/^Web accessibility means /);
    // WCAG is spelt out the first time it appears.
    expect(first).toContain('Web Content Accessibility Guidelines (WCAG)');
    expect(first.indexOf('WCAG')).toBe(first.indexOf('(WCAG)') + 1);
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
      expect(first, String(term)).not.toMatch(term);
    }
  });

  it('gives the WHO figure and links the WHO fact sheet as its source', () => {
    expect(lede(home().html)).toContain('about one in six people worldwide');
    expect(hero(home().html)).toContain(
      'href="https://www.who.int/news-room/fact-sheets/detail/disability-and-health"',
    );
  });

  it('cites only sources on the writing standard’s allowed domains', () => {
    const external = [...main(home().html).matchAll(/href="(https?:\/\/[^"]+)"/g)].map((m) => m[1]!);
    expect(external.length).toBeGreaterThan(0);
    for (const href of external) {
      const host = new URL(href).hostname;
      expect(SOURCE_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`)), href).toBe(true);
    }
  });

  it('says what the site does, with the count from the corpus', () => {
    expect(lede(home().html)).toContain('the 55 checks');
    expect(lede(home().html)).toContain('broken and then fixed');
  });

  it('points the hero buttons at Start here and the index', () => {
    const html = hero(home().html);
    expect(html).toMatch(/<a class="btn p" href="#start">Start here/);
    expect(html).toMatch(/<a class="btn o" href="criteria\/">Browse all 55 criteria/);
  });

  it('holds no colour check in the hero, and keeps one lower down with the pairs', () => {
    expect(hero(home().html)).not.toContain('class="chk');
    const pairs = section(home().html, 'pairs');
    expect(pairs).toContain('id="hc"');
    expect(pairs).toContain('aria-label="Text colour hex code"');
    expect(text(pairs)).toContain('Check a colour pair');
  });

  it('renders the sections in the agreed order', () => {
    expect(h2s(home().html)).toEqual([
      'What is WCAG?',
      'Start here',
      'Four principles',
      'Try it: fade the text',
      'Done well, done badly',
      'The index',
      'New in 2.2',
      'This site meets the criteria it explains.',
    ]);
  });

  it('explains WCAG in four cards, with counts from the corpus', () => {
    const basics = section(home().html, 'wcag');
    const cards = [...basics.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map((m) => text(m[1]!));
    expect(cards).toEqual([
      'A success criterion is one check',
      'Levels A, AA and AAA',
      'AA is the usual target',
      'Laws point to WCAG',
    ]);
    const t = text(basics);
    expect(t).toContain('success criteria, the testable checks a web page has to pass');
    expect(t).toContain('31 at Level A and 24 at Level AA');
  });

  it('starts the learning path with its six criteria in order, each with what it teaches', () => {
    const start = section(home().html, 'start');
    const steps = [...start.matchAll(/<li><a href="([^"]+)"[^>]*>(.*?)<\/a><\/li>/g)];
    expect(steps.map((s) => s[1])).toEqual([
      'criteria/1.1.1/',
      'criteria/1.4.3/',
      'criteria/2.1.1/',
      'criteria/2.4.7/',
      'criteria/1.3.1/',
      'criteria/3.3.2/',
    ]);
    expect(text(steps[0]![2]!)).toContain('1.1.1');
    expect(text(steps[0]![2]!)).toContain('Non-text Content');
    for (const s of steps) {
      const line = s[2]!.match(/<p>(.*?)<\/p>/)?.[1];
      expect(line, s[1]).toBeTruthy();
    }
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
    const taglines = [
      ...section(home().html, 'principles').matchAll(/<h3>.*?<\/h3><p>(.*?)<\/p>/g),
    ].map((m) => text(m[1]!));
    expect(taglines).toHaveLength(4);
    for (const t of taglines) expect(t).toMatch(/\bpeople (who|with)\b/);
  });

  it('says the principle grouping is carried by colour and number', () => {
    const html = main(home().html);
    const intro = text(html.slice(html.indexOf('id="principles"'), html.indexOf('<ul class="princ"')));
    expect(intro).toContain('Each principle has a colour and a number here');
  });

  it('shows six index cards and a link to all 55', () => {
    const index = section(home().html, 'index');
    expect(index.match(/<li><a class="surf"/g)).toHaveLength(6);
    expect(index).toContain('Showing 6 of 55 criteria.');
    expect(index).toMatch(/<a class="btn o" href="criteria\/">See all 55 criteria<\/a>/);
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
    expect(lede(home().html)).toContain('who read captions instead of listening');
  });

  it('gives the laws card the current US and European standards, each with its source', () => {
    const basics = section(home().html, 'wcag');
    const laws = basics.slice(basics.indexOf('Laws point to WCAG'));
    expect(text(laws)).toContain(
      'The 2024 US rule for state and local government websites names WCAG 2.1 Level AA. ' +
        'Europe’s standard, EN 301 549, used WCAG 2.1 Level AA until its 2026 edition moved to 2.2. ' +
        'A page that meets 2.2 at Level AA also meets 2.1.',
    );
    // The US rule, EN 301 549 V4.1.1, and W3C's statement that 2.2 is backwards compatible.
    expect(laws).toContain('href="https://www.ada.gov/resources/2024-03-08-web-rule/"');
    expect(laws).toContain('href="https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/"');
    expect(laws).toMatch(
      /<a href="https:\/\/www\.w3\.org\/WAI\/standards-guidelines\/wcag\/faq\/#parsing411">A page that meets 2\.2 at Level AA also meets 2\.1\.?<\/a>/,
    );
  });

  it('says who the Operable and Robust principles help, in the owner’s words', () => {
    const t = text(section(home().html, 'principles'));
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
    const html = main(home().html)
      .replace(/<h[1-6][^>]*>.*?<\/h[1-6]>/gs, ' ')
      .replace(/<a href="glossary\/#([a-z0-9-]+)">(.*?)<\/a>/g, '\u0000$1\u0001$2\u0000')
      .replace(/<a\b[^>]*>.*?<\/a>/gs, ' ');
    const seen = new Set<string>();
    let before = '';
    for (const part of html.split('\u0000')) {
      const [id, words] = part.split('\u0001');
      if (words === undefined) {
        before += text(part);
        continue;
      }
      expect(GLOSSARY.map((e) => e.id), id).toContain(id);
      expect(seen.has(id!), `${id} linked twice`).toBe(false);
      const pattern = TERM_WORDS[id!];
      if (pattern) expect(pattern.test(before), `${id} used before its link`).toBe(false);
      seen.add(id!);
      before += text(words);
    }
    for (const [id, pattern] of Object.entries(TERM_WORDS))
      if (pattern.test(before)) expect(seen, `${id} used and never linked`).toContain(id);
    for (const id of ['wcag', 'success-criterion', 'level', 'principle', 'contrast-ratio', 'screen-reader'])
      expect(seen).toContain(id);
  });

  it('marks Home current in the main nav', () => {
    expect(home().html).toMatch(/<a href="\.\/" aria-current="page">Home<\/a>/);
  });
});
