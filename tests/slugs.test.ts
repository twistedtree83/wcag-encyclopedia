import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { POST_SLUGS } from '../src/blog/slugs';

/**
 * Slugs are permanent (docs/PRD-seo.md, Decisions): a post's address is its feed entry id and
 * what other sites link to. Every post file the history ever added must still be there, so a
 * post can't be removed or renamed. The list is the git history itself, so a new post needs no
 * extra step: committing its file is what makes its slug permanent. docs/WRITING.md and
 * docs/CONVENTIONS.md ("Blog posts") say so.
 */

/**
 * Slugs that left the posts folder before they were ever published (merged and deployed), each
 * with why. Only those: a published slug is never listed here.
 */
const NEVER_PUBLISHED: Readonly<Record<string, string>> = {};

/** The slugs `added` that are neither still a post nor withdrawn before publishing. */
function lostSlugs(added: readonly string[], present: readonly string[], withdrawn: Readonly<Record<string, string>>): string[] {
  return [...new Set(added)].filter((slug) => !present.includes(slug) && !(slug in withdrawn)).sort();
}

const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim();

describe('post slugs', () => {
  it('finds a slug that was added and is gone, and only that one', () => {
    expect(lostSlugs(['a', 'b', 'c', 'b'], ['a', 'c', 'd'], {})).toEqual(['b']);
    expect(lostSlugs(['a', 'b'], ['a'], { b: 'drafted under the wrong name, never merged' })).toEqual([]);
  });

  it('keeps every post the history ever added: none is removed or renamed', () => {
    // A shallow clone holds too little history to tell; CI checks out all of it.
    expect(git('rev-parse', '--is-shallow-repository'), 'a shallow clone: fetch the full history').toBe('false');
    const added = git('log', '--diff-filter=A', '--no-renames', '--name-only', '--format=', '--', 'src/blog/posts/*.md')
      .split('\n')
      .filter(Boolean)
      .map((path) => path.replace(/^src\/blog\/posts\//, '').replace(/\.md$/, ''));
    const lost = lostSlugs(added, POST_SLUGS, NEVER_PUBLISHED);
    expect(lost, `slugs are permanent: restore src/blog/posts/${lost[0]}.md under its old name`).toEqual([]);
  });

  it('lists a withdrawn slug only while its file is gone', () => {
    for (const slug of Object.keys(NEVER_PUBLISHED)) expect(POST_SLUGS, slug).not.toContain(slug);
  });
});
