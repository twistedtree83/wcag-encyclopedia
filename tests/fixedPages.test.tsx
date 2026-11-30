import { describe, it, expect } from 'vitest';
import { render } from '../src/entry-server';
import { PATHS, routeFor } from '../src/site/routes';
import { GLOSSARY } from '../src/glossary/glossary';
import { TERM_WORDS } from '../src/glossary/terms';

/**
 * The fixed pages other than Home, written for the newcomer (ADR 0008): All criteria, Colour
 * check and About, as the build writes them. Each opens by saying what it is about, and links
 * the first use of every glossary term it uses, as Home does (`homePage.test.tsx`).
 */

const page = (path: string) => render(routeFor(path)!).html;
const main = (html: string) => html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const text = (s: string) =>
  s
    .replace(/<[^>]+>/g, '')
    .replaceAll('&#x27;', "'")
    .replaceAll('&quot;', '"')
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>');

/**
 * Every glossary id the page links, in order, or the reason it breaks the rule: a term used
 * before its link, linked twice, or used and never linked. A term inside another link or a
 * heading cannot carry a link, so those are skipped and its first use elsewhere is the one linked.
 */
function glossaryLinks(html: string): { linked: string[]; problems: string[] } {
  const parts = main(html)
    .replace(/<h[1-6][^>]*>.*?<\/h[1-6]>/gs, ' ')
    .replace(/<a href="(?:\.\.\/)*glossary\/#([a-z0-9-]+)">(.*?)<\/a>/g, '\u0000$1\u0001$2\u0000')
    .replace(/<a\b[^>]*>.*?<\/a>/gs, ' ')
    .split('\u0000');
  const linked: string[] = [];
  const problems: string[] = [];
  let before = '';
  for (const part of parts) {
    const [id, words] = part.split('\u0001');
    if (words === undefined) {
      before += text(part);
      continue;
    }
    if (!GLOSSARY.some((e) => e.id === id)) problems.push(`${id} is not a glossary entry`);
    if (linked.includes(id!)) problems.push(`${id} linked twice`);
    if (TERM_WORDS[id!]?.test(before)) problems.push(`${id} used before its link`);
    linked.push(id!);
    before += text(words);
  }
  for (const [id, pattern] of Object.entries(TERM_WORDS))
    if (pattern.test(before) && !linked.includes(id)) problems.push(`${id} used and never linked`);
  return { linked, problems };
}

const lede = (html: string) => text(main(html).match(/<p class="lede">(.*?)<\/p>/s)![1]!);

describe('the fixed pages, for the newcomer', () => {
  for (const [name, path, mustLink] of [
    ['All criteria', PATHS.criteria, ['wcag', 'success-criterion', 'level', 'principle']],
    ['Colour check', PATHS.colourCheck, ['contrast-ratio', 'success-criterion', 'level']],
    ['About', PATHS.about, ['accessibility', 'wcag', 'success-criterion', 'level']],
  ] as const) {
    it(`${name} links the first use of every glossary term, once, outside other links and headings`, () => {
      const { linked, problems } = glossaryLinks(page(path));
      expect(problems).toEqual([]);
      for (const id of mustLink) expect(linked).toContain(id);
    });
  }

  it('All criteria opens by saying what a success criterion and a level are', () => {
    const said = lede(page(PATHS.criteria));
    expect(said).toContain('the testable checks a web page has to pass');
    expect(said).toMatch(/Level A is the minimum/);
  });

  it('Colour check opens by saying what contrast is and what the check does', () => {
    const said = lede(page(PATHS.colourCheck));
    expect(said).toMatch(/^Contrast is how strongly text stands out from its background/);
    expect(said).toContain('nearest colour that would pass');
  });

  it('About opens by saying what web accessibility and the site are', () => {
    const said = lede(page(PATHS.about));
    expect(said).toMatch(/^Web accessibility means building websites that disabled people can use too/);
    expect(said).toContain('broken and then fixed');
  });
});
