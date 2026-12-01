/**
 * The corpus — every criterion record the site documents, assembled from the per-guideline
 * modules. Content tasks add a module here; nothing else changes.
 */

import { principleFor } from './structure';
import type { CriterionRecord, Principle } from './types';
import { G1_1 } from './g1-1';
import { G1_2 } from './g1-2';
import { G1_3 } from './g1-3';
import { G1_4 } from './g1-4';
import { G2_1 } from './g2-1';
import { G2_2 } from './g2-2';
import { G2_3 } from './g2-3';
import { G2_4 } from './g2-4';
import { G2_5 } from './g2-5';
import { G3_1 } from './g3-1';
import { G3_2 } from './g3-2';
import { G3_3 } from './g3-3';
import { G4_1 } from './g4-1';

const AUTHORED = [...G1_1, ...G1_2, ...G1_3, ...G1_4, ...G2_1, ...G2_2, ...G2_3, ...G2_4, ...G2_5, ...G3_1, ...G3_2, ...G3_3, ...G4_1];

/** Criterion numbers sort numerically, not lexically — 1.4.10 comes after 1.4.9, not after 1.4.1. */
function byNumber(a: CriterionRecord, b: CriterionRecord): number {
  const pa = a.num.split('.').map(Number);
  const pb = b.num.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) - (pb[i] ?? 0);
  }
  return 0;
}

export const CORPUS: readonly CriterionRecord[] = [...AUTHORED].sort(byNumber);

export function criterion(num: string): CriterionRecord | undefined {
  return CORPUS.find((c) => c.num === num);
}

/** The line for a criterion number outside the corpus, named by `by` (a record's see also, Home …). */
export const notInCorpus = (by: string, num: string) => `${by} names ${num}, which is not in the corpus`;

/** A corpus record, or a throw (a build failure) saying who named a number outside the corpus. */
export function criterionOrThrow(num: string, by: string): CriterionRecord {
  const found = criterion(num);
  if (!found) throw new Error(notInCorpus(by, num));
  return found;
}

export function criteriaFor(guideline: string): readonly CriterionRecord[] {
  return CORPUS.filter((c) => c.guideline === guideline);
}

/** Every criterion under one principle, in corpus order (resolved through its guideline). */
export function criteriaInPrinciple(principle: Principle['num']): readonly CriterionRecord[] {
  return CORPUS.filter((c) => principleFor(c.guideline)?.num === principle);
}

/**
 * What is wrong with a record's "See also", one line each: two or three entries, each another
 * criterion in the corpus, none named twice.
 */
export function seeAlsoProblems(record: Pick<CriterionRecord, 'num' | 'seeAlso'>): string[] {
  const entries = record.seeAlso;
  const problems: string[] = [];
  if (entries.length < 2 || entries.length > 3)
    problems.push(`${record.num}: see also has ${entries.length} entries, not 2 or 3`);
  const seen = new Set<string>();
  for (const { num } of entries) {
    if (num === record.num) problems.push(`${record.num}: see also names the record itself`);
    else if (!criterion(num)) problems.push(notInCorpus(`${record.num}: see also`, num));
    if (seen.has(num)) problems.push(`${record.num}: see also names ${num} twice`);
    seen.add(num);
  }
  return problems;
}

/** Guidelines that have at least one authored criterion, in standard order. */
export function populatedGuidelines(): readonly string[] {
  return [...new Set(CORPUS.map((c) => c.guideline))].sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true }),
  );
}
