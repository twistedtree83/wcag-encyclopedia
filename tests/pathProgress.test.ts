import { describe, it, expect } from 'vitest';
import { PATH_READ_KEY, markStepRead, stepsRead } from '../src/site/pathProgress';

/** A storage stand-in: a map, or one that throws as private mode or blocked storage does. */
const memory = (initial: Record<string, string> = {}) => {
  const items = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => items.get(k) ?? null,
    setItem: (k: string, v: string) => void items.set(k, v),
    items,
  };
};
const blocked = {
  getItem: (): string | null => {
    throw new Error('SecurityError');
  },
  setItem: () => {
    throw new Error('QuotaExceededError');
  },
};

/**
 * Which learning-path steps this browser has opened (#157). A step counts as read once its
 * criterion page has been opened; the list lives in localStorage and nowhere else.
 */
describe('learning-path progress', () => {
  it('remembers each step page opened, once, in path order', () => {
    const store = memory();
    markStepRead('2.1.1', store);
    markStepRead('1.1.1', store);
    markStepRead('2.1.1', store);
    expect([...stepsRead(store)]).toEqual(['1.1.1', '2.1.1']);
  });

  it('ignores a criterion that is not on the path', () => {
    const store = memory();
    markStepRead('1.4.11', store);
    expect(stepsRead(store).size).toBe(0);
    expect(store.items.has(PATH_READ_KEY)).toBe(false);
  });

  it('reads nothing from a missing, malformed or foreign value', () => {
    expect(stepsRead(memory()).size).toBe(0);
    expect(stepsRead(memory({ [PATH_READ_KEY]: '{oops' })).size).toBe(0);
    expect(stepsRead(memory({ [PATH_READ_KEY]: '"1.1.1"' })).size).toBe(0);
    expect([...stepsRead(memory({ [PATH_READ_KEY]: '["1.1.1", 7, "9.9.9"]' }))]).toEqual(['1.1.1']);
  });

  it('survives storage that throws or is missing (private mode, storage off)', () => {
    expect(stepsRead(blocked).size).toBe(0);
    expect(() => markStepRead('1.1.1', blocked)).not.toThrow();
    expect(stepsRead(undefined).size).toBe(0);
    expect(() => markStepRead('1.1.1', undefined)).not.toThrow();
  });
});
