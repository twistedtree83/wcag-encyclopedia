import { useEffect, useState } from 'react';
import { LEARNING_PATH } from '../criteria/structure';

/**
 * Which learning-path steps this browser has read (#157), for the "Read" mark on Home's step
 * cards. The rule is the simplest honest one: a step counts as read once its criterion page has
 * been opened (`PathStep` marks it on mount). The list lives in localStorage only, so the server
 * never knows it: Home renders every card unread and applies the list after mount.
 */
export const PATH_READ_KEY = 'wcag-encyclopedia:path-read';

type Store = Pick<Storage, 'getItem' | 'setItem'>;

/** The browser's localStorage, or undefined where there is none or touching it throws. */
export function localStore(): Store | undefined {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

/** The steps read, in path order. Anything unreadable counts as nothing read. */
export function stepsRead(store: Store | undefined): ReadonlySet<string> {
  let saved: unknown;
  try {
    saved = JSON.parse(store?.getItem(PATH_READ_KEY) ?? '[]');
  } catch {
    // Private mode, storage off, or a value we did not write.
    return new Set();
  }
  const list = Array.isArray(saved) ? saved : [];
  return new Set(LEARNING_PATH.map((s) => s.num).filter((num) => list.includes(num)));
}

/** Records that the step `num` has been opened. A criterion off the path is ignored. */
export function markStepRead(num: string, store: Store | undefined): void {
  if (!store || !LEARNING_PATH.some((s) => s.num === num)) return;
  const read = stepsRead(store);
  if (read.has(num)) return;
  try {
    store.setItem(PATH_READ_KEY, JSON.stringify([...read, num]));
  } catch {
    // Not remembering is survivable; the page itself is unaffected.
  }
}

const NONE: ReadonlySet<string> = new Set();

/**
 * The steps read, for rendering. Empty on the server and on the first client render, so the
 * markup matches; filled after mount, and again when the page comes back from the
 * back/forward cache or another tab opens a step.
 */
export function useStepsRead(): ReadonlySet<string> {
  const [read, setRead] = useState(NONE);
  useEffect(() => {
    const update = () => setRead(stepsRead(localStore()));
    update();
    window.addEventListener('pageshow', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('pageshow', update);
      window.removeEventListener('storage', update);
    };
  }, []);
  return read;
}

/** Marks the step `num` read once its page is open in the browser. */
export function useMarkStepRead(num: string): void {
  useEffect(() => markStepRead(num, localStore()), [num]);
}
