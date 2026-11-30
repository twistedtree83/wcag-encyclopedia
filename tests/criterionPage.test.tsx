import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { postsAbout } from '../src/blog/post';
import { POSTS } from '../src/blog/posts';
import { CORPUS, criterion } from '../src/criteria/corpus';
import { render, ROUTES } from '../src/entry-server';
import type { CriterionRecord } from '../src/criteria/types';
import { termText } from '../src/glossary/terms';
import { CriterionPage } from '../src/pages/CriterionPage';
import { RouteProvider } from '../src/site/RouteContext';
import { criterionPath } from '../src/site/routes';

/**
 * The criterion page as the build writes it: the static HTML a reader gets before any script
 * runs (ADR 0001). Optional sections appear only when the record has something to put in them.
 */

// Adds a fixture lab; every real lab still resolves through the real registry.
vi.mock('../src/labs/registry', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/labs/registry')>();
  return {
    ...real,
    labById: (id: string) =>
      id === 'fixture-lab'
        ? { id, title: 'Try it: a fixture lab', Lab: () => <p>Fixture lab body</p> }
        : real.labById(id),
  };
});

const main = (html: string) => html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const h2s = (html: string) =>
  [...main(html).matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((m) => m[1]!.replace(/<[^>]+>/g, ''));
const decode = (s: string) =>
  s
    .replaceAll('&#x27;', "'")
    .replaceAll('&quot;', '"')
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>');

/** A criterion page for a record that is not in the corpus as it stands (a fixture field added). */
function renderPage(record: CriterionRecord) {
  const route = { path: criterionPath(record.num), page: 'criterion' as const, num: record.num };
  return renderToString(
    <RouteProvider value={route}>
      <CriterionPage record={record} />
    </RouteProvider>,
  );
}

function page(num: string) {
  const route = ROUTES.find((r) => r.num === num)!;
  return render(route).html;
}

describe('every criterion page', () => {
  it('is rendered for all 55 criteria', () => {
    expect(ROUTES.filter((r) => r.page === 'criterion')).toHaveLength(55);
  });

  // The first of these pays for the first full page render, which has passed vitest's 5 s
  // default on a loaded machine; the rest are a few ms each.
  for (const record of CORPUS) {
    it(
      `${record.num} has its name, restatement and both captions in the static HTML`,
      () => {
        const html = decode(page(record.num));
        expect(html).toMatch(new RegExp(`<h1[^>]*>${escapeRe(record.name)}</h1>`));
        // A glossary link (#103) shows as its words, inside a link.
        expect(html.replace(/<\/?a\b[^>]*>/g, '')).toContain(termText(record.plain));
        expect(html).toContain(record.fail.caption);
        expect(html).toContain(record.pass.caption);
      },
      30_000,
    );
  }
});

describe('the anatomy', () => {
  it('puts the breadcrumb first, with the current page marked', () => {
    const html = decode(page('2.4.11'));
    const crumbs = html.slice(
      html.indexOf('<nav class="trail"'),
      html.indexOf('</nav>', html.indexOf('<nav class="trail"')),
    );
    expect(crumbs).toContain('aria-label="Breadcrumb"');
    expect(crumbs).toContain('href="../../"');
    expect(crumbs).toContain('href="../"');
    expect(crumbs).toMatch(/aria-current="page"[^>]*>2\.4\.11 Focus Not Obscured \(Minimum\)</);
    expect(html.indexOf('class="trail"')).toBeLessThan(html.indexOf('<h1'));
  });

  it('shows the facts card with In WCAG since', () => {
    const html = decode(page('2.4.11'));
    const facts = html.slice(html.indexOf('<dl class="facts'), html.indexOf('</dl>'));
    const pairs = [...facts.matchAll(/<dt>(.*?)<\/dt><dd>(.*?)<\/dd>/g)].map((m) => [
      m[1],
      m[2]!.replace(/<[^>]+>/g, ''),
    ]);
    expect(pairs).toEqual([
      ['Principle', 'Operable'],
      ['Guideline', '2.4'],
      ['Level', 'AA'],
      ['In WCAG since', '2.2'],
      ['Number', '2.4.11'],
    ]);
  });

  it('tags a criterion new in 2.2, and only those', () => {
    const head = (num: string) => main(page(num)).match(/class="ch"[\s\S]*?<\/section>/)![0];
    expect(head('2.4.11')).toContain('New in 2.2');
    expect(head('2.4.7')).not.toContain('New in 2.2');
  });

  for (const record of CORPUS) {
    it(`${record.num} shows its sections in order, the optional ones only when it has them`, () => {
      const expected = [
        ...(record.impact ? ['Why it matters'] : []),
        'Broken, then fixed',
        ...(record.quickCheck ? ['Does this pass?'] : []),
        ...(record.diff ? ['What changed in the code'] : []),
        ...(record.demos?.length ? ['Watch it happen'] : []),
        'How to test',
        'Common questions',
        ...(record.history ? ['Where it came from'] : []),
        ...(record.labs?.length ? ['Try it yourself'] : []),
        ...(postsAbout(record.num, POSTS).length ? ['Further reading'] : []),
        record.seeAlso
          ? 'See also'
          : record.guideline === '1.1' || record.guideline === '2.3'
            ? expect.stringMatching(/^More from /)
            : `Also in guideline ${record.guideline}`,
      ];
      expect(h2s(page(record.num))).toEqual(expected);
    });
  }

  it('puts How to test and Common questions between the demos and the labs on 4.1.2 and 4.1.3', () => {
    for (const num of ['4.1.2', '4.1.3']) {
      expect(h2s(page(num))).toEqual([
        'Why it matters',
        'Broken, then fixed',
        'Does this pass?',
        'What changed in the code',
        'Watch it happen',
        'How to test',
        'Common questions',
        'Where it came from',
        'Try it yourself',
        ...(postsAbout(num, POSTS).length ? ['Further reading'] : []),
        'See also',
      ]);
    }
  });

  it('shows the test procedure as an ordered list, one step per item', () => {
    const record = {
      ...criterion('2.4.11')!,
      procedure: ['Open the page.', 'Press Tab until the footer link has focus.', 'Look at the link.'],
    };
    const html = decode(main(`<main>${renderPage(record)}</main>`));
    const section = html.slice(html.indexOf('id="procedure-title"'));
    const list = section.slice(section.indexOf('<ol'), section.indexOf('</ol>'));
    expect([...list.matchAll(/<li>(.*?)<\/li>/g)].map((m) => m[1])).toEqual(record.procedure);
  });

  it('shows each common question as a heading, with its answer under it', () => {
    const record = {
      ...criterion('2.4.11')!,
      questions: [
        { question: 'Does a sticky header count?', answer: 'Yes, when it covers the focused control.' },
        { question: 'Does a cookie banner count?', answer: 'Only while it is open.' },
      ],
    };
    const html = decode(main(`<main>${renderPage(record)}</main>`));
    const start = html.indexOf('id="questions-title"');
    const section = html.slice(start, html.indexOf('</section>', start));
    const pairs = [...section.matchAll(/<h3[^>]*>(.*?)<\/h3>\s*<p>(.*?)<\/p>/g)].map((m) => [m[1], m[2]]);
    expect(pairs).toEqual([
      ['Does a sticky header count?', 'Yes, when it covers the focused control.'],
      ['Does a cookie banner count?', 'Only while it is open.'],
    ]);
  });

  it('mounts one player per demo, so 2.4.7 has two and 1.4.3 none', () => {
    const players = (num: string) => (page(num).match(/<figure class="demo"/g) ?? []).length;
    expect(players('2.4.7')).toBe(2);
    expect(players('1.4.10')).toBe(1);
    expect(players('1.4.3')).toBe(0);
    const total = CORPUS.reduce((n, r) => n + players(r.num), 0);
    expect(total).toBe(9);
    // Renders every criterion page: well past vitest's 5 s default on a loaded machine.
  }, 60_000);

  it('shows a lab under Try it yourself when the record has one', () => {
    const html = renderPage({ ...criterion('2.4.11')!, labs: ['fixture-lab'] });
    expect(h2s(`<main>${html}</main>`)).toContain('Try it yourself');
    expect(html).toContain('Try it: a fixture lab');
    expect(html).toContain('Fixture lab body');
  });

  it('shows up to six index cards linking to their criterion pages', () => {
    // A record without "See also" (#100) gets the computed list, so 1.4.3 is read without it.
    const { seeAlso: _, ...withoutSeeAlso } = criterion('1.4.3')!;
    const html = renderPage(withoutSeeAlso);
    const cards = [...html.matchAll(/<li><a class="surf" href="([^"]+)"/g)].map((m) => m[1]);
    expect(cards).toEqual([
      '../1.4.1/',
      '../1.4.2/',
      '../1.4.4/',
      '../1.4.5/',
      '../1.4.10/',
      '../1.4.11/',
    ]);
  });

  it('pages to the previous and next criterion, and only one way at the ends', () => {
    const pager = (num: string) => {
      const html = page(num);
      const block = html.slice(html.indexOf('class="pager"'));
      return [...block.matchAll(/<a[^>]*href="([^"]+)"[^>]*rel="(prev|next)"/g)].map((m) => [
        m[2],
        m[1],
      ]);
    };
    expect(pager('1.4.10')).toEqual([
      ['prev', '../1.4.5/'],
      ['next', '../1.4.11/'],
    ]);
    expect(pager('1.1.1')).toEqual([['next', '../1.2.1/']]);
    expect(pager('4.1.3')).toEqual([['prev', '../4.1.2/']]);
  });
});

describe('the learning path step (#101)', () => {
  /** The step indicator, from its start to the pager that follows it. */
  const step = (num: string) => {
    const html = page(num);
    const at = html.search(/class="path-step[ "]/);
    return at === -1 ? null : html.slice(at, html.indexOf('class="pager"'));
  };
  const text = (block: string) => decode(block.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');

  it('names the step and links to the next one, above the pager', () => {
    const block = step('2.1.1');
    expect(block).not.toBeNull();
    expect(text(block!)).toContain('Step 3 of 6');
    expect(block).toMatch(/href="\.\.\/2\.4\.7\/"/);
  });

  it('sends the last step on to the all-criteria index', () => {
    const block = step('3.3.2');
    expect(block).not.toBeNull();
    expect(text(block!)).toContain('Step 6 of 6');
    expect(block).toMatch(/href="\.\.\/"/);
  });

  it('shows nothing on a criterion off the path', () => {
    expect(step('1.4.4')).toBeNull();
  });
});

describe('why it matters, where it came from, and see also (#100)', () => {
  const fixture = {
    ...criterion('2.4.11')!,
    impact: 'Keyboard users lose track of where they are. They press Tab and see nothing move.',
    history: 'WCAG 2.2 added it in 2023.',
    seeAlso: [
      { num: '2.4.7', reason: 'A focus ring has to be visible before it can be covered.' },
      { num: '1.4.10', reason: 'Zoomed pages are where sticky bars cover the most.' },
    ],
  };
  const html = () => decode(main(`<main>${renderPage(fixture)}</main>`));
  const section = (doc: string, id: string) => {
    const start = doc.lastIndexOf('<section', doc.indexOf(`id="${id}"`));
    return doc.slice(start, doc.indexOf('</section>', start));
  };

  it('puts Why it matters after the restatement and before Broken, then fixed', () => {
    const doc = html();
    expect(h2s(doc)[0]).toBe('Why it matters');
    expect(h2s(doc)[1]).toBe('Broken, then fixed');
    expect(doc.indexOf(fixture.plain)).toBeLessThan(doc.indexOf('Why it matters'));
    expect(section(doc, 'impact-title')).toContain(fixture.impact);
  });

  it('puts Where it came from straight after Common questions, ending with the Understanding page', () => {
    const doc = html();
    const heads = h2s(doc);
    expect(heads[heads.indexOf('Common questions') + 1]).toBe('Where it came from');
    const history = section(doc, 'history-title');
    expect(history).toContain(fixture.history);
    expect(history).toContain(
      'href="https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html"',
    );
    expect(history.indexOf(fixture.history)).toBeLessThan(history.indexOf('w3.org/WAI/WCAG22/Understanding/'));
  });

  it('replaces the computed list with each see-also criterion as a card with its reason', () => {
    const doc = html();
    expect(h2s(doc).at(-1)).toBe('See also');
    expect(doc).not.toContain('Also in guideline');
    const cards = [...section(doc, 'also-title').matchAll(/<li><a class="surf" href="([^"]+)"[\s\S]*?<\/li>/g)];
    expect(cards.map((m) => m[1])).toEqual(['../2.4.7/', '../1.4.10/']);
    expect(cards[0]![0]).toContain(fixture.seeAlso[0]!.reason);
    expect(cards[1]![0]).toContain(fixture.seeAlso[1]!.reason);
  });

  it('leaves out all three on a record without them, keeping the computed list', () => {
    const { impact: _i, history: _h, seeAlso: _s, ...old } = fixture;
    const doc = decode(main(`<main>${renderPage(old)}</main>`));
    expect(h2s(doc)).not.toContain('Why it matters');
    expect(h2s(doc)).not.toContain('Where it came from');
    expect(h2s(doc).at(-1)).toBe('Also in guideline 2.4');
  });

  it('renders 1.1.1 with all three, linking its Understanding page', () => {
    const record = criterion('1.1.1')!;
    const doc = decode(main(page('1.1.1')));
    const heads = h2s(doc);
    expect(heads.slice(0, 2)).toEqual(['Why it matters', 'Broken, then fixed']);
    expect(heads[heads.indexOf('Common questions') + 1]).toBe('Where it came from');
    expect(heads.at(-1)).toBe('See also');
    expect(section(doc, 'history-title')).toContain(
      'href="https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html"',
    );
    for (const { reason } of record.seeAlso ?? []) expect(section(doc, 'also-title')).toContain(reason);
    expect(record.seeAlso?.length).toBeGreaterThanOrEqual(2);
  });
});

describe('the quick check (#116)', () => {
  const quickCheck = {
    question: 'A sticky footer covers the focused link. Does it pass?',
    answer: 'The focused link is hidden entirely, so the reader cannot see where focus went.',
    verdict: 'fail' as const,
  };
  const fixture = { ...criterion('2.4.11')!, quickCheck };
  const html = (record: CriterionRecord) => decode(main(`<main>${renderPage(record)}</main>`));
  const section = (doc: string) => {
    const start = doc.lastIndexOf('<section', doc.indexOf('id="quick-check-title"'));
    return doc.slice(start, doc.indexOf('</section>', start));
  };

  it('puts Does this pass? straight after Broken, then fixed', () => {
    const heads = h2s(html(fixture));
    expect(heads[heads.indexOf('Broken, then fixed') + 1]).toBe('Does this pass?');
  });

  it('pre-renders the question and the answer, behind a button that controls it', () => {
    const doc = section(html(fixture));
    expect(doc).toContain(quickCheck.question);
    expect(doc).toContain(quickCheck.answer);
    const button = doc.match(/<button[^>]*>/)?.[0] ?? '';
    expect(button).toContain('type="button"');
    expect(button).toContain('aria-expanded="false"');
    const controls = button.match(/aria-controls="([^"]+)"/)?.[1];
    expect(controls).toBeTruthy();
    const region = doc.slice(doc.indexOf(`id="${controls}"`));
    expect(region.slice(0, region.indexOf('>'))).toContain('aria-live="polite"');
    expect(region).toContain(quickCheck.answer);
    expect(doc.indexOf(quickCheck.question)).toBeLessThan(doc.indexOf('<button'));
  });

  it('hides the button until the script runs, so the static page shows the answer and no dead control', () => {
    const button = section(html(fixture)).match(/<button[^>]*>/)?.[0] ?? '';
    expect(button).toMatch(/\shidden=""/);
  });

  it('states the verdict in words beside a glyph, not in colour alone', () => {
    expect(section(html(fixture))).toMatch(/<svg[^>]*aria-hidden="true"[\s\S]*?<\/svg>Fails 2\.4\.11/);
    const pass = section(html({ ...fixture, quickCheck: { ...quickCheck, verdict: 'pass' } }));
    expect(pass).toMatch(/<svg[^>]*aria-hidden="true"[\s\S]*?<\/svg>Passes 2\.4\.11/);
    expect(pass).not.toContain('Fails');
  });

  it('leaves the section out on a record without one', () => {
    const { quickCheck: _q, ...old } = fixture;
    expect(h2s(html(old))).not.toContain('Does this pass?');
  });

  it('renders 1.4.3’s near the examples, with the answer in the built page', () => {
    const record = criterion('1.4.3')!;
    const doc = decode(main(page('1.4.3')));
    const heads = h2s(doc);
    expect(heads[heads.indexOf('Broken, then fixed') + 1]).toBe('Does this pass?');
    expect(section(doc)).toContain(record.quickCheck!.question);
    expect(section(doc)).toContain(record.quickCheck!.answer);
  });
});

describe('glossary links in criterion prose (#103)', () => {
  const fixture: CriterionRecord = {
    ...criterion('2.4.11')!,
    plain: 'A [screen reader](glossary#screen-reader) reads the page aloud.',
    impact: 'People who move [keyboard focus](glossary#keyboard-focus) lose track. They see nothing move.',
    procedure: ['Turn on [voice control](glossary#voice-control) and say a name.', 'Step two.', 'Step three.'],
    questions: [{ question: 'Does it?', answer: 'Yes. Its [accessible name](glossary#accessible-name) counts.' }],
    history: 'WCAG 2.2 added it in 2023, after [WCAG](glossary#wcag) 2.1.',
  };
  const doc = () => decode(main(`<main>${renderPage(fixture)}</main>`));

  it('links each marked term to its glossary entry, relative to the page', () => {
    const html = doc();
    expect(html).toContain('<a href="../../glossary/#screen-reader">screen reader</a>');
    expect(html).toContain('<a href="../../glossary/#keyboard-focus">keyboard focus</a>');
    expect(html).toContain('<a href="../../glossary/#voice-control">voice control</a>');
    expect(html).toContain('<a href="../../glossary/#accessible-name">accessible name</a>');
    expect(html).toContain('<a href="../../glossary/#wcag">WCAG</a>');
  });

  it('shows none of the markup to the reader', () => {
    expect(doc()).not.toContain('](glossary#');
  });
});

describe('live examples before any script runs (#43)', () => {
  const examples = (html: string) =>
    html.slice(html.indexOf('id="examples-title"'), html.indexOf('</section>', html.indexOf('id="examples-title"')));

  it('pre-renders 4.1.2’s static stages, with no input bar and no live example', () => {
    const html = decode(examples(page('4.1.2')));
    expect(html).toContain('"" — group');
    expect(html).toContain('"Email notifications, switch, on"');
    expect(html).not.toContain('inbar');
    expect(html).not.toContain('Read it aloud');
    expect(html).not.toContain('ex--live');
  });
});

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
