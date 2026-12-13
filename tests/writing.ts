import { parsePost } from '../src/blog/parse';
import type { Post, PostNode } from '../src/blog/post';
import { EXPECTED } from '../src/criteria/manifest';
import { proseIn } from '../src/criteria/recordProse';
import type { CriterionRecord } from '../src/criteria/types';
import { GLOSSARY } from '../src/glossary/glossary';
import { TERM_WORDS, termText } from '../src/glossary/terms';

/**
 * The writing test's rules (S-10, ADR 0007), as data. `docs/WRITING.md` is the standard and
 * gives the reason for each; `tests/writing.test.ts` runs them over every post and every test
 * procedure and common question.
 *
 * Adding a banned phrase or pattern is one entry in `RULES`, with the reason and an example
 * sentence that fails it, and a line in WRITING.md under the same name. The test then runs it
 * over every existing post, so a new rule can fail an old one.
 */

export type Problem = { readonly rule: string; readonly detail: string };

export type Rule = {
  readonly id: string;
  /** How WRITING.md names it, word for word. */
  readonly name: string;
  readonly reason: string;
  /** A sentence that must fail the rule. */
  readonly example: string;
  /** The offending text in one paragraph, if any. */
  readonly find: (paragraph: string) => string[];
};

/** Posts are 900 to 2,500 words, code left out. */
export const WORDS = { min: 900, max: 2500 } as const;

/**
 * Where a source may come from: W3C and other standards bodies, legal texts and regulators,
 * and browser and assistive-technology vendors' own documentation. A subdomain counts.
 */
export const SOURCE_DOMAINS = [
  // Standards
  'w3.org',
  'whatwg.org',
  'etsi.org',
  // Law and regulators
  'europa.eu',
  'gov.uk',
  'ada.gov',
  'access-board.gov',
  'section508.gov',
  'ecfr.gov',
  'federalregister.gov',
  'justice.gc.ca',
  'canada.ca',
  // Health statistics
  'who.int',
  // Browser and assistive-technology vendors
  'mozilla.org',
  'apple.com',
  'microsoft.com',
  'chromium.org',
  'chrome.com',
  'webkit.org',
  'support.google.com',
  'developer.android.com',
  'nvaccess.org',
  'freedomscientific.com',
] as const;

const all = (pattern: RegExp) => (text: string) => [...text.matchAll(pattern)].map((m) => m[0]);

const phrase = (id: string, name: string, pattern: RegExp, reason: string, example: string): Rule => ({
  id,
  name,
  reason,
  example,
  find: all(new RegExp(pattern.source, 'gi')),
});

/** Common adjectives the suffix test below misses. */
const ADJECTIVES = new Set(
  (
    'fast quick simple easy clear clean modern smart new bold rich safe secure strong fair open free plain sleek slick friendly ' +
    'elegant efficient consistent relevant compliant transparent intelligent innovative inclusive accessible reliable ' +
    'scalable flexible powerful intuitive beautiful seamless robust usable'
  ).split(' '),
);
const ADJECTIVE_ENDING = /(?:ive|ous|ful|less|able|ible|ic|al|ary|ish)$/;
const adjective = (word: string) => ADJECTIVES.has(word.toLowerCase()) || ADJECTIVE_ENDING.test(word.toLowerCase());

export const RULES: readonly Rule[] = [
  phrase(
    'delve',
    '"delve"',
    /\bdelv(?:e|es|ed|ing)\b/,
    'A word almost no one uses in speech. It marks text as generated and says nothing "look at" or "explain" does not.',
    'This post will delve into focus order.',
  ),
  phrase(
    'todays-landscape',
    '"in today\'s digital landscape"',
    /\bin today['’]s (?:digital )?(?:landscape|world|age|era)\b/,
    'An opening that could start any article on any subject. Start with the fact the reader came for.',
    "In today's digital landscape, contrast matters.",
  ),
  phrase(
    'important-to-note',
    '"it\'s important to note"',
    /\bit(?:['’]s| is) (?:important|worth|crucial|essential) (?:to note|noting|to remember)\b/,
    'It announces a point instead of making it. If it matters, say it; the reader can tell it is important.',
    "It's important to note that 1.4.3 covers images of text.",
  ),
  phrase(
    'not-just-but',
    '"not just X, but Y"',
    /\bnot (?:just|only|merely|simply)\b[^.!?;:]{1,80}?\bbut\b/,
    'A sales construction that inflates the second half. Say the thing it does.',
    'Contrast helps not just people with low vision, but everyone outdoors.',
  ),
  phrase(
    'not-x-its-y',
    '"it\'s not X, it\'s Y"',
    /\b(?:it|this|that)(?:['’]s not| is not| isn['’]t)\b[^.!?]{1,60}?[,;—–]\s*(?:it|this|that)(?:['’]s| is)\b/,
    'It argues with a claim nobody made in order to sound decisive. State what is true.',
    "It's not about colour, it's about contrast.",
  ),
  phrase(
    'navigate-complexities',
    '"navigate the complexities"',
    /\bnavigat(?:e|es|ed|ing) the (?:complexities|complexity|intricacies|maze)\b/,
    'Filler that makes a subject sound harder than it is. Name the part that is hard.',
    'Teams must navigate the complexities of the law.',
  ),
  phrase(
    'unlock',
    '"unlock"',
    /\bunlock(?:s|ed|ing)?\b/,
    'Marketing for "allow" or "make possible". Say what becomes possible, and for whom.',
    'Good labels unlock a better form.',
  ),
  phrase(
    'seamless',
    '"seamless"',
    /\bseamless(?:ly)?\b/,
    'A claim no reader can check. Describe what works and how you know.',
    'Keyboard users get a seamless experience.',
  ),
  {
    id: 'robust',
    name: '"robust" (outside principle 4, Robust)',
    reason: 'Vague praise, and confusing on a site where Robust is the name of principle 4. Use it only as that name.',
    example: 'Use robust markup for every control.',
    find: (text) =>
      [...text.matchAll(/\brobust(?:ly|ness)?\b/gi)]
        .filter(
          (m) => m[0] !== 'Robust' || !/\bprinciple\b|\b4(?:\.x)?\b/i.test(text.slice(Math.max(0, m.index - 30), m.index + 40)),
        )
        .map((m) => m[0]),
  },
  phrase(
    'game-changer',
    '"game-changer"',
    /\bgame[- ]?chang(?:er|ers|ing)\b/,
    'Hype. No criterion changes a game; say what changes for the reader.',
    'Focus Appearance is a game-changer.',
  ),
  phrase(
    'in-conclusion',
    '"in conclusion"',
    /\bin (?:conclusion|summary)\b/,
    'A school-essay signpost. The last section is the conclusion; let its heading say what it holds.',
    'In conclusion, test with a keyboard.',
  ),
  phrase(
    'ever-evolving',
    '"ever-evolving"',
    /\bever[- ](?:evolving|changing|growing)\b/,
    'Filler that dates nothing. Give the version or the date that changed.',
    'Accessibility is an ever-evolving field.',
  ),
  phrase(
    'leverage',
    '"leverage"',
    /\bleverag(?:e|es|ed|ing)\b/,
    'Business jargon for "use".',
    'Leverage ARIA to name the button.',
  ),
  phrase(
    'empower',
    '"empower"',
    /\bempower(?:s|ed|ing|ment)?\b/,
    'It promises a feeling instead of naming what a person can now do.',
    'Captions empower deaf viewers.',
  ),
  phrase(
    'realm',
    '"realm"',
    /\brealms?\b/,
    'Grand wording for "area" or "subject", or for nothing at all.',
    'In the realm of forms, labels come first.',
  ),
  phrase(
    'tapestry',
    '"tapestry"',
    /\btapestr(?:y|ies)\b/,
    'A metaphor that stands in for the actual list of things.',
    'A rich tapestry of assistive technology.',
  ),
  phrase(
    'testament',
    '"a testament to"',
    /\b(?:a |is )testament to\b/,
    'Praise in place of evidence.',
    'The new criteria are a testament to progress.',
  ),
  phrase(
    'crucial-role',
    '"plays a crucial role"',
    /\bplays? an? (?:crucial|vital|key|pivotal|important) role\b/,
    'It says something matters without saying what it does. Say what it does.',
    'Contrast plays a crucial role in reading.',
  ),
  {
    id: 'em-dashes',
    name: 'more than one em dash in a paragraph',
    reason:
      'A run of dashes reads as breathless and hides the structure of the sentence. Use one, or a comma, a colon or a new sentence.',
    example: 'The ratio — 4.5 : 1 for body text — is the same everywhere.',
    find: (text) => {
      const dashes = text.match(/—/g) ?? [];
      return dashes.length > 1 ? [`${dashes.length} em dashes`] : [];
    },
  },
  {
    id: 'adjective-triplet',
    name: 'three-item lists of adjectives',
    reason:
      'Three adjectives in a row ("fast, simple and accessible") is rhythm, not information. Keep the one you can show, and show it.',
    example: 'The new form is fast, simple and accessible.',
    find: (text) =>
      [...text.matchAll(/\b([A-Za-z-]+), ([A-Za-z-]+),? (?:and|or) ([A-Za-z-]+)\b/g)]
        .filter((m) => [m[1]!, m[2]!, m[3]!].every(adjective))
        .map((m) => m[0]),
  },
  {
    id: 'straight-quote',
    name: 'straight apostrophes and quotation marks',
    reason:
      'The site sets copy with curly marks (’ and “ ”). A straight one is a typewriter mark that reads as code or as unfinished text. Markup written out in prose, such as lang="en", keeps its straight quotes.',
    example: 'A link reading "Read more" says nothing about the browser\'s next page.',
    find: straightQuotes,
  },
];

/**
 * Markup written out in prose, outside a code span: a tag (`<html lang="en">`) or an attribute
 * with its value (`alt=""`). Its quotes are code, so they stay straight.
 */
const MARKUP_IN_PROSE = /<\/?[a-z][^<>]*>|\b[a-z][\w-]*="[^"]*"/gi;

/** The words in plain text that hold a straight apostrophe or quotation mark, markup left out. */
export function straightQuotes(text: string): string[] {
  return [...text.replace(MARKUP_IN_PROSE, ' ').matchAll(/"[^"\n]*"|\S*['"]\S*/g)].map((m) => m[0]);
}

/** Elements whose content is code, not copy. */
const CODE_ELEMENTS = new Set(['script', 'style', 'code', 'pre', 'template']);
/** Attributes whose value a person reads, or hears from a screen reader. */
const READ_ATTRIBUTES = [
  'alt',
  'aria-label',
  'aria-description',
  'aria-roledescription',
  'aria-valuetext',
  'title',
  'placeholder',
];
/** Meta tags whose content shows as copy: in search results and on share cards. */
const READ_META = /\b(?:name|property)="(?:description|og:title|og:description|og:image:alt|twitter:[\w:]+)"/;

const decode = (html: string) =>
  html
    .replace(/&#x27;|&#39;|&apos;/g, "'")
    .replace(/&quot;|&#x22;|&#34;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');

const attribute = (attrs: string, name: string) =>
  new RegExp(`\\s${name}="([^"]*)"`).exec(attrs)?.[1];

/**
 * The copy of a built page, as a person reads it: its text (the title included) and the
 * attributes and meta tags read out or shown, each labelled with where it came from. Code,
 * scripts, styles (JSON-LD among them) and addresses are left out.
 */
export function visibleCopy(html: string): string[] {
  const copy: string[] = [];
  let skipping: string | undefined;
  let depth = 0;
  for (const [, close, tag, attrs = '', text] of html
    .replace(/<!--[\s\S]*?-->/g, '')
    .matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|([^<]+)/g)) {
    if (text !== undefined) {
      if (!skipping && text.trim()) copy.push(`text: ${decode(text).replace(/\s+/g, ' ').trim()}`);
      continue;
    }
    const name = tag!.toLowerCase();
    if (skipping) {
      if (name === skipping) depth += close ? -1 : attrs.trim().endsWith('/') ? 0 : 1;
      if (!depth) skipping = undefined;
      continue;
    }
    if (close) continue;
    for (const a of READ_ATTRIBUTES) {
      const value = attribute(attrs, a);
      if (value?.trim()) copy.push(`${a}: ${decode(value)}`);
    }
    if (name === 'meta' && READ_META.test(attrs))
      copy.push(`meta: ${decode(attribute(attrs, 'content') ?? '')}`);
    if (CODE_ELEMENTS.has(name)) [skipping, depth] = [name, 1];
  }
  return copy;
}

/** The copy on a built page that holds a straight apostrophe or quotation mark. */
export function straightQuoteProblems(html: string): string[] {
  return visibleCopy(html).filter(
    (line) => straightQuotes(line.slice(line.indexOf(': ') + 2)).length,
  );
}

/** The problems in a piece of prose, each paragraph (split on a blank line) checked on its own. */
export function proseProblems(text: string): Problem[] {
  return text.split(/\n\s*\n/).flatMap((paragraph) =>
    RULES.flatMap((rule) =>
      rule.find(paragraph).map((found) => ({
        rule: rule.id,
        detail: `"${found}" in "${paragraph.trim().slice(0, 80)}"`,
      })),
    ),
  );
}

const BLOCKS = new Set(['p', 'li', 'blockquote', 'h2', 'h3', 'h4', 'h5', 'h6']);
const NESTED = new Set([...BLOCKS, 'ul', 'ol', 'pre', 'hr']);

/** A post body as its paragraphs of prose: each block's own text, code left out. */
function paragraphs(nodes: readonly PostNode[], out: string[] = []): string[] {
  for (const node of nodes) {
    if (typeof node === 'string') out.push(node);
    else if (BLOCKS.has(node.tag)) {
      const text: string[] = [];
      inline(node.children, text, out);
      out.push(text.join(''));
    } else if (node.tag !== 'pre') paragraphs(node.children ?? [], out);
  }
  return out.filter((p) => p.trim());
}

function inline(nodes: readonly PostNode[], text: string[], out: string[]) {
  for (const node of nodes) {
    if (typeof node === 'string') text.push(node);
    else if (node.tag === 'code' || node.tag === 'br') text.push(' ');
    else if (NESTED.has(node.tag)) paragraphs([node], out);
    else inline(node.children ?? [], text, out);
  }
}

const textOf = (node: PostNode): string =>
  typeof node === 'string' ? node : node.tag === 'code' ? '' : (node.children ?? []).map(textOf).join('');

const links = (nodes: readonly PostNode[]): { text: string; to: string | undefined; href: string | undefined }[] =>
  nodes.flatMap((n) =>
    typeof n === 'string' ? [] : n.tag === 'a' ? [{ text: textOf(n), to: n.to, href: n.href }] : links(n.children ?? []),
  );

/**
 * The criteria the body's embeds (`::example`, `::lab`, S-08) show. An embed links its criterion
 * page, named by number and name, so it counts as a criterion link here as the parser counts it.
 * It adds no prose: its text is the criterion page's, not the post's.
 */
const embedded = (nodes: readonly PostNode[]): string[] =>
  nodes.flatMap((n) =>
    typeof n === 'string' ? [] : n.tag === 'example' || n.tag === 'lab' ? [n.num ?? ''] : embedded(n.children ?? []),
  );

const NAMES = new Map(EXPECTED.map((c) => [c.num, c.name]));

const allowedSource = (href: string | undefined) => {
  try {
    const { protocol, hostname } = new URL(href ?? '');
    return /^https?:$/.test(protocol) && SOURCE_DOMAINS.some((d) => hostname === d || hostname.endsWith(`.${d}`));
  } catch {
    return false;
  }
};

/** The `## Sources` section: every node after its heading, up to the next h2. */
function sources(body: readonly PostNode[]): readonly PostNode[] | undefined {
  const at = body.findIndex((n) => typeof n !== 'string' && n.tag === 'h2' && textOf(n).trim() === 'Sources');
  if (at < 0) return undefined;
  const end = body.findIndex((n, i) => i > at && typeof n !== 'string' && n.tag === 'h2');
  return body.slice(at + 1, end < 0 ? undefined : end);
}

/** A parse error's line as a writing problem: the criterion-link ones, and the rest. */
const parseProblem = (line: string): Problem => ({
  rule: /criteria is empty|never links its page/.test(line)
    ? 'criterion-link'
    : /: line \d+:/.test(line)
      ? 'markdown'
      : 'frontmatter',
  detail: line,
});

/**
 * A rule that reads a whole post body, not one paragraph, as data like `RULES`: its name in
 * WRITING.md, the reason, a sentence that must fail it when it opens a post, and the check.
 */
export type PostRule = {
  readonly id: string;
  readonly name: string;
  readonly reason: string;
  /** A sentence that, put at the top of a post that otherwise meets the standard, fails the rule. */
  readonly example: string;
  readonly find: (body: readonly PostNode[]) => string[];
};

/**
 * The words that mean each glossary entry: `TERM_WORDS` where it has the entry, otherwise the
 * entry's term itself (any bracketed part dropped), singular or plural. Read from the glossary,
 * so a new entry is checked with no change here. A term read this way counts in lower case, or
 * capitalised at the start of a sentence: capitalised mid-sentence it is a name, such as the
 * Web Accessibility Directive or Lighthouse's Accessibility panel. An acronym counts as written.
 */
const GLOSSARY_WORDS: readonly { id: string; pattern: RegExp }[] = GLOSSARY.map(({ id, term }) => {
  const known = TERM_WORDS[id];
  if (known) return { id, pattern: new RegExp(known.source, `g${known.flags.replace('g', '')}`) };
  const words = term.replace(/\s*\(.*\)$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const head = words[0]!;
  const forms = /^\p{Lu}{2}/u.test(words)
    ? words
    : `${head.toLowerCase()}${words.slice(1)}|(?<=^\\s*|[.!?:]\\s+)${head.toUpperCase()}${words.slice(1)}`;
  return { id, pattern: new RegExp(`\\b(?:${forms})(?:s|es)?\\b`, 'g') };
});

/** A run of body text as the reader meets it, and the glossary entry it links to, if any. */
type Run = { readonly text: string; readonly entry?: string };

const GLOSSARY_LINK = /^glossary\/#([a-z0-9-]+)$/;

/**
 * The body's readable text in order, as runs: a glossary link is one run carrying its entry.
 * Code, headings and the text of any other link are left out, as no glossary link can sit there.
 * Each run of white space reads as one space, so a term wrapped across a line break still counts.
 */
function runs(nodes: readonly PostNode[], out: Run[] = []): Run[] {
  for (const node of nodes) {
    if (typeof node === 'string') out.push({ text: node.replace(/\s+/g, ' ') });
    else if (node.tag === 'a') {
      const entry = GLOSSARY_LINK.exec(node.to ?? '')?.[1];
      if (entry) out.push({ text: textOf(node).replace(/\s+/g, ' '), entry });
    } else if (!['code', 'pre'].includes(node.tag) && !/^h\d$/.test(node.tag)) runs(node.children ?? [], out);
    if (typeof node !== 'string' && BLOCKS.has(node.tag)) out.push({ text: '\n' });
  }
  return out;
}

/**
 * Each glossary term the body uses whose first use is not a link to its entry. A use inside a
 * longer term ("Accessibility" in "European Accessibility Act") is a use of the longer one.
 */
function unlinkedTerms(body: readonly PostNode[]): string[] {
  const first = new Map<string, { words: string; linked: boolean }>();
  for (const run of runs(body)) {
    const found = GLOSSARY_WORDS.flatMap(({ id, pattern }) =>
      [...run.text.matchAll(pattern)].map((m) => {
        const words = m[0] + (/^[\p{L}-]*/u.exec(run.text.slice(m.index + m[0].length))?.[0] ?? '');
        return { id, words, start: m.index, end: m.index + words.length };
      }),
    );
    const uses = found.filter(
      (a) => !found.some((b) => b !== a && b.start <= a.start && b.end >= a.end && b.end - b.start > a.end - a.start),
    );
    if (run.entry && !first.has(run.entry)) first.set(run.entry, { words: run.text, linked: true });
    for (const use of uses.sort((a, b) => a.start - b.start))
      if (!first.has(use.id)) first.set(use.id, { words: use.words, linked: false });
  }
  return [...first]
    .filter(([, f]) => !f.linked)
    .map(([id, f]) => `uses "${f.words}" and does not link its first use to /glossary/#${id}`);
}

export const POST_RULES: readonly PostRule[] = [
  {
    id: 'glossary-link',
    name: 'a glossary term whose first use is not linked',
    reason:
      'A newcomer meets the term here first. A link to its glossary entry gives the fuller definition one step away; later uses need none.',
    example: 'A screen reader reads the page aloud, so the order of the code is the order it hears.',
    find: unlinkedTerms,
  },
];

/** Every way a post file falls short of docs/WRITING.md. */
export function postProblems(source: string, slug: string): Problem[] {
  let post: Post;
  try {
    post = parsePost(source, slug);
  } catch (e) {
    return (e as Error).message.split('\n').map(parseProblem);
  }

  const problems: Problem[] = [];
  const add = (rule: string, detail: string) => problems.push({ rule, detail });
  const prose = paragraphs(post.body);

  for (const text of [post.title, post.description, ...prose]) problems.push(...proseProblems(text));

  const body = links(post.body);
  const criterionLinks = body.flatMap((l) => {
    const num = /^criteria\/([\d.]+)\/$/.exec(l.to ?? '')?.[1];
    return num ? [{ ...l, num }] : [];
  });
  if (!criterionLinks.length && !embedded(post.body).length) add('criterion-link', 'links no criterion page');
  for (const l of criterionLinks)
    if (!l.text.includes(l.num) && !l.text.includes(NAMES.get(l.num) ?? '\0'))
      add(
        'criterion-name',
        `links /criteria/${l.num}/ as "${l.text}": name it by its number or its name, "${l.num} ${NAMES.get(l.num)}"`,
      );

  for (const rule of POST_RULES)
    for (const found of rule.find(post.body)) add(rule.id, `${slug} ${found}`);

  const listed = sources(post.body);
  if (!listed) add('sources', 'has no "## Sources" section');
  else {
    const cited = links(listed);
    if (!cited.some((l) => allowedSource(l.href))) add('sources', `lists no source on ${SOURCE_DOMAINS.join(', ')}`);
    for (const l of cited)
      if (!allowedSource(l.href)) add('sources', `source "${l.text}" (${l.href ?? `/${l.to}`}) is not on an allowed domain`);
  }

  const words = prose.join(' ').match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu)?.length ?? 0;
  if (words < WORDS.min || words > WORDS.max) add('length', `is ${words} words: a post is ${WORDS.min}–${WORDS.max}`);

  return problems;
}

/**
 * The sentences in a piece of plain text. A sentence ends at a full stop, question mark or
 * exclamation mark followed by a space or the end, after any closing quotation mark or
 * bracket, so "1.4.3" and "4.5:1" end nothing.
 */
export function sentences(text: string): string[] {
  return text
    .trim()
    .split(/(?<=[.!?]["'”’)]*)\s+/)
    .filter((s) => s.trim());
}

/** The prose fields of a criterion record that carry their own limits (ADR 0008, #100). */
type RecordFields = Partial<Pick<CriterionRecord, 'plain' | 'impact' | 'history' | 'seeAlso'>>;

/** A see-also reason is under this many characters. */
export const REASON_MAX = 90;

/**
 * A limit on one field of a criterion record, as data like `RULES`: its name in WRITING.md, the
 * reason, a fragment of a record that must fail it, and the check. A field the record lacks
 * has nothing to check.
 */
export type FieldRule = {
  readonly id: string;
  readonly name: string;
  readonly reason: string;
  readonly example: RecordFields;
  readonly find: (record: RecordFields) => string[];
};

const count = (text: string) => sentences(text).length;

/** A word that names a group of people: "people who …", "keyboard users", "anyone who …". */
const GROUP = /\b(?:people|person|users?|readers?|viewers?|anyone|someone|everyone)\b/i;

export const FIELD_RULES: readonly FieldRule[] = [
  {
    id: 'restatement-length',
    name: 'a restatement over three sentences',
    reason: 'The restatement is the first thing a newcomer reads on the page. Past three sentences it stops being a summary.',
    example: { plain: 'Images need text. Icons need text. Charts need text. Decoration needs none.' },
    find: ({ plain }) => (plain !== undefined && count(plain) > 3 ? [`restatement has ${count(plain)} sentences`] : []),
  },
  {
    id: 'impact-length',
    name: 'impact outside two to four sentences',
    reason: 'One sentence cannot name who is affected and what happens to them; five is an essay above the examples.',
    example: { impact: 'Screen reader users need it.' },
    find: ({ impact }) =>
      impact !== undefined && (count(impact) < 2 || count(impact) > 4) ? [`impact has ${count(impact)} sentences`] : [],
  },
  {
    id: 'impact-group',
    name: 'impact that names no group of people',
    reason:
      'Impact says who the criterion helps. A sentence about the page alone leaves the reader to guess whom it fails.',
    example: { impact: 'The page breaks when the text grows. Words are cut off.' },
    find: ({ impact }) => (impact !== undefined && !GROUP.test(impact) ? ['impact names no group of people'] : []),
  },
  {
    id: 'history-length',
    name: 'history over four sentences',
    reason: 'History is context, not the lesson. Where there is little to say, one sentence is enough; four is the most.',
    example: { history: 'WCAG 1.0 came in 1999. It had checkpoints. WCAG 2.0 came in 2008. It had criteria. Then 2.2 came.' },
    find: ({ history }) =>
      history !== undefined && count(history) > 4 ? [`history has ${count(history)} sentences`] : [],
  },
  {
    id: 'history-year',
    name: 'history without a year',
    reason: 'A version number alone means nothing to a newcomer. The year says how long the criterion has been expected.',
    example: { history: 'WCAG 2.0 added it.' },
    find: ({ history }) => (history !== undefined && !/\b(?:19|20)\d\d\b/.test(history) ? ['history names no year'] : []),
  },
  {
    id: 'reason-length',
    name: 'a see-also reason over one sentence or 90 characters',
    reason: 'The reason sits under a card and is read at a glance. One short sentence says why to click; more is a paragraph.',
    example: { seeAlso: [{ num: '1.4.5', reason: 'Images of text are pictures. They need the same treatment.' }, { num: '4.1.2', reason: 'Controls need names.' }] },
    find: ({ seeAlso }) =>
      (seeAlso ?? [])
        .filter(({ reason }) => count(reason) !== 1 || reason.length >= REASON_MAX)
        .map(({ num, reason }) => `reason for ${num} is ${count(reason)} sentences, ${reason.length} characters`),
  },
];

/**
 * Every way a criterion record's prose falls short of docs/WRITING.md: the banned constructions
 * in all of it, and the limits on the restatement, impact, history and see-also reasons.
 */
export function recordProblems(record: Partial<CriterionRecord>): Problem[] {
  return [
    ...recordProse(record).flatMap((text) => proseProblems(text)),
    ...FIELD_RULES.flatMap((rule) => rule.find(asRead(record)).map((detail) => ({ rule: rule.id, detail }))),
  ];
}

/** The fields the limits measure, as the reader reads them: glossary links as their words. */
function asRead(record: RecordFields): RecordFields {
  const { plain, impact, history } = record;
  return {
    ...record,
    ...(plain === undefined ? {} : { plain: termText(plain) }),
    ...(impact === undefined ? {} : { impact: termText(impact) }),
    ...(history === undefined ? {} : { history: termText(history) }),
  };
}

/**
 * The prose of a criterion record the writing test reads: every field `RECORD_PROSE`
 * (`src/criteria/recordProse.ts`) marks `written`, in page order. That is the restatement,
 * impact, quick check question and answer (not its verdict, which is a value), test procedure,
 * common questions and answers, history and see-also reasons. A glossary link
 * (`[words](glossary#id)`) reads as its words.
 */
export function recordProse(record: Partial<CriterionRecord>): string[] {
  return proseIn(record)
    .filter(({ field }) => field.written)
    .map(({ text }) => termText(text));
}

/** A glossary definition is one or two sentences (docs/WRITING.md, "Length"). */
export const GLOSSARY_SENTENCES = 2;

/** The prose of the glossary (CONTEXT.md "Glossary"): each entry's term, then its definition. */
export function glossaryProse(entries: readonly { term: string; definition: string }[]): string[] {
  return entries.flatMap(({ term, definition }) => [term, definition]);
}
