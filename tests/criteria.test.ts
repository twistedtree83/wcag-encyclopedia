import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import {
  CORPUS,
  criterion,
  criteriaFor,
  criteriaInPrinciple,
  glossaryLinkProblems,
  unlinkedTermProblems,
  populatedGuidelines,
  seeAlsoProblems,
} from '../src/criteria/corpus';
import { EXPECTED, EXPECTED_TOTAL, expectedFor, understandingUrl } from '../src/criteria/manifest';
import { GUIDELINES, LEARNING_PATH, PRINCIPLES, guidelineFor } from '../src/criteria/structure';
import {
  flagshipCriteria,
  LABS,
  uncoveredCriteria,
  unresolvedLabs,
} from '../src/labs/registry';
import { unresolvedInstruments } from '../src/live/instruments';
import { palettes, THEMES, type Token } from '../src/theme/tokens';

/**
 * Data integrity.
 *
 * Two jobs. First, every authored record is complete and internally consistent — no card can
 * ship without a restatement or an example. Second, every record matches the closed manifest
 * of 55 Level A/AA criteria, so a typo'd number or a mislabelled level fails the gate.
 *
 * The manifest is asserted complete and correct here from day one. The corpus grows toward
 * it: `every record is in the manifest` holds now, and the content tasks close the gap until
 * the two sets are equal.
 */

describe('the WCAG 2.2 manifest', () => {
  it('holds exactly 55 Level A and AA criteria', () => {
    expect(EXPECTED.length).toBe(EXPECTED_TOTAL);
  });

  it('splits 20 / 20 / 13 / 2 across the four principles', () => {
    const byPrinciple = (n: number) =>
      EXPECTED.filter((c) => c.num.startsWith(`${n}.`)).length;
    expect([byPrinciple(1), byPrinciple(2), byPrinciple(3), byPrinciple(4)]).toEqual([
      20, 20, 13, 2,
    ]);
  });

  it('omits 4.1.1 Parsing, which WCAG 2.2 removed', () => {
    expect(EXPECTED.find((c) => c.num === '4.1.1')).toBeUndefined();
  });

  it('holds only Level A and AA — AAA is out of the closed set', () => {
    for (const entry of EXPECTED) {
      expect(['A', 'AA'], entry.num).toContain(entry.level);
    }
  });

  it('lists every criterion once, under a guideline that exists', () => {
    const nums = EXPECTED.map((c) => c.num);
    expect(nums.length).toBe(new Set(nums).size);
    for (const entry of EXPECTED) {
      expect(guidelineFor(entry.guideline), entry.num).toBeDefined();
    }
  });
});

describe('the Understanding pages', () => {
  // The link that ends "Where it came from" is data, never typed into prose (#100).
  it('gives each criterion its WCAG 2.2 Understanding page', () => {
    expect(understandingUrl('1.1.1')).toBe('https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html');
    expect(understandingUrl('1.4.3')).toBe('https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html');
    expect(understandingUrl('3.3.4')).toBe(
      'https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html',
    );
    expect(understandingUrl('2.4.11')).toBe(
      'https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html',
    );
  });

  it('has a distinct page for all 55', () => {
    const urls = EXPECTED.map((e) => understandingUrl(e.num));
    expect(new Set(urls).size).toBe(EXPECTED_TOTAL);
    for (const url of urls) expect(url).toMatch(/^https:\/\/www\.w3\.org\/WAI\/WCAG22\/Understanding\/[a-z-]+\.html$/);
  });

  it('throws on a number outside the corpus', () => {
    expect(() => understandingUrl('9.9.9')).toThrow(/9\.9\.9/);
  });
});

describe('the structure', () => {
  it('has four principles and thirteen guidelines', () => {
    expect(PRINCIPLES).toHaveLength(4);
    expect(GUIDELINES).toHaveLength(13);
  });

  it('gives every principle a distinct accent *and* a distinct marker shape', () => {
    // Hue alone must never carry the grouping (CONTEXT.md; 1.4.1 applied to the site itself).
    // Principle marks live in swatch.css: `.mk.pN` (inline markers). Home's principle cards are
    // marked by the principle's number instead (homePage.test.tsx).
    const css = readFileSync('src/styles/swatch.css', 'utf8');
    const block = (selector: string) => {
      const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const m = new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`).exec(css);
      return m ? m[1]! : '';
    };
    const shapeOf = (body: string) =>
      body
        .split(';')
        .map((d) => d.trim())
        .filter((d) => /^(border-radius|clip-path|transform)\s*:/.test(d))
        .join('; ');
    const nums = PRINCIPLES.map((p) => p.num);

    const marks = nums.map((n) => block(`.mk.p${n}`));
    const accents = marks.map((b) => /background:\s*var\(--(a\d)\)/.exec(b)?.[1]);
    expect(accents).toEqual(['a1', 'a2', 'a3', 'a4']);
    expect(new Set(marks.map(shapeOf)).size).toBe(4);

    for (const theme of THEMES) {
      const hexes = accents.map((a) => palettes[theme][a as Token]);
      expect(new Set(hexes).size, theme).toBe(4);
    }
  });

  it('assigns every guideline to a real principle', () => {
    for (const g of GUIDELINES) {
      expect(PRINCIPLES.map((p) => p.num), g.num).toContain(g.principle);
    }
  });
});

describe('every authored criterion record', () => {
  it('has at least one record to check', () => {
    expect(CORPUS.length).toBeGreaterThan(0);
  });

  it.each(CORPUS.map((c) => [c.num, c] as const))('%s is complete', (_num, record) => {
    expect(record.name.trim()).not.toBe('');
    expect(record.plain.trim()).not.toBe('');
    expect(record.fail.caption.trim()).not.toBe('');
    expect(record.pass.caption.trim()).not.toBe('');
    expect(typeof record.fail.render).toBe('function');
    expect(typeof record.pass.render).toBe('function');
  });

  // S-21: a test procedure of three distinct steps at least, and one common question at least.
  // Steps and questions are React keys on the page, so each is unique in its record.
  it.each(CORPUS.map((c) => [c.num, c] as const))(
    '%s has a test procedure of at least 3 steps and at least 1 common question',
    (_num, record) => {
      const steps = record.procedure;
      const questions = record.questions.map((q) => q.question);
      expect(steps.length).toBeGreaterThanOrEqual(3);
      expect(questions.length).toBeGreaterThanOrEqual(1);
      expect(new Set(steps).size).toBe(steps.length);
      expect(new Set(questions).size).toBe(questions.length);
      for (const text of [...steps, ...record.questions.flatMap((q) => [q.question, q.answer])]) {
        expect(text.trim()).not.toBe('');
      }
    },
  );

  it.each(CORPUS.map((c) => [c.num, c] as const))(
    '%s matches the manifest on level and guideline',
    (num, record) => {
      const expected = expectedFor(num);
      expect(expected, `${num} is not a Level A or AA criterion of WCAG 2.2`).toBeDefined();
      expect(record.level).toBe(expected!.level);
      expect(record.guideline).toBe(expected!.guideline);
    },
  );

  it.each(CORPUS.map((c) => [c.num, c] as const))(
    '%s has a guideline that is its number minus the last segment',
    (num, record) => {
      expect(record.guideline).toBe(num.split('.').slice(0, 2).join('.'));
    },
  );

  it('numbers every record uniquely', () => {
    const nums = CORPUS.map((c) => c.num);
    expect(nums.length).toBe(new Set(nums).size);
  });

  it('restates rather than reproducing — no normative "must"/"shall" phrasing', () => {
    for (const record of CORPUS) {
      expect(record.plain, record.num).not.toMatch(/\bshall\b/i);
    }
  });
});

describe('corpus lookups', () => {
  it('finds a criterion by number', () => {
    expect(criterion('1.4.1')?.name).toBe('Use of Color');
    expect(criterion('9.9.9')).toBeUndefined();
  });

  it('groups criteria by guideline', () => {
    for (const record of criteriaFor('1.4')) {
      expect(record.guideline).toBe('1.4');
    }
  });

  it('counts criteria per principle, 20 / 20 / 13 / 2', () => {
    expect(PRINCIPLES.map((p) => criteriaInPrinciple(p.num).length)).toEqual([20, 20, 13, 2]);
    for (const record of criteriaInPrinciple(3)) {
      expect(record.num.startsWith('3.'), record.num).toBe(true);
    }
  });

  it('reports populated guidelines in standard numeric order', () => {
    const populated = populatedGuidelines();
    expect(populated).toEqual([...populated].sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true }),
    ));
    for (const num of populated) {
      expect(guidelineFor(num), num).toBeDefined();
    }
  });
});

describe('the markup-diff variant', () => {
  const withDiff = CORPUS.filter((c) => c.diff);

  it('is used by at least one criterion', () => {
    expect(withDiff.length).toBeGreaterThan(0);
  });

  it.each(withDiff.map((c) => [c.num, c] as const))(
    '%s has a diff that actually changes something',
    (_num, record) => {
      const diff = record.diff!;
      expect(diff.title.trim()).not.toBe('');
      expect(diff.note.trim()).not.toBe('');
      expect(diff.lines.length).toBeGreaterThan(0);
      // At least one changed line — a "diff" of pure context shows nothing. Purely additive
      // diffs are legitimate: some fixes genuinely are "add this line" (1.2.5 adds a
      // descriptions track), and manufacturing a removal to balance it would be dishonest.
      const changed = diff.lines.filter((l) => l.kind !== 'context');
      expect(changed.length, 'a diff must change something').toBeGreaterThan(0);
    },
  );

  it.each(withDiff.map((c) => [c.num, c] as const))(
    '%s writes diff lines without their own leading +/- markers',
    (_num, record) => {
      // The gutter glyph is rendered, not authored — otherwise it doubles up.
      for (const line of record.diff!.lines) {
        expect(line.text.trimStart().startsWith('+ ')).toBe(false);
        expect(line.text.trimStart().startsWith('- ')).toBe(false);
      }
    },
  );
});

describe('measured contrast ratios are computed, never authored', () => {
  const ANY_RATIO = /\b\d+(\.\d+)?\s*:\s*1\b/g;
  /**
   * WCAG's own thresholds are constants of the standard, not measurements — a restatement of
   * 1.4.3 or 1.4.11 has to be able to say "3:1". What must never be authored is a ratio
   * describing *this example's* colours, because that goes stale the moment a swatch changes
   * and makes the page display a number it never measured.
   */
  const THRESHOLDS = new Set(['3:1', '4.5:1', '7:1']);
  const measurements = (text: string) =>
    (text.match(ANY_RATIO) ?? []).map((m) => m.replace(/\s/g, '')).filter((m) => !THRESHOLDS.has(m));

  it.each(CORPUS.map((c) => [c.num, c] as const))(
    '%s states no measured ratio as a literal',
    (_num, record) => {
      expect(measurements(record.plain), 'restatement').toEqual([]);
      // Captions and diffs describe this example specifically, so they may not state any
      // ratio at all — the badge next to them carries the measured number.
      expect(record.fail.caption.match(ANY_RATIO), 'fail caption').toBeNull();
      expect(record.pass.caption.match(ANY_RATIO), 'pass caption').toBeNull();
      for (const line of record.diff?.lines ?? []) {
        expect(line.text.match(ANY_RATIO), 'diff line').toBeNull();
      }
      if (record.diff) expect(record.diff.note.match(ANY_RATIO), 'diff note').toBeNull();
    },
  );
});

describe('corpus ordering', () => {
  it('lists criteria in numeric order, so 1.4.10 follows 1.4.9 rather than 1.4.1', () => {
    const key = (num: string) => {
      const [a = 0, b = 0, c = 0] = num.split('.').map(Number);
      return a * 10000 + b * 100 + c;
    };
    const keys = CORPUS.map((r) => key(r.num));
    expect(keys).toEqual([...keys].sort((x, y) => x - y));
  });
});

describe('2.3.1 is depicted, never reproduced', () => {
  it('is documented', () => {
    expect(criterion('2.3.1')).toBeDefined();
  });

  it('has no animation anywhere in the strobe example styles', async () => {
    const { readFileSync } = await import('node:fs');
    const css = readFileSync('src/styles/examples.css', 'utf8');
    expect(css.indexOf('.strobe {'), 'the strobe styles moved; point this test at them').toBeGreaterThan(-1);
    const block = css.slice(css.indexOf('.strobe {'));
    const strobeRules = block.slice(0, block.indexOf('/* ---'));
    // Reproducing this particular failure could cause a seizure in the reader the criterion
    // protects. The example is four still frames, and must stay that way.
    expect(strobeRules).not.toMatch(/animation|@keyframes|transition/);
  });
});

/**
 * The completeness gate.
 *
 * T-02 shipped `corpus ⊆ manifest` and deferred equality to the last content task, on the
 * grounds that a failing assertion is worse than an absent one while content is still landing.
 * Every Level A and AA criterion of WCAG 2.2 is now authored, so the corpus and the manifest
 * are asserted equal in both directions. From here, adding a criterion that is not in the
 * standard, or dropping one that is, breaks the build.
 */
describe('the corpus is complete', () => {
  const authored = new Set(CORPUS.map((c) => c.num));
  const expected = new Set(EXPECTED.map((c) => c.num));

  it('documents every Level A and AA criterion in WCAG 2.2', () => {
    const missing = [...expected].filter((num) => !authored.has(num));
    expect(missing, `not yet documented: ${missing.join(', ')}`).toEqual([]);
  });

  it('documents nothing outside the closed set', () => {
    const extra = [...authored].filter((num) => !expected.has(num));
    expect(extra, `not a Level A or AA criterion: ${extra.join(', ')}`).toEqual([]);
  });

  it('holds exactly 55 records', () => {
    expect(CORPUS.length).toBe(EXPECTED_TOTAL);
  });

  it('covers all thirteen guidelines', () => {
    for (const g of GUIDELINES) {
      const count = CORPUS.filter((c) => c.guideline === g.num).length;
      expect(count, `guideline ${g.num} ${g.name} has no criteria`).toBeGreaterThan(0);
    }
  });
});

/**
 * Since: the WCAG version that introduced each criterion. It drives the facts card's
 * "In WCAG since" and the "new in 2.2" filter, so it is typed once on the record and checked
 * here against the standard's own lists of what 2.1 and 2.2 added.
 */
describe('since', () => {
  const NEW_IN_2_1 = [
    '1.3.4', '1.3.5', '1.4.10', '1.4.11', '1.4.12', '1.4.13',
    '2.1.4', '2.5.1', '2.5.2', '2.5.3', '2.5.4', '4.1.3',
  ];
  const NEW_IN_2_2 = ['2.4.11', '2.5.7', '2.5.8', '3.2.6', '3.3.7', '3.3.8'];

  it.each(CORPUS.map((c) => [c.num, c] as const))('%s has a valid since', (_num, record) => {
    expect(['2.0', '2.1', '2.2']).toContain(record.since);
  });

  it('marks exactly six criteria as new in 2.2: 2.4.11, 2.5.7, 2.5.8, 3.2.6, 3.3.7, 3.3.8', () => {
    const newIn22 = CORPUS.filter((c) => c.since === '2.2').map((c) => c.num);
    expect(newIn22).toEqual(NEW_IN_2_2);
  });

  it('marks the twelve Level A and AA criteria that WCAG 2.1 added as 2.1', () => {
    const newIn21 = CORPUS.filter((c) => c.since === '2.1').map((c) => c.num);
    expect(newIn21).toEqual(NEW_IN_2_1);
  });

  it('marks the other 37 as 2.0', () => {
    expect(CORPUS.filter((c) => c.since === '2.0')).toHaveLength(37);
  });
});

/**
 * Labs: interactive exhibits a record can point at. A lab adds to a criterion's fail and pass
 * examples and never replaces them, so the completeness check above still applies to every
 * record that carries one.
 */
describe('lab references', () => {
  it('flags a reference that does not resolve to a real lab', () => {
    expect(unresolvedLabs({ labs: ['no-such-lab'] })).toEqual(['no-such-lab']);
  });

  it('flags nothing on a record without labs', () => {
    expect(unresolvedLabs({})).toEqual([]);
  });

  it('flags nothing for a lab that is registered', () => {
    for (const lab of LABS) {
      expect(unresolvedLabs({ labs: [lab.id] }), lab.id).toEqual([]);
    }
  });

  it('registers every lab once', () => {
    const ids = LABS.map((l) => l.id);
    expect(ids.length).toBe(new Set(ids).size);
  });

  it.each(CORPUS.map((c) => [c.num, c] as const))(
    '%s refers only to labs that exist, each once',
    (_num, record) => {
      expect(unresolvedLabs(record), 'unknown lab ids').toEqual([]);
      const ids = record.labs ?? [];
      expect(ids.length, 'a lab listed twice').toBe(new Set(ids).size);
    },
  );

  it.each(CORPUS.filter((c) => c.labs).map((c) => [c.num, c] as const))(
    '%s keeps its fail and pass examples alongside its labs',
    (_num, record) => {
      expect(record.labs!.length, 'an empty labs list: omit the field instead').toBeGreaterThan(0);
      expect(typeof record.fail.render).toBe('function');
      expect(typeof record.pass.render).toBe('function');
    },
  );
});

/**
 * Lab coverage (#41, closed out by #67): every one of the 55 criteria has at least one lab, with
 * no exceptions. The ten flagships are fixed by the PRD (#40).
 */
describe('lab coverage', () => {
  it('flags a criterion with no lab', () => {
    const records = [{ num: '9.9.9' }, { num: '9.9.8', labs: ['fade-text'] }];
    expect(uncoveredCriteria(records)).toEqual(['9.9.9']);
  });

  it('gives every one of the 55 criteria a lab', () => {
    expect(CORPUS.length).toBe(EXPECTED_TOTAL);
    expect(uncoveredCriteria(CORPUS)).toEqual([]);
  });

  const FLAGSHIPS = [
    '1.1.1',
    '1.3.1',
    '1.4.3',
    '1.4.10',
    '1.4.12',
    '2.2.1',
    '2.4.3',
    '2.4.7',
    '2.5.8',
    '4.1.2',
  ];

  it('has exactly the ten flagships', () => {
    expect([...flagshipCriteria()].sort()).toEqual([...FLAGSHIPS].sort());
  });

  it('shows each flagship lab on the criterion it is the flagship for', () => {
    for (const lab of LABS.filter((l) => l.flagshipFor)) {
      expect(criterion(lab.flagshipFor!)?.labs ?? [], lab.id).toContain(lab.id);
    }
  });
});

/**
 * Live examples (#43): a record may give its fail and pass examples a live version. Both or
 * neither, with the same input bar, and every instrument it names is registered.
 */
describe('live-example references', () => {
  it('flags an instrument that is not registered', () => {
    expect(unresolvedInstruments(['announcement-log', 'no-such-instrument'])).toEqual([
      'no-such-instrument',
    ]);
  });

  it('gives every criterion live fail and pass examples (#67)', () => {
    const notLive = CORPUS.filter((c) => !c.fail.live || !c.pass.live).map((c) => c.num);
    expect(notLive).toEqual([]);
  });

  it.each(CORPUS.filter((c) => c.fail.live || c.pass.live).map((c) => [c.num, c] as const))(
    '%s makes both stages live, with one input bar and registered instruments',
    (_num, record) => {
      const fail = record.fail.live;
      const pass = record.pass.live;
      expect(fail, 'the fail example has no live version').toBeDefined();
      expect(pass, 'the pass example has no live version').toBeDefined();
      expect(pass!.keys, 'the two stages carry different input bars').toEqual(fail!.keys);
      expect(fail!.keys.length).toBeGreaterThan(0);
      for (const live of [fail!, pass!]) {
        expect(unresolvedInstruments(live.instruments), 'unknown instruments').toEqual([]);
        expect(live.instruments.length, 'a stage with no instrument').toBeGreaterThan(0);
      }
    },
  );
});

/**
 * The learning path (CONTEXT.md): the one order of six criteria a newcomer starts with. Each
 * must be in the corpus, once, so no step links nowhere.
 */
describe('the learning path', () => {
  it('holds six distinct corpus criteria in the agreed teaching order', () => {
    expect(LEARNING_PATH).toEqual(['1.1.1', '1.4.3', '2.1.1', '2.4.7', '1.3.1', '3.3.2']);
    expect(new Set(LEARNING_PATH).size).toBe(LEARNING_PATH.length);
    expect(LEARNING_PATH.filter((num) => !criterion(num))).toEqual([]);
  });

  // The quick checks start on the path (#116); every record gets one in #98 phase 5.
  it('gives every criterion on it a quick check', () => {
    expect(LEARNING_PATH.filter((num) => !criterion(num)?.quickCheck)).toEqual([]);
  });
});

// Quick checks on all 55 go one principle at a time (#117-#119) until #120 makes them required.
// One principle per line, so tickets merging at once add lines rather than clash.
const QUICK_CHECKED_PRINCIPLES: readonly string[] = [
  '1', // #117
  '2', // #118
  '3', // #119
  '4', // #119
];

describe('principles with quick checks', () => {
  it.each(
    CORPUS.filter((c) => QUICK_CHECKED_PRINCIPLES.includes(c.num.split('.')[0]!)).map((c) => [c.num, c] as const),
  )('%s has a quick check that asks about its own criterion', (num, record) => {
    expect(record.quickCheck?.question).toMatch(new RegExp(`Does it pass ${num.replace(/\./g, '\\.')}\\?$`));
    expect(record.quickCheck?.answer).toBeTruthy();
  });
});

// The rewrite for the newcomer (#98) goes one guideline at a time; a rewritten guideline gives
// every record the three new fields until #114 makes them required everywhere.
// One guideline per line, so rewrites merging at once add lines rather than clash.
const REWRITTEN_GUIDELINES: readonly string[] = [
  '1.3', // #105
  '2.2', // #108
  '2.3', // #108
  '2.4', // #109
  '3.1', // #111
  '3.2', // #112
  '3.3', // #113
  '4.1', // #111
];

describe('guidelines rewritten for the newcomer', () => {
  it.each(
    CORPUS.filter((c) => REWRITTEN_GUIDELINES.includes(c.guideline)).map((c) => [c.num, c] as const),
  )('%s has an impact, a history and see also', (_num, record) => {
    expect(record.impact).toBeTruthy();
    expect(record.history).toBeTruthy();
    expect(record.seeAlso?.length ?? 0).toBeGreaterThanOrEqual(2);
  });
});

describe('see also', () => {
  // Two or three criteria a record names as related, each with a reason (CONTEXT.md, #100).
  const base = criterion('1.1.1')!;
  const reason = 'A reason to read it next.';
  const withSeeAlso = (nums: string[]) => ({ ...base, seeAlso: nums.map((num) => ({ num, reason })) });

  it('passes two or three criteria from the corpus', () => {
    expect(seeAlsoProblems(withSeeAlso(['1.4.5', '4.1.2']))).toEqual([]);
    expect(seeAlsoProblems(withSeeAlso(['1.4.5', '4.1.2', '2.5.3']))).toEqual([]);
  });

  it('fails a criterion outside the corpus', () => {
    expect(seeAlsoProblems(withSeeAlso(['1.4.5', '4.1.1']))).toEqual([expect.stringMatching(/4\.1\.1/)]);
  });

  it('fails the record naming itself', () => {
    expect(seeAlsoProblems(withSeeAlso(['1.4.5', '1.1.1']))).toEqual([expect.stringMatching(/itself/)]);
  });

  it('fails fewer than two entries or more than three', () => {
    expect(seeAlsoProblems(withSeeAlso(['1.4.5']))).toEqual([expect.stringMatching(/2 or 3/)]);
    expect(seeAlsoProblems(withSeeAlso(['1.4.5', '4.1.2', '2.5.3', '1.2.1']))).toEqual([
      expect.stringMatching(/2 or 3/),
    ]);
  });

  it('fails the same criterion named twice', () => {
    expect(seeAlsoProblems(withSeeAlso(['1.4.5', '1.4.5']))).toEqual([expect.stringMatching(/twice/)]);
  });

  it('has nothing to check on a record without it', () => {
    const { seeAlso: _, ...without } = withSeeAlso(['1.4.5', '4.1.2']);
    expect(seeAlsoProblems(without)).toEqual([]);
  });

  it.each(CORPUS.map((c) => [c.num, c] as const))('%s names only other criteria in the corpus', (_num, record) => {
    expect(seeAlsoProblems(record)).toEqual([]);
  });
});

describe('glossary links', () => {
  // A record links the first use of a glossary term on its page by hand,
  // `[words](glossary#id)` (#103). Each must land on a real entry, once, at its first use,
  // in prose the page draws links in.
  const base = { ...criterion('1.1.1')!, plain: 'A restatement.', impact: 'Who it helps. What fails.' };
  const sr = '[screen reader](glossary#screen-reader)';

  it('passes a term linked at its first use', () => {
    expect(glossaryLinkProblems({ ...base, plain: `A ${sr} reads it.`, history: 'Since 2008.' })).toEqual([]);
  });

  it('passes a term a question uses, linked in its answer, since a question carries no link', () => {
    const vc = '[voice control](glossary#voice-control)';
    const questions = [{ question: 'Does voice control reach it?', answer: `Yes. People using ${vc} say its name.` }];
    expect(glossaryLinkProblems({ ...base, questions })).toEqual([]);
  });

  it('fails a link to an id the glossary does not have', () => {
    expect(glossaryLinkProblems({ ...base, plain: 'A [widget](glossary#widget).' })).toEqual([
      expect.stringMatching(/widget/),
    ]);
  });

  it('fails the same entry linked twice on a page', () => {
    expect(glossaryLinkProblems({ ...base, plain: `A ${sr}.`, impact: `Then a ${sr}. Again.` })).toEqual([
      expect.stringMatching(/twice/),
    ]);
  });

  it('fails a link that is not the first use of its words on the page', () => {
    expect(
      glossaryLinkProblems({ ...base, plain: 'A screen reader reads it.', impact: `A ${sr} again. Then more.` }),
    ).toEqual([expect.stringMatching(/first use/)]);
  });

  it('fails a mark in prose the page shows as plain text, such as a caption or a question', () => {
    const caption = { ...base, fail: { ...base.fail, caption: `A ${sr} hears nothing.` } };
    expect(glossaryLinkProblems(caption)).toEqual([expect.stringMatching(/caption/)]);
    const question = { ...base, questions: [{ question: `Does a ${sr} read it?`, answer: 'Yes.' }] };
    expect(glossaryLinkProblems(question)).toEqual([expect.stringMatching(/question/)]);
  });

  it('fails a mark in the quick check, and a link after the quick check has used the words (#116)', () => {
    const quickCheck = { question: 'Does it pass 1.1.1?', answer: `A ${sr} reads nothing.`, verdict: 'fail' as const };
    expect(glossaryLinkProblems({ ...base, quickCheck })).toEqual([expect.stringMatching(/quick check answer/)]);
    const plain = { ...quickCheck, answer: 'A screen reader reads nothing.' };
    expect(glossaryLinkProblems({ ...base, quickCheck: plain, procedure: [`Turn on a ${sr}.`] })).toEqual([
      expect.stringMatching(/first use/),
    ]);
  });

  it.each(CORPUS.map((c) => [c.num, c] as const))('%s links only real entries, once each, at first use', (_num, record) => {
    expect(glossaryLinkProblems(record)).toEqual([]);
  });
});

describe('unlinked glossary terms', () => {
  // A rewritten record (one with a history) links every glossary term its page uses (#123):
  // WCAG, success criterion, Level A/AA/AAA, screen reader and the other terms whose words
  // mean nothing else (TERM_WORDS in src/glossary/terms.ts).
  const { diff: _diff, quickCheck: _quickCheck, ...real } = criterion('1.1.1')!;
  const base = {
    ...real,
    fail: { ...real.fail, caption: 'Broken.' },
    pass: { ...real.pass, caption: 'Fixed.' },
    procedure: ['Look at it.'],
    questions: [],
    plain: 'A restatement.',
    impact: 'Who it helps. What fails.',
    history: '[WCAG](glossary#wcag) 2.0 (2008) made it [success criterion](glossary#success-criterion) 1.1.1, at [Level A](glossary#level).',
  };

  it('passes a record that links every term it uses', () => {
    expect(unlinkedTermProblems(base)).toEqual([]);
  });

  it('fails a term the page uses and never links, naming it', () => {
    const history = '[WCAG](glossary#wcag) 2.0 (2008) made it [success criterion](glossary#success-criterion) 1.1.1, at Level A.';
    expect(unlinkedTermProblems({ ...base, history })).toEqual([expect.stringMatching(/level/)]);
  });

  it('counts a use in prose that carries no link, such as a caption, so the term is linked earlier', () => {
    const caption = { ...base, fail: { ...base.fail, caption: 'A screen reader hears nothing.' } };
    expect(unlinkedTermProblems(caption)).toEqual([expect.stringMatching(/screen-reader/)]);
  });

  it('has nothing to check on a record not yet rewritten', () => {
    const { history: _, ...old } = { ...base, plain: 'A screen reader reads it.' };
    expect(unlinkedTermProblems(old)).toEqual([]);
  });

  it.each(CORPUS.filter((c) => c.history).map((c) => [c.num, c] as const))(
    '%s links every glossary term its page uses',
    (_num, record) => {
      expect(unlinkedTermProblems(record)).toEqual([]);
    },
  );
});

describe('guideline 2.5, rewritten for the newcomer (#110)', () => {
  // Until #114 makes the fields required, this pins the 2.5 rewrite: each record says who it
  // helps, where it came from and what to read next.
  it.each(criteriaFor('2.5').map((c) => [c.num, c] as const))(
    '%s has an impact, a history and see-also',
    (_num, record) => {
      expect(record.impact).toBeTruthy();
      expect(record.history).toBeTruthy();
      expect(record.seeAlso?.length).toBeGreaterThanOrEqual(2);
    },
  );
});
