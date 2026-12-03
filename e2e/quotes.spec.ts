import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROUTES } from '../src/site/routes';
import { straightQuoteProblems } from '../tests/writing';

/**
 * Curly apostrophes and quotation marks on every built page (docs/WRITING.md, "straight
 * apostrophes and quotation marks"), read from dist/ like e2e/crawl.spec.ts. The writing test
 * holds posts, records and the glossary at the source; this holds everything a page shows,
 * components and labs included. tests/writing.test.ts shows the check fails on a bad page.
 */

const DIST = fileURLToPath(new URL('../dist', import.meta.url));

test('no built page shows a straight apostrophe or quotation mark', () => {
  const files = [...ROUTES.map((r) => join(r.path, 'index.html')), '404.html'];
  const problems = files.flatMap((file) =>
    straightQuoteProblems(readFileSync(join(DIST, file), 'utf8')).map((line) => `${file}: ${line}`),
  );
  expect(problems).toEqual([]);
});
