import { describe, it, expect } from 'vitest';
import { criterion } from '../src/criteria/corpus';
import { neighbours } from '../src/site/criterionNav';

/**
 * How a criterion page links onward: the pager, previous and next in number order. The
 * see-also cards come from the record (tests/criterionPage.test.tsx).
 */
describe('neighbours', () => {
  it('runs in number order, not string order: 1.4.10 follows 1.4.5', () => {
    expect(neighbours('1.4.5').next?.num).toBe('1.4.10');
    expect(neighbours('1.4.10').prev?.num).toBe('1.4.5');
    expect(neighbours('1.4.1').next?.num).toBe('1.4.2');
  });

  it('crosses guideline and principle boundaries', () => {
    expect(neighbours('1.4.13').next?.num).toBe('2.1.1');
    expect(neighbours('2.1.1').prev?.num).toBe('1.4.13');
  });

  it('gives the first criterion only a next and the last only a previous', () => {
    expect(neighbours('1.1.1')).toEqual({ next: criterion('1.2.1') });
    expect(neighbours('4.1.3')).toEqual({ prev: criterion('4.1.2') });
  });

  it('throws on a number the corpus does not have', () => {
    expect(() => neighbours('9.9.9')).toThrow(/9\.9\.9/);
  });
});
