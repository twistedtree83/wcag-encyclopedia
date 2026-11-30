/**
 * How a criterion page links onward: the pager, the learning-path step, and either the record's
 * "See also" cards or the computed "Also in" index cards. All read the corpus, which is already in
 * number order (1.4.10 after 1.4.5, not after 1.4.1).
 */

import { CORPUS, criterion } from '../criteria/corpus';
import { LEARNING_PATH, principleFor } from '../criteria/structure';
import type { CriterionRecord } from '../criteria/types';

/** The most "Also in" cards a page shows. */
const MAX_RELATED = 6;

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
 * The record's own "See also" (CONTEXT.md), each criterion resolved with its reason, or
 * undefined when the record has none and the page falls back to `related`. Throws on a number
 * outside the corpus, which `seeAlsoProblems` already fails in the data-integrity test.
 */
export function seeAlso(
  record: CriterionRecord,
): readonly { readonly record: CriterionRecord; readonly reason: string }[] | undefined {
  return record.seeAlso?.map(({ num, reason }) => {
    const target = criterion(num);
    if (!target) throw new Error(`${record.num}: see also names ${num}, which is not in the corpus`);
    return { record: target, reason };
  });
}

/**
 * Up to six other criteria from the same guideline, with the section heading that names them.
 * When the guideline has no others (1.1, 2.3), they come from the same principle instead.
 */
export function related(record: CriterionRecord): {
  heading: string;
  /** False when the cards fell back to the same principle. */
  byGuideline: boolean;
  records: readonly CriterionRecord[];
} {
  const others = CORPUS.filter((c) => c.num !== record.num);
  const siblings = others.filter((c) => c.guideline === record.guideline);
  if (siblings.length > 0) {
    return {
      heading: `Also in guideline ${record.guideline}`,
      byGuideline: true,
      records: siblings.slice(0, MAX_RELATED),
    };
  }
  const principle = principleFor(record.guideline);
  if (!principle) throw new Error(`related: no principle for ${record.num}`);
  return {
    heading: `More from ${principle.name}`,
    byGuideline: false,
    records: others
      .filter((c) => principleFor(c.guideline)?.num === principle.num)
      .slice(0, MAX_RELATED),
  };
}
