import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { LABS } from '../src/labs/registry';
import { RouteProvider } from '../src/site/RouteContext';
import { ROUTES } from '../src/site/routes';

/**
 * A lab's verdict line names the criterion of the page it is shown on. A lab registered for
 * several criteria (the colour check is on 1.4.1, 1.4.3 and 1.4.11) judges each page's own
 * criterion, never a neighbour's: "1.4.3 passes" on the 1.4.1 page answers a question the page
 * didn't ask.
 *
 * Only the two contrast labs add a scope, and only where they judge a threshold of a criterion
 * that has one or several: every other lab's line is the short form.
 */

const verdictOn = (lab: (typeof LABS)[number], criterion: string) => {
  const html = renderToStaticMarkup(
    createElement(
      RouteProvider,
      { value: ROUTES.find((r) => r.num === criterion)! },
      createElement(lab.Lab, { criterion }),
    ),
  );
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

describe('the scope', () => {
  const scoped = new Map([
    ['colour-check 1.4.3', '1.4.3 passes for body text'],
    ['colour-check 1.4.11', '1.4.11 passes for borders, icons and controls'],
    ['fade-text 1.4.3', '1.4.3 passes for body text'],
  ]);
  it.each(cases)('%s on %s is scoped only if it is a contrast lab judging a threshold', (id, num, lab) => {
    const line = verdictOn(lab, num);
    const want = scoped.get(`${id} ${num}`);
    if (want) expect(line).toBe(want);
    else expect(line).not.toContain(' for ');
  });
});
