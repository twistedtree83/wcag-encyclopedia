import { describe, it, expect } from 'vitest';
import { render } from '../src/entry-server';
import { routeFor } from '../src/site/routes';
import { CORPUS } from '../src/criteria/corpus';

/**
 * The words the site uses to say what a success criterion is. The All criteria hero says it
 * before anything else, and Home and the footer say it the same way.
 */

const DEFINITION = 'the testable checks a web page has to pass';
const text = (s: string) => s.replace(/<[^>]+>/g, '').replaceAll('&#x27;', "'");
const page = (path: string) => render(routeFor(path)!).html;
const lede = (html: string) => text(html.match(/<p class="lede">(.*?)<\/p>/s)![1]!);
const footer = (html: string) => text(html.slice(html.indexOf('<footer')));

describe('what a success criterion is', () => {
  it('is said plainly on All criteria, before the one-sentence summaries', () => {
    const said = lede(page('criteria/'));
    expect(said).toMatch(/^WCAG, the Web Content Accessibility Guidelines, is the standard/);
    expect(said).toContain(`success criteria, ${DEFINITION}`);
    expect(said.indexOf(DEFINITION)).toBeLessThan(said.indexOf('Each card says in a sentence'));
  });

  it('is said the same way on Home, under What is WCAG?, and in the footer', () => {
    const html = page('');
    const wcag = text(html.slice(html.indexOf('id="wcag"'), html.indexOf('</section>', html.indexOf('id="wcag"'))));
    expect(wcag).toContain(`success criteria, ${DEFINITION}`);
    expect(footer(html)).toContain(`Level A and AA success criteria, ${DEFINITION}`);
  });

  it('shows each criterion broken and then fixed, in all three places', () => {
    expect(lede(page('criteria/'))).toContain('broken and then fixed');
    expect(lede(page(''))).toContain('broken and then fixed');
    expect(footer(page(''))).toContain('broken and then fixed');
  });
});

/**
 * One name for the criteria list (#153): "All criteria" wherever the page is named, and every
 * button to it says "Browse all 55 criteria", the count taken from the corpus. "The index" and
 * "See all" are gone from the page.
 */
describe('the name of the criteria list', () => {
  /** Each page, and the relative address it links the criteria list by. */
  const HREFS: Record<string, string> = {
    '': 'criteria/',
    'criteria/1.4.3/': '../',
    'about/': '../criteria/',
    'glossary/': '../criteria/',
  };
  const PATHS = Object.keys(HREFS);
  const BROWSE = `Browse all ${CORPUS.length} criteria`;

  it('is linked only as All criteria or Browse all <count> criteria', () => {
    for (const path of PATHS) {
      const href = HREFS[path]!.replaceAll('.', '\\.').replaceAll('/', '\\/');
      const anchor = new RegExp(`<a [^>]*href="${href}"[^>]*>(.*?)</a>`, 'gs');
      const links = [...page(path).matchAll(anchor)];
      const names = links.map((m) => text(m[1]!).trim());
      expect(names.length, path).toBeGreaterThan(0);
      for (const name of names) {
        expect(['All criteria', BROWSE], `${path}: ${name}`).toContain(name);
      }
    }
  });

  it('is never called the index or See all', () => {
    for (const path of [...PATHS, 'criteria/']) {
      expect(text(page(path)), path).not.toMatch(/The index|See all/);
    }
  });
});
