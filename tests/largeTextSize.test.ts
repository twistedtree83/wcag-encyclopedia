import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, it, expect } from 'vitest';

/**
 * Bold large text is 14pt, which the site gives as 18.66px everywhere (#151). Any other
 * fractional figure between 18 and 19 pixels in src/ is a second way of stating that size.
 */

const SRC = join(__dirname, '../src');
const FIGURE = '18.66';

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(tsx?|md|css)$/.test(name) ? [path] : [];
  });

const sizes = (text: string) =>
  [...text.matchAll(/\b(18\.\d+)\s*(?:CSS\s+)?(?:px|pixels?)\b/g)].map((m) => m[1]);

describe('the bold large-text size', () => {
  it('is found when written across a line break', () => {
    expect(sizes('14 point (about 18.5\nCSS pixels) in bold')).toEqual(['18.5']);
  });

  it(`is ${FIGURE}px in every source file`, () => {
    const others = files(SRC).flatMap((path) =>
      sizes(readFileSync(path, 'utf8'))
        .filter((size) => size !== FIGURE)
        .map((size) => `${relative(SRC, path)}: ${size}px`),
    );
    expect(others).toEqual([]);
  });
});
