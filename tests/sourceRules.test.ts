import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Rules on the source itself that code review kept catching by hand. Each one is a fixed
 * pattern, so a test holds it on every commit instead.
 */

function walk(dir: string, ext: RegExp): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path, ext);
    return ext.test(name) ? [path] : [];
  });
}

describe('ratio notation (CONVENTIONS "Copy words")', () => {
  // The rendered pages are held by tests/copyAndCards.test.tsx; these are the sources around them.
  const files = [
    'CONTEXT.md',
    'design/new-design/DESIGN-GUIDE.md',
    'docs/CONVENTIONS.md',
    'docs/WRITING.md',
    ...walk('docs/adr', /\.md$/),
    ...walk('src', /\.(tsx?|mjs|css|md)$/),
  ];

  it('writes every ratio "4.5 : 1", in docs, the design guide and code comments alike', () => {
    const bad: string[] = [];
    for (const file of files) {
      readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, i) => {
          // A ratio quoted as the form to avoid ("4.5:1") is the rule's own example.
          for (const m of line.matchAll(/(?<!["\w.])\d+(?:\.\d+)?:1(?![\d"])/g)) bad.push(`${file}:${i + 1} ${m[0]}`);
        });
    }
    expect(bad, `\nwrite these as "N : 1":\n${bad.join('\n')}\n`).toEqual([]);
  });
});

describe('unit tests read markup with tests/markup.ts (ADR 0003)', () => {
  const STRIP_TAGS = /\.replace(?:All)?\(\/<\[\^>\]\+>\/g/;
  // Files that strip tags with a regex, from before this check. Moving one to parseMarkup and
  // textOf means deleting it here. Never add to this.
  const STRIPPING = new Set([
    'tests/blogPage.test.tsx',
    'tests/colourCheck.test.tsx',
    'tests/criterionPage.test.tsx',
    'tests/fadeLab.test.tsx',
    'tests/feedback.test.tsx',
    'tests/fixedPages.test.tsx',
    'tests/furtherReading.test.tsx',
    'tests/homePage.test.tsx',
    'tests/labShell.test.tsx',
    'tests/labSteps.test.tsx',
    'tests/labVerdicts.test.tsx',
    'tests/ratioExplained.test.tsx',
    'tests/siteCopy.test.tsx',
  ]);

  it('reads text with parseMarkup and textOf, not by stripping tags with a regex', () => {
    const stripping = walk('tests', /\.tsx?$/)
      .map((file) => file.split('\\').join('/'))
      .filter((file) => file !== 'tests/sourceRules.test.ts' && STRIP_TAGS.test(readFileSync(file, 'utf8')));
    expect(stripping.filter((file) => !STRIPPING.has(file)), 'use parseMarkup and textOf from tests/markup.ts').toEqual([]);
    expect([...STRIPPING].filter((file) => !stripping.includes(file)), 'no longer strips tags: delete from STRIPPING').toEqual([]);
  });
});

describe('a changed post says when (docs/WRITING.md, "Frontmatter")', () => {
  const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim();
  const hasMain = (() => {
    try {
      git('rev-parse', '--verify', '--quiet', 'origin/main');
      return true;
    } catch {
      return false;
    }
  })();
  const updated = (text: string) => /^updated:\s*(\S+)/m.exec(text.split(/^---$/m)[1] ?? '')?.[1];

  // Measured against where this branch left main, so on main itself nothing is checked.
  it.skipIf(!hasMain)('gives every post this branch changes a new `updated` date', () => {
    const base = git('merge-base', 'HEAD', 'origin/main');
    const changed = git('diff', '--name-only', '--diff-filter=M', base, '--', 'src/blog/posts')
      .split('\n')
      .filter((file) => file.endsWith('.md') && existsSync(file));
    const stale = changed.filter((file) => {
      const now = updated(readFileSync(file, 'utf8'));
      return !now || now === updated(git('show', `${base}:${file}`));
    });
    expect(stale, 'set `updated` to today in each changed post').toEqual([]);
  });
});
