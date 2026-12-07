import { proseIn } from './recordProse';
import type { CriterionRecord } from './types';

/** Words a minute: a common figure for reading prose on a screen. */
export const WORDS_PER_MINUTE = 200;

/**
 * How long a criterion page takes to read, in whole minutes (at least 1): the words of every
 * prose field the page shows (`RECORD_PROSE`, all but the `gist`, which only the description
 * holds), at `WORDS_PER_MINUTE`, rounded up. Labs and examples are tried, not read, so they are
 * not counted.
 *
 * Only the prerender step has the real words: the client build stubs most of them (ADR 0009),
 * so a page that shows this figure renders it inside `Prose`, which keeps the server's text.
 */
export function readingMinutes(record: Partial<CriterionRecord>): number {
  const words = proseIn(record)
    .filter(({ field }) => field.path !== 'gist')
    .reduce((n, { text }) => n + text.split(/\s+/).filter(Boolean).length, 0);
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}
