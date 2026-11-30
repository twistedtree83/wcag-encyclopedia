import { describe, it, expect } from 'vitest';
import { serverOnlyProse } from '../src/criteria/serverProse';

/**
 * What the client build makes of a guideline module (ADR 0009): the prose it never shows goes,
 * as stubs of the same shape, and what the client does need stays.
 */

const MODULE = `
export const G9_9 = [
  {
    num: '9.9.9',
    name: 'Example Name',
    plain: 'The restatement stays, the filter searches it.',
    gist: 'A gist for search results.',
    impact: 'People who use a screen reader ' + 'hear nothing.',
    history: \`WCAG 2.0 added it in 2008.\`,
    seeAlso: [{ num: '1.4.3', reason: 'Contrast comes next.' }],
    quickCheck: { question: 'Does it pass?', answer: 'No, it fails.', verdict: 'fail' },
    fail: { caption: 'The fail caption stays.', render: () => <p>Broken</p> },
    procedure: ['Open the page.', 'Look at it.', 'Decide.'],
    questions: [{ question: 'Is it hard?', answer: 'No.' }],
  },
];
`;

describe('serverOnlyProse', () => {
  const { code, removed, restatements } = serverOnlyProse(MODULE);

  it('stubs the prose the client never shows, keeping sections present', () => {
    expect(code).toContain("gist: '-'");
    expect(code).toContain("impact: '-'");
    expect(code).toContain("history: '-'");
    expect(code).toContain('procedure: []');
    expect(code).toContain('questions: []');
    expect(code).toContain("{ question: '-', answer: '-', verdict: 'fail' }");
    expect(code).toContain("{ num: '1.4.3', reason: '-' }");
  });

  it('keeps what the client needs: number, name, restatement, captions and examples', () => {
    expect(code).toContain("num: '9.9.9'");
    expect(code).toContain("name: 'Example Name'");
    expect(code).toContain('The restatement stays, the filter searches it.');
    expect(code).toContain('The fail caption stays.');
    expect(code).toContain('<p>Broken</p>');
  });

  it('reports every string it took out, and the restatement it left', () => {
    expect(removed).toEqual([
      'A gist for search results.',
      'People who use a screen reader ',
      'hear nothing.',
      'WCAG 2.0 added it in 2008.',
      'Contrast comes next.',
      'Does it pass?',
      'No, it fails.',
      'Open the page.',
      'Look at it.',
      'Decide.',
      'Is it hard?',
      'No.',
    ]);
    expect(restatements).toEqual(['The restatement stays, the filter searches it.']);
  });

  it('leaves a module with no records as it is', () => {
    const plain = "export const X = { num: '1', impact: 'kept' };";
    expect(serverOnlyProse(plain).code).toBe(plain);
  });
});
