import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import { CORPUS } from '../src/criteria/corpus';
import { GLOSSARY, type GlossaryEntry } from '../src/glossary/glossary';
import {
  FIELD_RULES,
  GLOSSARY_SENTENCES,
  POST_RULES,
  RULES,
  glossaryProse,
  postProblems,
  proseProblems,
  recordProblems,
  recordProse,
  sentences,
  straightQuoteProblems,
  WORDS,
  entryWords,
} from './writing';

/**
 * The writing test (S-10, ADR 0007): every post in src/blog/posts/, and every test procedure
 * and common question on a criterion record, held to docs/WRITING.md. The rules are data in
 * tests/writing.ts; each one carries an example sentence that must fail it.
 */

const POSTS_DIR = join(__dirname, '../src/blog/posts');
const WRITING = readFileSync(join(__dirname, '../docs/WRITING.md'), 'utf8');

/** A clean paragraph of about 60 words, with no rule in it. */
const FILLER =
  'A field border that is too pale is hard to find for anyone with low vision. Measure the ' +
  'border colour against the background next to it, and compare the ratio with 3 : 1, the ' +
  'contrast a control needs. A ratio below that fails, whatever the colour of the text inside ' +
  'the field, because the reader has to see the edge first.';

const SOURCES =
  '## Sources\n\n' +
  '- [Understanding Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), W3C\n';

const FRONT = [
  'title: Two contrast thresholds, for text and for everything else',
  'description: How the contrast of text and of borders, icons and focus rings is measured the same way but held to different thresholds.',
  'published: 2026-11-02',
  'criteria: [1.4.11]',
].join('\n');

/** A post that meets the standard: about 1,000 words, one criterion linked, one W3C source. */
const post = ({ front = FRONT, intro = '', paragraphs = 16, sources = SOURCES } = {}) =>
  `---\n${front}\n---\n\n` +
  `${intro}\n\n` +
  '[1.4.11 Non-text Contrast](/criteria/1.4.11/) holds the parts of a control to their own threshold.\n\n' +
  '## Measuring a border\n\n' +
  Array.from({ length: paragraphs }, () => FILLER).join('\n\n') +
  '\n\n' +
  sources;

const rulesOf = (source: string) => postProblems(source, 'sample-post').map((p) => p.rule);

describe('the writing rules', () => {
  it('pass a post that meets the standard', () => {
    expect(postProblems(post(), 'sample-post')).toEqual([]);
  });

  it.each(RULES.map((r) => [r.id, r] as const))('fail the example for %s', (_, rule) => {
    expect(proseProblems(rule.example).map((p) => p.rule)).toContain(rule.id);
    expect(rulesOf(post({ intro: rule.example }))).toContain(rule.id);
  });

  it.each(RULES.map((r) => [r.id, r] as const))('give a reason for %s, and WRITING.md names it', (_, rule) => {
    expect(rule.reason.length).toBeGreaterThan(20);
    expect(WRITING).toContain(rule.name);
  });

  it('allow Robust as the name of principle 4', () => {
    expect(proseProblems('Principle 4, Robust, asks that code parse the same way in every browser.')).toEqual([]);
    expect(proseProblems('The Robust principle has two criteria at Level A and AA.')).toEqual([]);
    expect(proseProblems('Write robust markup.').map((p) => p.rule)).toEqual(['robust']);
  });

  it('fail two em dashes in a paragraph, and allow one in each of two paragraphs', () => {
    expect(proseProblems('The ratio — 4.5 : 1 for body text — is the same everywhere.').map((p) => p.rule)).toEqual([
      'em-dashes',
    ]);
    expect(proseProblems('One aside — here.\n\nAnother aside — there.')).toEqual([]);
  });

  it('allow a three-item list of nouns', () => {
    expect(proseProblems('Check the colour, size and position of the focus ring.')).toEqual([]);
    expect(proseProblems('Borders, icons and focus rings need 3 : 1.')).toEqual([]);
  });

  it('do not read code', () => {
    expect(rulesOf(post({ intro: 'Set `--seamless: robust` in the stylesheet.' }))).toEqual([]);
  });

  it('read the title and description', () => {
    const front = FRONT.replace(/^title: .*$/m, 'title: Unlock contrast for borders, icons and focus rings');
    expect(rulesOf(post({ front }))).toContain('unlock');
  });

  it('fail a straight apostrophe or quotation mark, and pass curly ones', () => {
    expect(proseProblems("The browser's focus ring passes.").map((p) => p.rule)).toEqual(['straight-quote']);
    expect(proseProblems('A link reading "Read more" fails.').map((p) => p.rule)).toEqual(['straight-quote']);
    expect(proseProblems('The browser’s focus ring reads “Read more”.')).toEqual([]);
  });

  it('read markup written out in prose as code, so its quotes pass', () => {
    expect(proseProblems('An English page has <html lang="en">, and an icon alt="" so it is skipped.')).toEqual([]);
    expect(proseProblems('Set autocomplete="email" on the field and aria-label="Send" on the button.')).toEqual([]);
    expect(proseProblems('Set lang="en", then say "hello".').map((p) => p.rule)).toEqual(['straight-quote']);
  });

  it('do not read the quotes in code', () => {
    expect(rulesOf(post({ intro: "Write `<div class=\"btn\" onclick='go()'>` once." }))).toEqual([]);
  });
});

describe('the post rules', () => {
  it.each(POST_RULES.map((r) => [r.id, r] as const))('fail the example for %s', (_, rule) => {
    expect(rulesOf(post({ intro: rule.example }))).toContain(rule.id);
  });

  it.each(POST_RULES.map((r) => [r.id, r] as const))('give a reason for %s, and WRITING.md names it', (_, rule) => {
    expect(rule.reason.length).toBeGreaterThan(20);
    expect(WRITING).toContain(rule.name);
  });
});

describe('the glossary link rule', () => {
  const glossaryProblems = (intro: string) =>
    postProblems(post({ intro }), 'sample-post').filter((p) => p.rule === 'glossary-link');

  it('names the unlinked term and the post', () => {
    const [problem, ...rest] = glossaryProblems('A screen reader reads the page aloud.');
    expect(rest).toEqual([]);
    expect(problem!.detail).toContain('sample-post');
    expect(problem!.detail).toContain('screen reader');
    expect(problem!.detail).toContain('/glossary/#screen-reader');
  });

  it('passes a term whose first use links its entry', () => {
    expect(rulesOf(post({ intro: 'A [screen reader](/glossary/#screen-reader) reads the page aloud.' }))).toEqual([]);
  });

  it('allows a second, unlinked use after a linked first use', () => {
    const intro = 'A [screen reader](/glossary/#screen-reader) reads the page aloud.\n\nEvery screen reader does.';
    expect(rulesOf(post({ intro }))).toEqual([]);
  });

  it('fails a link that comes after an unlinked first use', () => {
    const intro = 'A screen reader reads the page.\n\nA [screen reader](/glossary/#screen-reader) reads it aloud.';
    expect(rulesOf(post({ intro }))).toContain('glossary-link');
  });

  it('reads a term wrapped across a line break', () => {
    expect(rulesOf(post({ intro: 'Most people who use assistive\ntechnology meet the page by keyboard.' }))).toContain(
      'glossary-link',
    );
    expect(rulesOf(post({ intro: 'Move the keyboard\nfocus with Tab.' }))).toContain('glossary-link');
  });

  it('fails a first use linked to the wrong entry', () => {
    expect(rulesOf(post({ intro: 'A [screen reader](/glossary/#aria) reads the page aloud.' }))).toContain('glossary-link');
  });

  it('does not read code', () => {
    expect(rulesOf(post({ intro: 'Set `role="dialog"` so the `screen reader` knows.' }))).toEqual([]);
    expect(rulesOf(post({ intro: '```html\n<!-- a screen reader reads this -->\n```' }))).toEqual([]);
  });

  it('reads every glossary entry, from the glossary itself', () => {
    for (const entry of GLOSSARY) {
      // The entry's own words, as its term or definition first uses them ("Level AA" for level).
      const words = `${entry.term}. ${entry.definition}`.match(entryWords(entry.id))?.[0];
      expect(words, entry.id).toBeDefined();
      expect(glossaryProblems(`${words} opens this sentence.`).map((p) => p.detail).join(), entry.id).toContain(
        `/glossary/#${entry.id}`,
      );
    }
  });

  it('fails a link to an id the glossary does not have', () => {
    const [problem, ...rest] = glossaryProblems('A [screen reader](/glossary/#screen-raeder) reads the page aloud.').filter(
      (p) => p.detail.includes('screen-raeder'),
    );
    expect(rest).toEqual([]);
    expect(problem!.detail).toMatch(/sample-post links \/glossary\/#screen-raeder, which the glossary does not have/);
  });

  it('reads a capitalised term in mid-sentence as a name, not the term', () => {
    expect(rulesOf(post({ intro: 'The Web Accessibility Directive covers public sector sites.' }))).toEqual([]);
    expect(rulesOf(post({ intro: 'Tick Accessibility in the Lighthouse panel.' }))).toEqual([]);
    expect(rulesOf(post({ intro: 'Web accessibility starts with the code.' }))).toContain('glossary-link');
    expect(rulesOf(post({ intro: 'Accessibility starts with the code.' }))).toContain('glossary-link');
  });

  it('reads a term inside a longer one as the longer one', () => {
    const intro = 'The [European Accessibility Act](/glossary/#european-accessibility-act) is an EU law.';
    expect(rulesOf(post({ intro }))).toEqual([]);
  });

  it('does not read headings or the text of other links', () => {
    const headed = post().replace('## Measuring a border', '## Testing with a screen reader');
    expect(rulesOf(headed)).toEqual([]);
    const sources = `${SOURCES}- [Using ARIA](https://www.w3.org/TR/using-aria/), W3C\n`;
    expect(rulesOf(post({ sources }))).toEqual([]);
  });
});

describe('a built page (e2e/quotes.spec.ts runs it over dist/)', () => {
  const page = (head: string, body: string) => `<!doctype html><html><head>${head}</head><body>${body}</body></html>`;

  it('passes curly quotes in text, attributes and the description', () => {
    const html = page(
      '<title>What’s new</title><meta name="description" content="A “Read more” link" />',
      '<p>The browser’s ring</p><img alt="A “Skip” link" src="a.png" />',
    );
    expect(straightQuoteProblems(html)).toEqual([]);
  });

  it('fails a straight apostrophe or quote in text, however it is escaped', () => {
    expect(straightQuoteProblems(page('', "<p>The browser's ring</p>"))).toHaveLength(1);
    expect(straightQuoteProblems(page('', '<p>The browser&#x27;s ring</p>'))).toHaveLength(1);
    expect(straightQuoteProblems(page('', '<li>A link reading &quot;Read more&quot;</li>'))).toHaveLength(1);
    expect(straightQuoteProblems(page('<title>What&#x27;s new</title>', ''))).toHaveLength(1);
  });

  it('fails one in an attribute people read, or in the description', () => {
    for (const attr of ['alt', 'aria-label', 'title', 'placeholder'])
      expect(straightQuoteProblems(page('', `<span ${attr}="the browser&#x27;s ring"></span>`)), attr).toHaveLength(1);
    expect(
      straightQuoteProblems(page('<meta name="description" content="What&#x27;s new" />', '')),
    ).toHaveLength(1);
    expect(
      straightQuoteProblems(page('<meta property="og:title" content="What&#x27;s new" />', '')),
    ).toHaveLength(1);
  });

  it('leaves code, scripts, styles, JSON-LD and addresses alone', () => {
    const html = page(
      '<style>a[href="x"]{content:"\'"}</style><script type="application/ld+json">{"name":"What\'s"}</script>',
      '<a href="/a?b=\'c\'" class="x"><code>alt=""</code></a>' +
        '<pre><code>&lt;div class=&quot;btn&quot;&gt;\n<span>it&#x27;s</span></code></pre>' +
        '<script>const a = "b\'s";</script><p>An icon with alt=&quot;&quot;, or &lt;html lang=&quot;en&quot;&gt;.</p>',
    );
    expect(straightQuoteProblems(html)).toEqual([]);
  });

  it('names the text that broke it', () => {
    expect(straightQuoteProblems(page('', '<p>Ten tabs called &quot;Home&quot;</p>'))).toEqual([
      'text: Ten tabs called "Home"',
    ]);
  });
});

describe('a post', () => {
  it('fails without frontmatter', () => {
    expect(rulesOf(post().replace(/^---[\s\S]*?---\n/, ''))).toContain('frontmatter');
  });

  it('fails with a frontmatter field missing', () => {
    expect(rulesOf(post({ front: FRONT.replace(/^published: .*\n/m, '') }))).toContain('frontmatter');
  });

  it('fails when it links no criterion page', () => {
    const source = post({
      front: FRONT.replace(/^criteria: .*$/m, 'criteria: []'),
    }).replace('(/criteria/1.4.11/)', '(/criteria/)');
    expect(rulesOf(source)).toContain('criterion-link');
  });

  it('counts an embed as a criterion link, as the parser does, and adds no prose for it', () => {
    const embedOnly = post()
      .replace('[1.4.11 Non-text Contrast](/criteria/1.4.11/) holds', 'A control is held')
      .replace('## Measuring a border\n\n', '## Measuring a border\n\n::example{num="1.4.11"}\n\n');
    expect(embedOnly).not.toContain('(/criteria/');
    expect(rulesOf(embedOnly)).toEqual([]);
    const withLab = post().replace('## Measuring a border\n\n', '## Measuring a border\n\n::lab{id="non-text-contrast" num="1.4.11"}\n\n');
    expect(rulesOf(withLab)).toEqual([]);
  });

  it('fails when a criterion link does not name the criterion', () => {
    expect(rulesOf(post().replace('[1.4.11 Non-text Contrast]', '[the border rule]'))).toContain('criterion-name');
  });

  it('fails with no Sources section', () => {
    expect(rulesOf(post({ sources: '' }))).toContain('sources');
  });

  it('fails when no source is on an allowed domain', () => {
    const sources = '## Sources\n\n- [A blog about contrast](https://example.com/contrast/)\n';
    expect(rulesOf(post({ sources }))).toContain('sources');
  });

  it('fails when a source is off the allowed domains', () => {
    const sources = `${SOURCES}- [A blog about contrast](https://example.com/contrast/)\n`;
    expect(rulesOf(post({ sources }))).toContain('sources');
  });

  it('accepts a source on a subdomain of an allowed domain', () => {
    const sources = `${SOURCES}- [The European Accessibility Act](https://eur-lex.europa.eu/eli/dir/2019/882/oj), EUR-Lex\n`;
    expect(rulesOf(post({ sources }))).toEqual([]);
  });

  it(`fails under ${WORDS.min} words and over ${WORDS.max}`, () => {
    expect(rulesOf(post({ paragraphs: 10 }))).toContain('length');
    expect(rulesOf(post({ paragraphs: 45 }))).toContain('length');
  });
});

describe('every post', () => {
  const files = existsSync(POSTS_DIR) ? readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md')) : [];
  it.each(files.length ? files : ['(no posts yet)'])('%s meets docs/WRITING.md', (file) => {
    if (!files.length) return;
    const problems = postProblems(readFileSync(join(POSTS_DIR, file), 'utf8'), file.replace(/\.md$/, ''));
    expect(problems.map((p) => `${p.rule}: ${p.detail}`)).toEqual([]);
  });
});

describe('every test procedure and common question', () => {
  it('reads the procedure, questions and answers of a record, in page order', () => {
    const record = {
      num: '9.9.9',
      procedure: ['Open the page.', 'Tab to the field.'],
      questions: [{ question: 'Is it?', answer: 'It is.' }],
    };
    expect(recordProse(record)).toEqual(['Open the page.', 'Tab to the field.', 'It is.', 'Is it?']);
  });

  it('reads a glossary link as the words the reader sees', () => {
    const record = { num: '9.9.9', plain: 'A [screen reader](glossary#screen-reader) reads it.' };
    expect(recordProse(record)).toEqual(['A screen reader reads it.']);
  });

  it.each(['4.1.2', '4.1.3'])('reach the test procedure and common questions of %s', (num) => {
    const record = CORPUS.find((r) => r.num === num)!;
    const rules = (r: object) => recordProse(r).flatMap((text) => proseProblems(text).map((p) => p.rule));
    expect(rules(record)).toEqual([]);
    const step = { ...record, procedure: [...record.procedure, 'Check the toggle is seamless.'] };
    expect(rules(step)).toEqual(['seamless']);
    const [first, ...rest] = record.questions;
    const answer = { ...record, questions: [{ ...first!, answer: `${first!.answer} Delve into it.` }, ...rest] };
    expect(rules(answer)).toEqual(['delve']);
    const question = { ...record, questions: [{ ...first!, question: 'Can I leverage ARIA?' }, ...rest] };
    expect(rules(question)).toEqual(['leverage']);
  });

  it.each(CORPUS.map((r) => [r.num, r] as const))('%s meets docs/WRITING.md', (_, record) => {
    const problems = recordProblems(record);
    expect(problems.map((p) => `${p.rule}: ${p.detail}`)).toEqual([]);
  });
});

describe('every glossary definition', () => {
  const rules = (entries: readonly GlossaryEntry[]) =>
    glossaryProse(entries).flatMap((text) => proseProblems(text).map((p) => p.rule));

  it('reads the term and the definition of every entry', () => {
    expect(glossaryProse(GLOSSARY)).toHaveLength(GLOSSARY.length * 2);
    expect(rules(GLOSSARY)).toEqual([]);
    const [first, ...rest] = GLOSSARY;
    const planted = { ...first!, definition: `${first!.definition} Assistive technology can unlock the web.` };
    expect(rules([planted, ...rest])).toEqual(['unlock']);
  });

  it.each(GLOSSARY.map((e) => [e.id, e] as const))('%s meets docs/WRITING.md', (_, entry) => {
    const problems = glossaryProse([entry]).flatMap((text) => proseProblems(text));
    expect(problems.map((p) => `${p.rule}: ${p.detail}`)).toEqual([]);
  });

  it.each(GLOSSARY.map((e) => [e.id, e] as const))('%s is one or two sentences', (_, entry) => {
    expect(sentences(entry.definition).length).toBeGreaterThanOrEqual(1);
    expect(sentences(entry.definition).length).toBeLessThanOrEqual(GLOSSARY_SENTENCES);
  });

  it('counts sentences, not the full stops in a version number', () => {
    expect(sentences('WCAG 2.2 has 55 of them. It was published in 2023.')).toHaveLength(2);
    expect(sentences('One. Two. Three.')).toHaveLength(3);
  });
});

describe('the restatement, impact, history and see-also reasons (#100)', () => {
  /** A record whose prose meets every rule, to break one field at a time. */
  const clean = {
    num: '9.9.9',
    plain: 'Every image needs a text alternative. Decoration is hidden.',
    impact:
      'People who cannot see an image hear its alternative read aloud. Without one, they miss what the image was for.',
    history: 'WCAG 2.0 added it in 2008.',
    seeAlso: [
      { num: '1.4.5', reason: 'Text drawn as a picture needs the same care.' },
      { num: '4.1.2', reason: 'A control drawn as an image needs a name too.' },
    ],
    procedure: ['Open the page.', 'Find each image.', 'Read its alternative.'],
    questions: [{ question: 'Is it?', answer: 'Yes, it is.' }],
  };
  const rulesOf = (record: object) => recordProblems(record).map((p) => p.rule);

  it('pass a record that meets them', () => {
    expect(recordProblems(clean)).toEqual([]);
  });

  it('read every field for banned constructions', () => {
    expect(rulesOf({ ...clean, plain: `${clean.plain} It is seamless.` })).toEqual(['seamless']);
    expect(rulesOf({ ...clean, impact: `${clean.impact} Alt text empowers them.` })).toEqual(['empower']);
    expect(rulesOf({ ...clean, history: 'WCAG 2.0 leveraged it in 2008.' })).toEqual(['leverage']);
    const seeAlso = [{ num: '1.4.5', reason: 'Delve into images of text.' }, clean.seeAlso[1]!];
    expect(rulesOf({ ...clean, seeAlso })).toEqual(['delve']);
  });

  it.each(FIELD_RULES.map((r) => [r.id, r] as const))('fail the example for %s', (_, rule) => {
    expect(rulesOf({ ...clean, ...rule.example })).toEqual([rule.id]);
  });

  it.each(FIELD_RULES.map((r) => [r.id, r] as const))('give a reason for %s, and WRITING.md names it', (_, rule) => {
    expect(rule.reason.length).toBeGreaterThan(20);
    expect(WRITING).toContain(rule.name);
  });

  it('hold the restatement to three sentences', () => {
    expect(rulesOf({ ...clean, plain: 'One. Two. Three.' })).toEqual([]);
    expect(rulesOf({ ...clean, plain: 'One. Two. Three. Four.' })).toEqual(['restatement-length']);
  });

  it('do not end a sentence at a criterion number, a ratio or a closing quotation mark', () => {
    expect(rulesOf({ ...clean, plain: 'See 1.4.3 for 4.5:1 text. It asks “would they know the same thing”. Done.' })).toEqual([]);
  });

  it('hold impact to two to four sentences', () => {
    expect(rulesOf({ ...clean, impact: 'People miss it.' })).toEqual(['impact-length']);
    expect(rulesOf({ ...clean, impact: 'People miss it. Two. Three. Four.' })).toEqual([]);
    expect(rulesOf({ ...clean, impact: 'People miss it. Two. Three. Four. Five.' })).toEqual(['impact-length']);
  });

  it('name at least one group of people in the impact', () => {
    expect(rulesOf({ ...clean, impact: 'The page breaks. Words are cut off.' })).toEqual(['impact-group']);
    expect(rulesOf({ ...clean, impact: 'The page breaks. Anyone who zooms loses words.' })).toEqual([]);
    expect(rulesOf({ ...clean, impact: 'The page breaks. Keyboard users lose their place.' })).toEqual([]);
    expect(rulesOf({ ...clean, impact: 'The page breaks. A reader who zooms loses words.' })).toEqual([]);
  });

  it('hold history to one to four sentences with a year', () => {
    expect(rulesOf({ ...clean, history: 'In 1999. Two. Three. Four.' })).toEqual([]);
    expect(rulesOf({ ...clean, history: 'In 1999. Two. Three. Four. Five.' })).toEqual(['history-length']);
    expect(rulesOf({ ...clean, history: 'WCAG 2.0 added it.' })).toEqual(['history-year']);
  });

  it('hold each see-also reason to one sentence under 90 characters', () => {
    const reason = (text: string) => ({ ...clean, seeAlso: [{ num: '1.4.5', reason: text }, clean.seeAlso[1]!] });
    expect(rulesOf(reason(`${'a'.repeat(88)}.`))).toEqual([]);
    expect(rulesOf(reason(`${'a'.repeat(89)}.`))).toEqual(['reason-length']);
    expect(rulesOf(reason('Read it. Then come back.'))).toEqual(['reason-length']);
  });

  it('have nothing to check on a record without the new fields', () => {
    const { impact: _i, history: _h, seeAlso: _s, ...old } = clean;
    expect(recordProblems(old)).toEqual([]);
  });
});

describe('the quick check (#116)', () => {
  const quickCheck = {
    question: 'A form shows a grey placeholder and no label. Does it pass?',
    answer: 'No, it fails. The placeholder disappears as soon as someone types.',
    verdict: 'fail' as const,
  };
  const record = { num: '9.9.9', procedure: ['Open the page.'], quickCheck };
  const rulesOf = (r: object) => recordProblems(r).map((p) => p.rule);

  it('reads the question and the answer, not the verdict', () => {
    expect(recordProse(record)).toEqual([quickCheck.question, quickCheck.answer, 'Open the page.']);
    expect(rulesOf(record)).toEqual([]);
  });

  it('fails a question or an answer with a banned construction', () => {
    expect(rulesOf({ ...record, quickCheck: { ...quickCheck, question: 'Is this a seamless form?' } })).toEqual([
      'seamless',
    ]);
    expect(rulesOf({ ...record, quickCheck: { ...quickCheck, answer: 'No. Labels empower people.' } })).toEqual([
      'empower',
    ]);
  });
});
