import { describe, it, expect } from 'vitest';
import { render, ROUTES } from '../src/entry-server';
import { criterionPath, PATHS } from '../src/site/routes';
import { fadeState } from '../src/labs/fade-text/fade';
import { pairVerdict } from '../src/labs/colour-check/ColourCheck';
import { verdictText } from '../src/labs/shared/LabShell';

/**
 * The lab shell (#41) as the build writes it: every lab has exactly one verdict line naming a
 * criterion, a Reset button and one polite live region, before any script runs. Expected
 * verdicts come from the design guide's measured ratios (#777 on white is 4.47 : 1), not from
 * the contrast formula.
 */

const main = (html: string) => html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

function pageAt(path: string) {
  const route = ROUTES.find((r) => r.path === path);
  if (!route) throw new Error(`no route ${path}`);
  return main(render(route).html);
}

const count = (html: string, re: RegExp) => [...html.matchAll(re)].length;

describe('the verdict', () => {
  it('names the criterion and says passes or fails', () => {
    expect(verdictText({ criterion: '1.4.3', passes: false })).toBe('1.4.3 fails');
    expect(verdictText({ criterion: '2.5.8', passes: true })).toBe('2.5.8 passes');
  });

  it('adds the scope when the lab judges one of several thresholds', () => {
    expect(verdictText({ criterion: '1.4.3', passes: false, scope: 'body text' })).toBe(
      '1.4.3 fails for body text',
    );
    expect(verdictText({ criterion: '1.4.11', passes: true, scope: 'borders, icons and controls' })).toBe(
      '1.4.11 passes for borders, icons and controls',
    );
  });

  it('judges fade-the-text on 1.4.3 body text, and says so', () => {
    expect(fadeState(18).verdict).toEqual({ criterion: '1.4.3', passes: true, scope: 'body text' });
    expect(fadeState(75).verdict).toEqual({ criterion: '1.4.3', passes: false, scope: 'body text' });
  });

  it('judges the colour check by the criterion of the page it is on, scoped to its threshold', () => {
    // Ratios either side of 3, 4.5 and 7, from the design guide's measured pairs.
    const pairs = {
      under3: { fg: '#999999', bg: '#FFFFFF' }, // 2.84 : 1
      grey: { fg: '#777777', bg: '#FFFFFF' }, // 4.47 : 1, between 3 and 4.5
      over45: { fg: '#5E5E5E', bg: '#FFFFFF' }, // 6.5 : 1
      over7: { fg: '#1A1C1C', bg: '#F4F3EF' }, // over 7 : 1
    };
    const body = (passes: boolean) => ({ criterion: '1.4.3', passes, scope: 'body text' });
    const ui = (passes: boolean) => ({
      criterion: '1.4.11',
      passes,
      scope: 'borders, icons and controls',
    });
    expect(pairVerdict(pairs.under3, '1.4.3')).toEqual(body(false));
    expect(pairVerdict(pairs.grey, '1.4.3')).toEqual(body(false));
    expect(pairVerdict(pairs.over45, '1.4.3')).toEqual(body(true));
    expect(pairVerdict(pairs.over7, '1.4.3')).toEqual(body(true));
    // Non-text contrast needs 3 : 1, which 4.47 : 1 clears and 2.84 : 1 does not.
    expect(pairVerdict(pairs.under3, '1.4.11')).toEqual(ui(false));
    expect(pairVerdict(pairs.grey, '1.4.11')).toEqual(ui(true));
    expect(pairVerdict(pairs.over7, '1.4.11')).toEqual(ui(true));
    // Use of colour sets no ratio, so the check never judges it: asked about 1.4.1, it still
    // names the threshold it measured, 1.4.3 body text, not a 1.4.1 pass or fail.
    expect(pairVerdict(pairs.grey, '1.4.1')).toEqual(body(false));
    expect(verdictText(pairVerdict(pairs.grey, '1.4.3'))).toBe('1.4.3 fails for body text');
  });
});

describe('every lab in the shell, before any script runs', () => {
  const pages = [
    // Only the use-of-colour lab: the colour check measures contrast, which 1.4.1 doesn't ask for.
    { path: criterionPath('1.4.1'), labs: 1, verdicts: ['1.4.1 fails'] },
    {
      path: criterionPath('1.4.3'),
      labs: 2,
      verdicts: ['1.4.3 passes for body text', '1.4.3 passes for body text'],
    },
    {
      path: criterionPath('1.4.11'),
      labs: 2,
      // The colour check names its threshold; the fade-the-edges lab is unchanged.
      verdicts: ['1.4.11 passes for borders, icons and controls', '1.4.11 passes'],
    },
    { path: PATHS.colourCheck, labs: 1, verdicts: ['1.4.3 passes for body text'] },
    {
      path: PATHS.home,
      labs: 2,
      verdicts: ['1.4.3 passes for body text', '1.4.3 passes for body text'],
    },
  ];

  for (const { path, labs, verdicts } of pages) {
    it(`/${path} shows ${labs} verdict line(s), Reset button(s) and polite region(s)`, () => {
      const html = pageAt(path);
      const lines = [...html.matchAll(/<p class="lab-verdict[^"]*"[^>]*>(.*?)<\/p>/g)].map((m) =>
        text(m[1]!).trim(),
      );
      expect(lines).toEqual(verdicts);
      expect(count(html, /<button[^>]*>Reset<\/button>/g)).toBe(labs);
      // Home's index has its own results count; lab regions are the visually hidden ones.
      expect(count(html, /<p class="sr" aria-live="polite">/g)).toBe(labs);
    });
  }
});
