import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { EXPECTED } from '../src/criteria/manifest';

/**
 * The dates a page carries (docs/PRD-seo.md S-01, S-04): its sitemap `lastmod`, and the
 * `datePublished` and `dateModified` of its article. The prerender step reads the git history;
 * here a fake history stands in for it, so these test which history each page asks for and how
 * the dates are read from it.
 */

vi.mock('../src/blog/slugs', () => ({ POST_SLUGS: ['fixture-contrast-thresholds'] }));
vi.mock('../src/blog/posts', async () => {
  const { fixturePost } = await import('./fixturePost');
  const { body: _, ...meta } = fixturePost();
  return { POSTS: [meta], postMeta: () => meta };
});

const { pageDates, pageHistory, ROUTES } = await import('../src/entry-server');

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TODAY = '2026-11-29';
const route = (path: string) => ROUTES.find((r) => r.path === path)!;

describe('a page’s dates', () => {
  it('are a post’s frontmatter dates, whatever its file’s history says', () => {
    const commits = vi.fn(() => ['2026-11-28']);
    // The fixture post is published 2026-11-02 and updated 2026-11-20.
    expect(pageDates(route('blog/fixture-contrast-thresholds/'), commits, TODAY)).toEqual({ published: '2026-11-02', modified: '2026-11-20' });
    expect(commits).not.toHaveBeenCalled();
  });

  it('are the first and the last commit to a fixed page’s files, in any order', () => {
    const commits = () => ['2026-10-01', '2025-06-01', '2026-11-25'];
    expect(pageDates(route('about/'), commits, TODAY)).toEqual({ published: '2025-06-01', modified: '2026-11-25' });
  });

  it('are today for a page with no commit yet', () => {
    expect(pageDates(route('about/'), () => [], TODAY)).toEqual({ published: TODAY, modified: TODAY });
  });

  it('ask a criterion page’s history for its own record, not its whole guideline file', () => {
    const commits = vi.fn(() => ['2026-01-01']);
    pageDates(route('criteria/1.4.3/'), commits, TODAY);
    expect(commits).toHaveBeenCalledWith(pageHistory(route('criteria/1.4.3/')));
    expect(pageHistory(route('criteria/1.4.3/'))).toEqual({ files: ['src/criteria/g1-4.tsx'], lines: "/^    num: '1\\.4\\.3',/,/^  },/" });
    expect(pageHistory(route('about/'))).toEqual({ files: ['src/pages/AboutPage.tsx'] });
  });
});

describe('a criterion record’s lines', () => {
  /** git's `-L /start/,/end/` as JavaScript: the first line matching start, to the next matching end. */
  function range(lines: string, file: string): string[] {
    const [, start = '', end = ''] = /^\/(.*)\/,\/(.*)\/$/.exec(lines) ?? [];
    const text = readFileSync(ROOT + file, 'utf8').split('\n');
    const from = text.findIndex((l) => new RegExp(start).test(l));
    expect(text.filter((l) => new RegExp(start).test(l)), `${file}: ${start}`).toHaveLength(1);
    const to = text.findIndex((l, i) => i > from && new RegExp(end).test(l));
    expect(to, `${file}: no ${end} after ${start}`).toBeGreaterThan(from);
    return text.slice(from, to + 1);
  }

  it.each(EXPECTED.map((c) => c.num))('%s: are found once in its guideline file, and hold that record alone', (num) => {
    const history = pageHistory(route(`criteria/${num}/`));
    const lines = range(history.lines!, history.files[0]!);
    expect(lines.filter((l) => /^\s+num: '/.test(l))).toEqual([`    num: '${num}',`]);
  });
});
