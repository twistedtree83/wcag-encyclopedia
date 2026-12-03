import { describe, it, expect } from 'vitest';
import { NOT_FOUND, render, ROUTES } from '../src/entry-server';
import { CORPUS } from '../src/criteria/corpus';
import { principleFor } from '../src/criteria/structure';
import { COMMITMENTS } from '../src/components/Pledge';
import { announcement } from '../src/labs/colour-check/ColourCheck';
import { fadeState } from '../src/labs/fade-text/fade';
import { THRESHOLD_CHECKS } from '../src/labs/shared/thresholds';
import { FAVICON_PATH, faviconLink, faviconSvg } from '../src/site/favicon';
import { PATHS, routeFor } from '../src/site/routes';
import type { AxNode } from '../src/labs/shared/announce';
import { find, findAll, parseMarkup, textOf } from './markup';

/**
 * The words and the cards (spec #125, ticket #139), as the build writes them: one name per
 * threshold, "the colour check" and "lab" throughout, one ratio notation, the "New in 2.2"
 * cards in their own principle's colour, the footer landmark and the favicon.
 */

/** The words a reader meets in rendered markup. */
const text = (html: string) => textOf(parseMarkup(html));

/** Every page the build writes, the 404 page included, as the words a reader meets. */
const PAGES = [...ROUTES, NOT_FOUND].map((route) => {
  const { html, title, description } = render(route);
  return { path: route.path || 'home', words: `${title} ${description} ${text(html)}` };
});

const FOUR = ['Body text', 'Large text', 'Enhanced text', 'Borders, icons and controls'];

describe('the words on every page', () => {
  it('never call the colour check "the checker"', () => {
    for (const { path, words } of PAGES) expect(words, path).not.toMatch(/checker/i);
  });

  it('call a lab a lab, never a "live exhibit" or a "failing exhibit"', () => {
    for (const { path, words } of PAGES) expect(words, path).not.toMatch(/(live|failing) exhibit/i);
  });

  it('never name a threshold "Controls and graphics"', () => {
    // The phrase may still describe what 1.4.11 covers, in lower case inside a sentence.
    for (const { path, words } of PAGES) expect(words, path).not.toContain('Controls and graphics');
  });

  it('write every ratio with spaces, "4.5 : 1"', () => {
    for (const { path, words } of PAGES) expect(words, path).not.toMatch(/\d:1\b/);
  });
});

describe('one name per threshold', () => {
  it('is the thresholds table, in the project vocabulary', () => {
    expect(THRESHOLD_CHECKS.map((c) => c.name)).toEqual(FOUR);
    expect(THRESHOLD_CHECKS.map((c) => c.scope)).toEqual(FOUR.map((n) => n.toLowerCase()));
  });

  it('names the result tiles', () => {
    const page = text(render(routeFor(PATHS.colourCheck)!).html);
    for (const name of FOUR) expect(page).toContain(`${name}, A`);
  });

  it('names the spoken result of the colour check and the fade lab', () => {
    const said = announcement(1);
    for (const name of FOUR) expect(said).toContain(name.toLowerCase());
    expect(fadeState(100).announcement).toContain('body text, large text, and enhanced text');
  });
});

describe('Home and the pledge', () => {
  const home = text(render(routeFor('')!).html);

  it('offer "Try it in the colour check"', () => {
    expect(home).toContain('Try it in the colour check');
  });

  it('call the lab a lab', () => {
    expect(home).toContain('Each criterion page has a lab you can break yourself');
    expect(COMMITMENTS.map((c) => c.body).join(' ')).toMatch(/\blab\b/);
    expect(COMMITMENTS.map((c) => c.body).join(' ')).not.toMatch(/exhibit|\bdemo\b|failing example/);
  });

  it('call a failing example a fail example, the term in CONTEXT.md', () => {
    const titles = COMMITMENTS.map((c) => c.title);
    expect(titles).toContain('Fail examples are labelled');
    expect(home).toContain('the fail examples are fenced off');
    expect(home).not.toMatch(/broken examples?/i);
  });
});

describe('the "New in 2.2" cards', () => {
  const html = render(routeFor('')!).html;
  const news = parseMarkup(html.slice(html.indexOf('<ul class="news"'), html.indexOf('</ul>', html.indexOf('<ul class="news"')) + 5));
  const cards = findAll(news, (el) => el.tag === 'li');
  const fresh = CORPUS.filter((c) => c.since === '2.2');

  it('are one per criterion new in 2.2', () => {
    expect(cards).toHaveLength(6);
  });

  it('each take their own principle’s colour and marker, and name the principle in the link', () => {
    cards.forEach((card, i) => {
      const record = fresh[i]!;
      const principle = principleFor(record.guideline)!;
      expect(card.attrs.class, record.num).toBe(`p${principle.num}`);
      const marker = find(card, (el) => (el.attrs.class ?? '') === `mk p${principle.num}`);
      expect(marker, record.num).toBeDefined();
      const link = find(card, (el) => el.tag === 'a') as AxNode;
      expect(textOf(link), record.num).toContain(`, ${principle.name}`);
    });
  });

  it('describe each by its level and a "Fails when:" line', () => {
    cards.forEach((card, i) => {
      const record = fresh[i]!;
      const p = find(card, (el) => el.tag === 'p') as AxNode;
      expect(textOf(p)).toBe(`Level ${record.level}. Fails when: ${record.fail.caption}`);
    });
  });
});

describe('the footer', () => {
  for (const route of [routeFor('')!, routeFor(PATHS.colourCheck)!, NOT_FOUND]) {
    const html = render(route).html;
    const footer = html.slice(html.indexOf('<footer'), html.indexOf('</footer>'));

    it(`puts its links in a navigation landmark labelled "Footer" (${route.path || 'home'})`, () => {
      const nav = footer.slice(footer.indexOf('<nav aria-label="Footer"'), footer.indexOf('</nav>'));
      expect(nav).not.toBe('');
      expect(footer.match(/<a /g)!.length - 1).toBe(nav.match(/<a /g)!.length);
    });

    it(`links to the blog (${route.path || 'home'})`, () => {
      expect(footer).toMatch(/<a href="[^"]*blog\/">Blog<\/a>/);
    });
  }
});

describe('the favicon', () => {
  it('is the brand’s three dots, as an SVG the build writes under assets', () => {
    expect(FAVICON_PATH).toBe('assets/favicon.svg');
    const svg = faviconSvg();
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    expect(svg.match(/<circle /g)).toHaveLength(3);
  });

  it('is linked from the head with a path the prerender step rewrites for each depth', () => {
    expect(faviconLink()).toBe('<link rel="icon" type="image/svg+xml" href="./assets/favicon.svg" />');
  });
});
