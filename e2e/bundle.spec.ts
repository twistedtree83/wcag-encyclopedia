import { test, expect } from '@playwright/test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { POST_SLUGS } from '../src/blog/slugs';
import { clientModule } from '../src/criteria/serverProse';

/**
 * The client bundle's size budget (docs/PRD-seo.md S-03: "no new runtime dependency: the
 * client bundle size does not grow"). The JavaScript in dist/assets, in bytes as built, is held
 * to `jsBytes` in bundle-budget.json, plus `perPostBytes` for each post: a post adds content, not
 * code, but its frontmatter rides in the main bundle (the blog index and "Further reading" list
 * it) beside the lazy import of its body. Each post's own module, its body as data loaded only
 * on its page, is left out. Raising the budget is a reviewed change to that file, one
 * 10,000-byte step at a time (docs/CONVENTIONS.md, "Build and hydration").
 */

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const ASSETS = join(ROOT, 'dist/assets');
const { jsBytes, perPostBytes } = JSON.parse(readFileSync(join(ROOT, 'bundle-budget.json'), 'utf8')) as { jsBytes: number; perPostBytes: number };
const BUDGET = jsBytes + perPostBytes * POST_SLUGS.length;

/** A post's module, named by Vite after its file: `<slug>-<hash>.js`. */
const isPost = (file: string) => POST_SLUGS.some((slug) => new RegExp(`^${slug}-[\\w-]{8}\\.js$`).test(file));

test('the budget moves in steps of 10,000 bytes', () => {
  expect(jsBytes % 10_000, `jsBytes ${jsBytes} in bundle-budget.json is not a multiple of 10,000`).toBe(0);
});

test('the client JavaScript stays within its budget', () => {
  const scripts = readdirSync(ASSETS).filter((f) => f.endsWith('.js') && !isPost(f));
  expect(scripts.length).toBeGreaterThan(0);
  const bytes = scripts.reduce((sum, f) => sum + statSync(join(ASSETS, f)).size, 0);
  expect(bytes, `dist/assets holds ${bytes} bytes of JavaScript, over its budget of ${BUDGET} (bundle-budget.json, ${POST_SLUGS.length} posts)`).toBeLessThanOrEqual(BUDGET);
});

/**
 * Record prose the client never needs (docs/CONVENTIONS.md, "The client bundle budget";
 * ADR 0009) is in no built script: each record's gist, impact, history, test procedure, common
 * questions, quick-check question and answer, and see-also reasons. Each string is looked for by
 * its longest plain run (letters, digits, spaces and simple punctuation), which the minifier
 * writes unchanged. The restatement stays (the index filter searches it) and is the control: its
 * runs are found, so a miss means the prose is gone, not that the search cannot see it.
 */
test('record prose the client does not need is in no built script', () => {
  const scripts = readdirSync(ASSETS)
    .filter((f) => f.endsWith('.js'))
    .map((f) => readFileSync(join(ASSETS, f), 'utf8'))
    .join('\n');
  const guidelines = readdirSync(join(ROOT, 'src/criteria')).filter((f) => /^g\d-\d\.tsx$/.test(f));
  expect(guidelines.length).toBe(13);
  const run = (text: string) =>
    (text.match(/[A-Za-z0-9 ,.;:()-]+/g) ?? []).reduce((a, b) => (b.length > a.length ? b : a), '');
  const found = (text: string) => run(text).length >= 30 && scripts.includes(run(text));
  let restatements = 0;
  const leaked: string[] = [];
  for (const file of guidelines) {
    const prose = clientModule(readFileSync(join(ROOT, 'src/criteria', file), 'utf8'));
    expect(prose.removed.length, `${file} has record prose to keep out`).toBeGreaterThan(0);
    for (const text of prose.removed) if (found(text)) leaked.push(`${file}: ${run(text)}`);
    restatements += prose.restatements.filter(found).length;
  }
  expect(restatements, 'restatement runs found in the scripts, so the search works').toBeGreaterThan(40);
  expect(leaked, 'record prose in dist/assets').toEqual([]);
});
