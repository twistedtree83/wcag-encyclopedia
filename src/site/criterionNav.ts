/**
 * How a criterion page links onward: the pager, the learning-path step, and the record's
 * "See also" cards. All read the corpus, which is already in number order (1.4.10 after 1.4.5,
 * not after 1.4.1).
 */

import { CORPUS, criterion } from '../criteria/corpus';
import { LEARNING_PATH } from '../criteria/structure';
import type { CriterionRecord } from '../criteria/types';

/** The previous and next criterion in number order. The first has no prev, the last no next. */
export function neighbours(num: string): { prev?: CriterionRecord; next?: CriterionRecord } {
  const i = CORPUS.findIndex((c) => c.num === num);
  if (i === -1) throw new Error(`neighbours: no criterion ${num}`);
  const prev = CORPUS[i - 1];
  const next = CORPUS[i + 1];
  return { ...(prev ? { prev } : {}), ...(next ? { next } : {}) };
}

/**
 * Where a criterion sits on the learning path: its step (from 1), the path's length, and the
 * next step's record. Undefined off the path; `next` is absent on the last step. Nothing is
 * saved, so the step comes from the page alone.
 */
export function pathStep(
  num: string,
): { step: number; total: number; next?: CriterionRecord } | undefined {
  const i = LEARNING_PATH.indexOf(num);
  if (i === -1) return undefined;
  const nextNum = LEARNING_PATH[i + 1];
  if (nextNum === undefined) return { step: i + 1, total: LEARNING_PATH.length };
  const next = criterion(nextNum);
  if (!next) throw new Error(`pathStep: no criterion ${nextNum}`);
  return { step: i + 1, total: LEARNING_PATH.length, next };
}

/**
 * The record's own "See also" (CONTEXT.md), each criterion resolved with its reason. Throws on
 * a number outside the corpus, which `seeAlsoProblems` already fails in the data-integrity test.
 */
export function seeAlso(
  record: CriterionRecord,
): readonly { readonly record: CriterionRecord; readonly reason: string }[] {
  return record.seeAlso.map(({ num, reason }) => {
    const target = criterion(num);
    if (!target) throw new Error(`${record.num}: see also names ${num}, which is not in the corpus`);
    return { record: target, reason };
  });
}
