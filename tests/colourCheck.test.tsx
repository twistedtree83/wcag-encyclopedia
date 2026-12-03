import { describe, it, expect } from 'vitest';
import { render, ROUTES } from '../src/entry-server';
import { criterionPath, PATHS } from '../src/site/routes';
import {
  initialPairModel,
  keptSaid,
  nextPairModel,
  notedPairModel,
  resetPairModel,
} from '../src/labs/colour-check/ColourCheck';

/**
 * The colour check as the build writes it: the Colour check page and the lab on the contrast
 * criterion pages, as static HTML before any script runs. Every ratio comes from the engine;
 * the expected values below are the design guide's measured figures, not recomputed here.
 */

const main = (html: string) => html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replaceAll('&#x27;', "'")
    .replaceAll('&amp;', '&')
    .replace(/\s+/g, ' ');
const h2s = (html: string) =>
  [...main(html).matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((m) => text(m[1]!).trim());

function pageAt(path: string) {
  const route = ROUTES.find((r) => r.path === path);
  if (!route) throw new Error(`no route ${path}`);
  return render(route);
}

describe('the Colour check page', () => {
  it('is a pre-rendered route', () => {
    expect(ROUTES.find((r) => r.path === PATHS.colourCheck)?.page).toBe('colour-check');
  });

  it('has its title, one h1 and the sections in the design order', () => {
    const { html, title } = pageAt(PATHS.colourCheck);
    expect(title).toBe('Colour check: WCAG Encyclopedia');
    expect(main(html).match(/<h1/g)).toHaveLength(1);
    expect(text(main(html))).toContain('Colour check. Will people read it?');
    expect(h2s(html)).toEqual([
      'Your colours',
      'Done badly, done well',
      'Three contrast criteria',
      'What a ratio can’t tell you',
    ]);
  });

  it('shows the three contrast criteria, which set four thresholds, 1.4.6 labelled AAA and never linked', () => {
    const t = text(main(pageAt(PATHS.colourCheck).html));
    const at = t.indexOf('Three contrast criteria');
    const thresholds = t.slice(at, t.indexOf('What a ratio can’t tell you'));
    for (const ratio of ['4.5 : 1', '7 : 1', '3 : 1']) expect(thresholds).toContain(ratio);
    expect(thresholds).toContain('1.4.6 · Level AAA, not in the index');
    expect(thresholds).not.toMatch(/contrast rules/i);
    expect(thresholds).toContain('three criteria set four thresholds');
    // One card per criterion, in order, each named from the thresholds table.
    const cards = [...main(pageAt(PATHS.colourCheck).html).matchAll(/<li><p class="k">[^<]*<\/p><h3>([^<]*)<\/h3>/g)].map((m) => m[1]);
    expect(cards).toEqual(['Body text', 'Enhanced text', 'Borders, icons and controls']);
  });

  it('marks Colour check as the current nav item', () => {
    const { html } = pageAt(PATHS.colourCheck);
    expect(html).toMatch(/<a href="\.\/"[^>]*aria-current="page"[^>]*>Colour check<\/a>/);
  });

  it('starts with ink on sun and shows its measured score and four results', () => {
    const m = main(pageAt(PATHS.colourCheck).html);
    expect(m).toContain('value="#1A1C1C"');
    expect(m).toContain('value="#F8D17D"');
    // Guide §3.4: on-a (#1A1C1C) on a2 (#F8D17D) measures 11.74:1.
    expect(text(m)).toContain('11.74 : 1');
    const results = [...m.matchAll(/<li class="(ok|bad)"/g)].map((r) => r[1]);
    expect(results).toEqual(['ok', 'ok', 'ok', 'ok']);
    for (const rule of [
      'Body text, AA · 1.4.3',
      'Large text, AA · 1.4.3',
      'Enhanced text, AAA · 1.4.6',
      'Borders, icons and controls, AA · 1.4.11',
    ]) {
      expect(text(m)).toContain(rule);
    }
  });

  it('offers six quick-start pairs', () => {
    const m = main(pageAt(PATHS.colourCheck).html);
    const presets = m.slice(m.indexOf('class="presets"'), m.indexOf('</ul>', m.indexOf('class="presets"')));
    expect(presets.match(/<button/g)).toHaveLength(6);
    expect(text(presets)).toContain('Ink on paper');
    expect(text(presets)).toContain('Grey on white');
  });

  it('shows six pairs, the bad sample hidden from assistive technology and described in its badge', () => {
    const m = main(pageAt(PATHS.colourCheck).html);
    const pairs = m.slice(m.indexOf('class="pairs"'));
    expect(pairs.match(/Try it in the colour check/g)).toHaveLength(6);
    // The failing sample text is a pseudo-element: no text node, hidden from AT.
    expect(pairs.match(/<span class="sm"[^>]*data-t="Opening hours" aria-hidden="true"><\/span>/g))
      .toHaveLength(6);
    // Guide §8.5: pale grey on white is 2.05:1, its fix 6.48:1.
    expect(text(pairs)).toContain('Badly · 2.05 : 1 . #B5B5B5 text on #FFFFFF.');
    expect(text(pairs)).toContain('Well · 6.48 : 1');
  });

  it('explains the thresholds and the limits of a ratio', () => {
    const t = text(main(pageAt(PATHS.colourCheck).html));
    expect(t).toContain('4.5 : 1');
    expect(t).toContain('Colour as the only signal');
    // The AAA result is shown as a result, never as a link to 1.4.6.
    expect(main(pageAt(PATHS.colourCheck).html)).not.toContain(criterionPath('1.4.6'));
  });

  it('names 1.4.3 and 1.4.11 as its criteria, and 1.4.6 only as the AAA result', () => {
    const eyebrow = /<p class="eyebrow">(.*?)<\/p>/.exec(main(pageAt(PATHS.colourCheck).html))![1]!;
    expect(text(eyebrow)).toBe('Tool · Criteria 1.4.3 and 1.4.11, plus the AAA result for 1.4.6');
  });
});

describe('the colour check lab', () => {
  for (const num of ['1.4.3', '1.4.11']) {
    it(`${num} shows it under Try it yourself`, () => {
      const m = main(pageAt(criterionPath(num)).html);
      expect(h2s(m)).toContain('Try it yourself');
      expect(text(m)).toContain('Try it: check your own colours');
      expect(m).toContain('aria-label="Text colour hex code"');
      expect(text(m)).toContain('Open the full colour check');
    });
  }

  it('is not on 1.4.1, which sets no contrast ratio for it to judge', () => {
    const m = main(pageAt(criterionPath('1.4.1')).html);
    expect(text(m)).toContain('Try it: take the colour away');
    expect(text(m)).not.toContain('Try it: check your own colours');
  });

  it('shows each hex code field its format, and the field names the hint as its description', () => {
    const m = main(pageAt(PATHS.colourCheck).html);
    for (const name of ['Text colour', 'Background']) {
      const field = new RegExp(`<input[^>]*aria-label="${name} hex code"[^>]*>`).exec(m)![0];
      expect(field).not.toContain('aria-invalid');
      const described = /aria-describedby="([^"]+)"/.exec(field)![1]!;
      const hint = new RegExp(`<[a-z]+[^>]*id="${described}"[^>]*>(.*?)</`).exec(m)![1]!;
      expect(text(hint).trim()).toBe('Hex code, 3 or 6 digits, such as #1A1C1C');
    }
  });

  it('captions the preview "Preview", its samples still inert', () => {
    const m = main(pageAt(PATHS.colourCheck).html);
    const preview = m.slice(m.indexOf('aria-label="Preview in the chosen colours"'));
    expect(text(preview)).toMatch(/^[^>]*> Preview Opening hours/);
    expect(preview.slice(0, preview.indexOf('Small print'))).not.toMatch(/<(button|input|a)\b/);
  });

  it('is not on criteria about something else', () => {
    expect(main(pageAt(criterionPath('2.4.7')).html)).not.toContain('Text colour hex code');
  });
});

describe('what the colour check announces', () => {
  const start = initialPairModel({ fg: '#1A1C1C', bg: '#F8D17D' });
  const change = { announce: true } as const;
  const preload = { announce: false } as const;
  const swap = { announce: true, action: 'Colours swapped.' } as const;

  it('announces nothing before the reader changes anything', () => {
    expect(start.said).toBeNull();
    expect(start.changes).toBe(0);
  });

  it('never announces a load the reader did not make (a ?fg=/?bg= preload), even after a change of theirs', () => {
    const mine = nextPairModel(start, '#999999', '#FFFFFF', change);
    expect(mine.changes).toBe(1);
    expect(mine.said).toEqual({ text: '2.84 to 1. Fails for body text, large text, enhanced text, and borders, icons and controls.' });

    const preloaded = nextPairModel(mine, '#B5B5B5', '#FFFFFF', preload);
    expect(preloaded.pair).toEqual({ fg: '#B5B5B5', bg: '#FFFFFF' });
    // Nothing the announcement keys on has moved, so no new verdict is spoken.
    expect(preloaded.changes).toBe(1);
    expect(preloaded.said).toBe(mine.said);
  });

  it('announces each change the reader makes', () => {
    const preloaded = nextPairModel(start, '#B5B5B5', '#FFFFFF', preload);
    expect(preloaded.said).toBeNull();
    const mine = nextPairModel(preloaded, '#777777', '#FFFFFF', change);
    expect(mine.changes).toBe(1);
    expect(mine.said).toEqual({ text: '4.47 to 1. Passes for large text, and borders, icons and controls. Fails for body text and enhanced text.' });
  });

  it('names a swap, then gives the ratio and result', () => {
    const swapped = nextPairModel(start, '#F8D17D', '#1A1C1C', swap);
    expect(swapped.said).toEqual({ text: 'Colours swapped. 11.74 to 1. Passes for body text, large text, enhanced text, and borders, icons and controls.' });
  });

  it('has something new to say on a second swap, although the words are the same', () => {
    const once = nextPairModel(start, '#F8D17D', '#1A1C1C', swap);
    const twice = nextPairModel(once, '#1A1C1C', '#F8D17D', swap);
    const thrice = nextPairModel(twice, '#F8D17D', '#1A1C1C', swap);
    expect(thrice.said).toEqual(once.said);
    // A new object is a new announcement: the lab shell speaks each one.
    expect(thrice.said).not.toBe(once.said);
  });

  it('Reset returns to the starting pair and leaves the saying to the lab shell, even after a preload', () => {
    const preloaded = nextPairModel(start, '#B5B5B5', '#FFFFFF', preload);
    const mine = nextPairModel(preloaded, '#777777', '#FFFFFF', change);
    const reset = resetPairModel(mine);
    expect(reset.pair).toEqual({ fg: '#1A1C1C', bg: '#F8D17D' });
    // The shell announces Reset itself, as it does for every lab.
    expect(reset.said).toBeNull();
    // The next change of the reader's is still announced.
    expect(nextPairModel(reset, '#999999', '#FFFFFF', change).said).toEqual({
      text: '2.84 to 1. Fails for body text, large text, enhanced text, and borders, icons and controls.',
    });
  });
});

describe('leaving a hex code field with a code that is not whole', () => {
  it('names the entry, the field it was for and the colour kept', () => {
    expect(keptSaid('Text colour', { text: '#12', over: '#767676' }, '#767676')).toBe(
      '#12 is not a whole hex code, so the text colour stays #767676.',
    );
    expect(keptSaid('Background', { text: 'ff', over: '#FFFFFF' }, '#FFFFFF')).toBe(
      'ff is not a whole hex code, so the background stays #FFFFFF.',
    );
  });

  it('says so when the field was left empty', () => {
    expect(keptSaid('Text colour', { text: '', over: '#767676' }, '#767676')).toBe(
      'No hex code was typed, so the text colour stays #767676.',
    );
  });

  it('says nothing for a whole code, no change, or a draft another colour has replaced', () => {
    expect(keptSaid('Text colour', null, '#767676')).toBeNull();
    expect(keptSaid('Text colour', { text: '#999', over: '#999999' }, '#999999')).toBeNull();
    expect(keptSaid('Text colour', { text: '#12', over: '#767676' }, '#FFFFFF')).toBeNull();
  });

  it('is announced through the lab shell without changing the pair', () => {
    const start = initialPairModel({ fg: '#767676', bg: '#FFFFFF' });
    const text = '#12 is not a whole hex code, so the text colour stays #767676.';
    const noted = notedPairModel(start, text);
    expect(noted.pair).toBe(start.pair);
    expect(noted.changes).toBe(0);
    expect(noted.said).toEqual({ text });
  });
});
