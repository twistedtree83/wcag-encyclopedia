/**
 * What crawlers read (ADR 0006): each page's canonical tag, robots.txt and sitemap.xml. These
 * are the only places the site writes an absolute address, and every one is SITE_ORIGIN joined
 * to a route's path. `scripts/prerender.mjs` writes them (it imports this module through the
 * SSR build of `src/entry-server.tsx`) and runs `canonicalProblems` on every page it writes.
 *
 * Pure strings, no JSX and no Node APIs, so the unit tests and the e2e specs import it too.
 */

import { SITE_ORIGIN } from './config';
import type { Route } from './routes';
import { escapeMarkup } from './text';

/** A route's address on the production site: `criteria/1.4.3/` → `https://…/criteria/1.4.3/`. */
export function absoluteUrl(path: string): string {
  return `${SITE_ORIGIN}/${path}`;
}

export function canonicalTag(path: string): string {
  return `<link rel="canonical" href="${absoluteUrl(path)}" />`;
}

/**
 * The ADR 0006 check on one page's markup: exactly one canonical tag, whose href is
 * SITE_ORIGIN joined to the page's own route path. Returns what is wrong, or `[]`.
 */
export function canonicalProblems(html: string, path: string): string[] {
  const links = [...html.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]);
  const canonicals = links.filter((tag) => /\brel\s*=\s*["']?canonical["'\s/>]/i.test(tag));
  if (canonicals.length === 0) return ['no canonical tag'];
  if (canonicals.length > 1) return [`${canonicals.length} canonical tags`];

  const href = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(canonicals[0] ?? '');
  const url = href ? (href[1] ?? href[2]) : undefined;
  if (url === undefined) return ['the canonical tag has no href'];
  const problems: string[] = [];
  if (!url.startsWith(`${SITE_ORIGIN}/`)) problems.push(`${url} does not start with ${SITE_ORIGIN}/`);
  if (url !== absoluteUrl(path)) problems.push(`${url} is not ${absoluteUrl(path)}, the page's own route`);
  return problems;
}

/** The share tags every page carries once each (S-03), read by `openGraphProblems`. */
const SHARE_TAGS = [
  'og:type',
  'og:site_name',
  'og:title',
  'og:description',
  'og:url',
  'og:image',
  'og:image:type',
  'og:image:width',
  'og:image:height',
  'og:image:alt',
  'twitter:card',
  'twitter:image:alt',
] as const;

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * The share-tag check on one page's markup (S-03, ADR 0006): each Open Graph and Twitter tag
 * once and not empty, `og:url` the page's own canonical URL, `og:image` a PNG under
 * `SITE_ORIGIN/share/`, and a large-image Twitter card. Returns what is wrong, or `[]`.
 */
export function openGraphProblems(html: string, path: string): string[] {
  const metas = [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]);
  const values = (key: string) => {
    const named = new RegExp(`\\b(?:property|name)\\s*=\\s*["']${escapeRegExp(key)}["']`, 'i');
    return metas
      .filter((tag) => named.test(tag))
      .map((tag) => /\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(tag))
      .map((m) => (m ? (m[1] ?? m[2] ?? '') : ''));
  };
  const problems: string[] = [];
  const one = new Map<string, string>();
  for (const key of SHARE_TAGS) {
    const found = values(key);
    const [first = ''] = found;
    if (found.length === 0) problems.push(`no ${key}`);
    else if (found.length > 1) problems.push(`${found.length} ${key} tags`);
    else if (first.trim() === '') problems.push(`${key} is empty`);
    else one.set(key, first);
  }
  const url = one.get('og:url');
  if (url !== undefined && url !== absoluteUrl(path)) problems.push(`og:url ${url} is not ${absoluteUrl(path)}, the page's own route`);
  const image = one.get('og:image');
  if (image !== undefined && !new RegExp(`^${escapeRegExp(SITE_ORIGIN)}/share/[^/]+\\.png$`).test(image)) {
    problems.push(`og:image ${image} is not a PNG under ${SITE_ORIGIN}/share/`);
  }
  const card = one.get('twitter:card');
  if (card !== undefined && card !== 'summary_large_image') problems.push(`twitter:card is ${card}, not summary_large_image`);
  return problems;
}

export function robotsTxt(): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl('sitemap.xml')}\n`;
}

/** One page in the sitemap: its route path and the date its sources last changed. */
export type SitemapEntry = { readonly path: string; readonly lastmod: string };

/** W3C Datetime, as the sitemaps.org schema allows it: a date, or a date and time with zone. */
const W3C_DATE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2}))?$/;

export function sitemapXml(entries: readonly SitemapEntry[]): string {
  const urls = entries.map(({ path, lastmod }) => {
    if (!W3C_DATE.test(lastmod)) throw new Error(`sitemap: ${path || 'home'} has lastmod "${lastmod}", not a W3C date`);
    return ['  <url>', `    <loc>${escapeMarkup(absoluteUrl(path))}</loc>`, `    <lastmod>${lastmod}</lastmod>`, '  </url>'];
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.flat(),
    '</urlset>',
    '',
  ].join('\n');
}

/**
 * The sitemaps.org 0.9 schema's rules, checked by hand (no XML library in the build): a
 * `urlset` root in the sitemap namespace holding only `url` elements, each with one absolute
 * `loc` of at most 2,048 characters and then the optional `lastmod`, `changefreq` and
 * `priority` in that order; at most 50,000 URLs; text escaped. Also fails a repeated `loc`.
 */
export function sitemapProblems(xml: string): string[] {
  const problems: string[] = [];
  const doc = /^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">([\s\S]*)<\/urlset>\s*$/.exec(xml);
  if (!doc) return ['not a urlset in the http://www.sitemaps.org/schemas/sitemap/0.9 namespace'];
  if (/&(?!(amp|lt|gt|apos|quot);)/.test(xml)) problems.push('an unescaped &');

  const body = doc[1] ?? '';
  const urls = [...body.matchAll(/<url>([\s\S]*?)<\/url>/g)];
  if (body.replace(/<url>[\s\S]*?<\/url>/g, '').trim() !== '') problems.push('urlset holds something other than url elements');
  if (urls.length === 0) problems.push('no url elements');
  if (urls.length > 50_000) problems.push(`${urls.length} urls, over the 50,000 limit`);

  const URL_BODY =
    /^\s*<loc>([^<]+)<\/loc>\s*(?:<lastmod>([^<]+)<\/lastmod>\s*)?(?:<changefreq>(always|hourly|daily|weekly|monthly|yearly|never)<\/changefreq>\s*)?(?:<priority>(0(\.\d+)?|1(\.0+)?)<\/priority>\s*)?$/;
  const seen = new Set<string>();
  for (const [, inner = ''] of urls) {
    const url = URL_BODY.exec(inner);
    if (!url) {
      problems.push(`a url element the schema does not allow: ${inner.trim()}`);
      continue;
    }
    const [, loc = '', lastmod] = url;
    if (!/^https?:\/\/[^/\s]+\/\S*$/.test(loc)) problems.push(`${loc} is not an absolute URL`);
    if (loc.length < 12 || loc.length > 2048) problems.push(`${loc} is not 12 to 2,048 characters`);
    if (lastmod !== undefined && !W3C_DATE.test(lastmod)) problems.push(`${loc} has lastmod "${lastmod}", not a W3C date`);
    if (seen.has(loc)) problems.push(`${loc} is listed twice`);
    seen.add(loc);
  }
  return problems;
}

const PAGE_FILES: Record<Exclude<Route['page'], 'criterion' | 'post'>, string> = {
  home: 'src/pages/HomePage.tsx',
  criteria: 'src/pages/CriteriaPage.tsx',
  'colour-check': 'src/pages/ColourCheckPage.tsx',
  about: 'src/pages/AboutPage.tsx',
  glossary: 'src/pages/GlossaryPage.tsx',
  // The index changes when a post is added or edited, so it is dated from the posts too.
  blog: 'src/pages/BlogPage.tsx',
  'not-found': 'src/pages/NotFoundPage.tsx',
};

/**
 * The repository files a page's content comes from: the criterion record's guideline file for a
 * criterion page (`1.4.3` → `src/criteria/g1-4.tsx`), the post's Markdown file for a post page,
 * and the page component for a fixed page (with the posts folder, for the blog index). The
 * shared shell is left out, so a header change doesn't mark every page as changed.
 */
export function pageSources(route: Route): string[] {
  if (route.page === 'criterion') {
    const [principle, guideline] = (route.num ?? '').split('.');
    return [`src/criteria/g${principle}-${guideline}.tsx`];
  }
  if (route.page === 'post') return [`src/blog/posts/${route.slug}.md`];
  if (route.page === 'blog') return [PAGE_FILES.blog, 'src/blog/posts'];
  // The entries are data beside the page, so editing one re-dates it.
  if (route.page === 'glossary') return [PAGE_FILES.glossary, 'src/glossary/glossary.ts'];
  return [PAGE_FILES[route.page]];
}

/**
 * Where a page's dates are read in the git history: the commits to its `files`, or, with
 * `lines`, only those that touched that range of its one file, in git's `-L /start/,/end/`
 * form. A criterion page is dated by its own record, from its `num:` line to the record's
 * closing `},`, so editing one criterion doesn't re-date the others in its guideline file.
 * (A post is dated by its frontmatter instead: `pageDates` in src/site/pageDates.ts.)
 */
export type PageHistory = { readonly files: readonly string[]; readonly lines?: string };

export function pageHistory(route: Route): PageHistory {
  const files = pageSources(route);
  if (route.page !== 'criterion') return { files };
  const num = (route.num ?? '').replaceAll('.', '\\.');
  return { files, lines: `/^    num: '${num}',/,/^  },/` };
}
