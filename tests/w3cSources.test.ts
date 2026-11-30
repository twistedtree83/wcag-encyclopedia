import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The site restates WCAG 2.2, so its Understanding pages and techniques are the 2.2 copies under
 * `w3.org/WAI/WCAG22/`. The 2.0 and 2.1 copies are no longer maintained and some say something
 * different: the 2.0 G183 asks for a cue on hover and focus, the 2.2 one doesn't. docs/WRITING.md
 * ("Sources") gives the rule; this test holds every post, record and page to it.
 */
const OUTDATED = [
  /w3\.org\/TR\/WCAG20-TECHS\//i,
  /w3\.org\/TR\/UNDERSTANDING-WCAG20\//i,
  /w3\.org\/WAI\/WCAG2[01]\/(?:Understanding|Techniques|quickref)/i,
];

/** Each outdated W3C address in `text`, with its line number. */
function outdatedLinks(text: string): string[] {
  return text.split('\n').flatMap((line, i) =>
    OUTDATED.some((pattern) => pattern.test(line)) ? [`line ${i + 1}: ${line.trim()}`] : [],
  );
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(md|ts|tsx)$/.test(entry.name) ? [path] : [];
  });
}

describe('W3C sources', () => {
  it('finds a link to an outdated technique or Understanding page, and passes the 2.2 copies', () => {
    expect(outdatedLinks('See https://www.w3.org/TR/WCAG20-TECHS/G183.html')).toHaveLength(1);
    expect(outdatedLinks('See https://www.w3.org/WAI/WCAG21/Understanding/reflow.html')).toHaveLength(1);
    expect(outdatedLinks('See https://www.w3.org/TR/UNDERSTANDING-WCAG20/visual-audio-contrast.html')).toHaveLength(1);
    expect(outdatedLinks('See https://www.w3.org/WAI/WCAG22/Techniques/general/G183')).toEqual([]);
    expect(outdatedLinks('See https://www.w3.org/WAI/WCAG22/Understanding/reflow.html')).toEqual([]);
  });

  it.each(sourceFiles('src'))('%s links only to the WCAG 2.2 Understanding pages and techniques', (file) => {
    expect(outdatedLinks(readFileSync(file, 'utf8'))).toEqual([]);
  });
});
