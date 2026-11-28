import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { sitemapXml } from '../src/site/crawl';
import { ROUTES } from '../src/site/routes';

/**
 * sitemap.xml against the sitemaps.org 0.9 schema itself (docs/PRD-seo.md S-01), not only the
 * hand-written `sitemapProblems`. The schema is the one sitemaps.org publishes, committed at
 * tests/fixtures/schemas/sitemap.xsd; libxml2's `xmllint` validates against it (macOS has it,
 * and the CI job installs libxml2-utils). Test-only: nothing here reaches the build or the
 * client bundle.
 */

const SCHEMA = fileURLToPath(new URL('fixtures/schemas/sitemap.xsd', import.meta.url));

/** xmllint's verdict on `xml`: its exit status and what it said. */
function validate(xml: string): { ok: boolean; said: string } {
  const run = spawnSync('xmllint', ['--noout', '--schema', SCHEMA, '-'], { input: xml, encoding: 'utf8' });
  if (run.error) throw new Error(`xmllint did not run (install libxml2): ${run.error.message}`);
  return { ok: run.status === 0, said: `${run.stdout}${run.stderr}`.trim() };
}

const entries = ROUTES.map((route, i) => ({ path: route.path, lastmod: i % 2 ? '2026-11-02' : '2026-11-02T10:15:00+11:00' }));

describe('sitemap.xml against the sitemaps.org schema', () => {
  it('validates, for every route in ROUTES', () => {
    const { ok, said } = validate(sitemapXml(entries));
    expect(said).toMatch(/validates$/);
    expect(ok).toBe(true);
  });

  it('fails a sitemap the schema does not allow, so the check can fail', () => {
    const xml = sitemapXml(entries);
    expect(validate(xml.replace('<lastmod>2026-11-02</lastmod>', '<lastmod>2 November</lastmod>')).ok).toBe(false);
    expect(validate(xml.replace('</loc>', '</loc><title>Home</title>')).ok).toBe(false);
    expect(validate(xml.replace(/<loc>[^<]*<\/loc>/, '<loc>/</loc>')).ok).toBe(false);
  });
});
