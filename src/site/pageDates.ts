/**
 * A page's two dates (S-01, S-04): `modified`, its sitemap `lastmod` and its article's
 * `dateModified`, and `published`, its article's `datePublished`. One function gives both, so
 * the sitemap, the JSON-LD and the page itself cannot disagree.
 *
 * A post is dated by its frontmatter, as its page shows it: `published`, and `updated` when it
 * has one. Every other page is dated by the git history `pageHistory` names (a criterion page by
 * its own record), which only the prerender step can read: it passes `commits`.
 */

import { postMeta } from '../blog/posts';
import { pageHistory, type PageHistory } from './crawl';
import type { Route } from './routes';

/** W3C dates, `2026-11-02`. */
export type PageDates = { readonly published: string; readonly modified: string };

/** The UTC day of each commit in a history, in any order; none for a file never committed. */
export type CommitDates = (history: PageHistory) => readonly string[];

/** `today` dates a page with no commit yet, such as a new one before its first commit. */
export function pageDates(route: Route, commits: CommitDates, today: string): PageDates {
  if (route.page === 'post') {
    const post = postMeta(route.slug);
    return { published: post.published, modified: post.updated ?? post.published };
  }
  const days = [...commits(pageHistory(route))].sort();
  return { published: days[0] ?? today, modified: days.at(-1) ?? today };
}
