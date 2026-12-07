import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { LABS } from '../src/labs/registry';
import { RouteProvider } from '../src/site/RouteContext';
import { ROUTES } from '../src/site/routes';
import { THRESHOLD_CHECKS } from '../src/labs/shared/thresholds';

/**
 * A lab's verdict line names the criterion of the page it is shown on. A lab registered for
 * several criteria (the colour check is on 1.4.3 and 1.4.11) judges each page's own criterion,
 * never a neighbour's: "1.4.3 passes" on the 1.4.11 page answers a question the page didn't ask.
 *
 * A lab that shows several thresholds names the one its verdict judges (CONTEXT.md, "Verdict"):
 * "1.4.3 fails for body text" beside tiles for body, large and enhanced text. A lab that shows
 * one threshold, or none, keeps the short form: "1.4.11 passes" beside its one tile.
 */

const htmlOn = (lab: (typeof LABS)[number], criterion: string) =>
  renderToStaticMarkup(
    createElement(
      RouteProvider,
      { value: ROUTES.find((r) => r.num === criterion)! },
      createElement(lab.Lab, { criterion }),
    ),
  );

const verdictOn = (lab: (typeof LABS)[number], criterion: string) => {
  const html = htmlOn(lab, criterion);
  const line = /<p class="lab-verdict[^"]*">(.*?)<\/p>/.exec(html);
  return line ? line[1]!.replace(/<[^>]+>/g, '').trim() : null;
};

const cases = LABS.flatMap((lab) => lab.criteria.map((num) => [lab.id, num, lab] as const));

describe('the verdict line', () => {
  it.each(cases)('%s on %s names that criterion', (_id, num, lab) => {
    // A scope may follow ("1.4.3 passes for body text"), naming the threshold judged.
    expect(verdictOn(lab, num)).toMatch(
      new RegExp(`^${num.replace(/\./g, '\\.')} (passes|fails)( for [a-z, ]+)?$`),
    );
  });
});

/** The thresholds the lab shows as result tiles: a list item reading "Body text, AA · 1.4.3". */
const thresholdsShown = (lab: (typeof LABS)[number], criterion: string) => {
  const items = htmlOn(lab, criterion)
    .split(/<li\b/)
    .slice(1)
    .map((li) => li.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  return THRESHOLD_CHECKS.filter((c) => items.some((li) => li.includes(`${c.name}, ${c.ref}`)));
};

describe('the scope', () => {
  it.each(cases)(
    '%s on %s names the threshold it judges only if it shows several',
    (_id, num, lab) => {
      const shown = thresholdsShown(lab, num);
      const scope = / for (.+)$/.exec(verdictOn(lab, num) ?? '')?.[1];
      if (shown.length > 1) expect(shown.map((c) => c.scope)).toContain(scope);
      else expect(scope).toBeUndefined();
    },
  );

  it.each([
    ['colour-check', '1.4.3', 4, '1.4.3 passes for body text'],
    ['colour-check', '1.4.11', 4, '1.4.11 passes for borders, icons and controls'],
    ['fade-text', '1.4.3', 3, '1.4.3 passes for body text'],
    ['non-text-contrast', '1.4.11', 1, '1.4.11 passes'],
  ] as const)('%s on %s shows %i thresholds and says "%s"', (id, num, count, said) => {
    const lab = LABS.find((l) => l.id === id)!;
    expect(thresholdsShown(lab, num)).toHaveLength(count);
    expect(verdictOn(lab, num)).toBe(said);
  });
});
