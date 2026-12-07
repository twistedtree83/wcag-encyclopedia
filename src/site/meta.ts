/**
 * Each page's head metadata (S-02, docs/PRD-seo.md): its title and description (`pageMeta`)
 * and its own name (`pageName`). A criterion page builds its title and description from its
 * record, so all 55 are different without being written by hand. No JSX and no component: the
 * page components, the share tags and the SSR entry all read it.
 */

import { postMeta } from '../blog/posts';
import { criterion } from '../criteria/corpus';
import { EXPECTED_TOTAL } from '../criteria/manifest';
import type { CriterionRecord } from '../criteria/types';
import { termText } from '../glossary/terms';
import type { Route } from './routes';

/** Search results cut a title past about this many characters. */
export const TITLE_MAX = 65;
/** Search results cut a description past about this many characters. */
export const DESCRIPTION_MAX = 160;

/**
 * "1.4.3 Contrast (Minimum) explained, with examples | WCAG 2.2 AA", or the longest shorter
 * form that fits for a criterion with a long name. The number and name are always kept.
 */
export function criterionTitle(record: CriterionRecord): string {
  const name = `${record.num} ${record.name}`;
  const version = ` | WCAG 2.2 ${record.level}`;
  const forms = [
    `${name} explained, with examples${version}`,
    `${name} explained${version}`,
    `${name}${version}`,
  ];
  return forms.find((t) => t.length <= TITLE_MAX) ?? name;
}

/**
 * The restatement in one sentence, then the way the criterion breaks (the fail example's
 * caption): "Colour can carry meaning, but never on its own. Broken: hue is the only signal."
 * The sentence is the restatement's first, or the record's `gist` where that first sentence is
 * too long to share the description with the failure, or shares a phrase of four words with
 * another criterion's description. No other words are added, so nothing repeats across the 55
 * but the one-word label (tests/headMeta.test.ts).
 */
export function criterionDescription(record: CriterionRecord): string {
  return `${record.gist ?? firstSentence(termText(record.plain))} ${brokenBy(record)}`;
}

/** The restatement's opening sentence. */
export function firstSentence(text: string): string {
  return text.split(/(?<=[.!?]["”]?)\s+/)[0]!.trim();
}

/** "Broken: hue is the only signal.", from the fail example's caption. */
export function brokenBy(record: CriterionRecord): string {
  const caption = record.fail.caption.trim();
  const ended = /[.!?]["”]?$/.test(caption) ? caption : `${caption}.`;
  // "Hue is…" → "hue is…", but an acronym or a number stays as it is.
  const lowered = /^[A-Z](?![A-Z0-9])/.test(ended) ? ended[0]!.toLowerCase() + ended.slice(1) : ended;
  return `Broken: ${lowered}`;
}

/** The criterion record a criterion route is about. */
export function recordFor(route: Route) {
  const record = route.num ? criterion(route.num) : undefined;
  if (!record) throw new Error(`${route.path}: no criterion record for ${route.num}`);
  return record;
}

/**
 * The page's own name: its last step in the breadcrumb trail and, on a criterion page, the
 * article headline in its structured data.
 */
export function pageName(route: Route): string {
  switch (route.page) {
    case 'about':
      return 'About';
    case 'blog':
      return 'Blog';
    case 'post':
      return postMeta(route.slug).title;
    case 'colour-check':
      return 'Colour check';
    case 'criteria':
      return 'All criteria';
    case 'glossary':
      return 'Glossary';
    case 'home':
      return 'Home';
    case 'not-found':
      return 'Page not found';
    case 'criterion': {
      const record = recordFor(route);
      return `${record.num} ${record.name}`;
    }
  }
}

/** The document title and description for a route. */
export function pageMeta(route: Route): { title: string; description: string } {
  switch (route.page) {
    case 'about':
      return {
        title: 'About the site and its accessibility: WCAG Encyclopedia',
        description:
          'What the WCAG Encyclopedia is, its accessibility statement and how each claim is checked, and where to find the source code.',
      };
    case 'colour-check':
      return {
        title: 'Colour check: WCAG Encyclopedia',
        description:
          'Check any text and background colour against the WCAG contrast thresholds, see the pair in a real layout, and get the closest colour that passes.',
      };
    case 'blog':
      return {
        title: 'Blog on WCAG topics that span criteria: WCAG Encyclopedia',
        description:
          'Articles on what no single criterion page covers: subjects across several criteria, changes between WCAG versions, the law, and ways of testing.',
      };
    case 'post': {
      const { title, description } = postMeta(route.slug);
      return { title, description };
    }
    case 'criteria':
      return {
        title: 'All criteria: WCAG Encyclopedia',
        description: `Search and filter all ${EXPECTED_TOTAL} Level A and AA success criteria of WCAG 2.2, each in a sentence with the way it most often goes wrong.`,
      };
    case 'glossary':
      return {
        title: 'Glossary of web accessibility terms: WCAG Encyclopedia',
        description:
          'Plain definitions of the words you meet when learning web accessibility, from screen reader and contrast ratio to WCAG levels and conformance.',
      };
    case 'home':
      return {
        title: `WCAG Encyclopedia: the ${EXPECTED_TOTAL} A and AA criteria, broken then fixed`,
        description: `All ${EXPECTED_TOTAL} Level A and AA success criteria of WCAG 2.2, explained in plain language, shown broken then fixed, and grouped under WCAG’s four principles.`,
      };
    case 'not-found':
      return {
        title: 'Page not found: WCAG Encyclopedia',
        description:
          'There is no page at this address. Browse all the WCAG 2.2 success criteria, go to the home page, or read the blog.',
      };
    case 'criterion': {
      const record = recordFor(route);
      return {
        title: criterionTitle(record),
        description: criterionDescription(record),
      };
    }
  }
}
