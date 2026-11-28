import { test, expect } from '@playwright/test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { POST_SLUGS } from '../src/blog/slugs';

/**
 * The client bundle's size budget (docs/PRD-seo.md S-03: "no new runtime dependency: the
 * client bundle size does not grow"). The JavaScript in dist/assets, in bytes as built, is held
 * to `jsBytes` in bundle-budget.json, plus `perPostBytes` for each post: a post adds content, not
 * code, but its frontmatter rides in the main bundle (the blog index and "Further reading" list
 * it) beside the lazy import of its body. Each post's own module, its body as data loaded only
 * on its page, is left out. Raising the budget is a reviewed change to that file
 * (docs/CONVENTIONS.md, "Build and hydration").
 */

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const ASSETS = join(ROOT, 'dist/assets');
const { jsBytes, perPostBytes } = JSON.parse(readFileSync(join(ROOT, 'bundle-budget.json'), 'utf8')) as { jsBytes: number; perPostBytes: number };
const BUDGET = jsBytes + perPostBytes * POST_SLUGS.length;

/** A post's module, named by Vite after its file: `<slug>-<hash>.js`. */
const isPost = (file: string) => POST_SLUGS.some((slug) => new RegExp(`^${slug}-[\\w-]{8}\\.js$`).test(file));

test('the client JavaScript stays within its budget', () => {
  const scripts = readdirSync(ASSETS).filter((f) => f.endsWith('.js') && !isPost(f));
  expect(scripts.length).toBeGreaterThan(0);
  const bytes = scripts.reduce((sum, f) => sum + statSync(join(ASSETS, f)).size, 0);
  expect(bytes, `dist/assets holds ${bytes} bytes of JavaScript, over its budget of ${BUDGET} (bundle-budget.json, ${POST_SLUGS.length} posts)`).toBeLessThanOrEqual(BUDGET);
});
