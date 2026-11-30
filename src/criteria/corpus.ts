/**
 * The corpus — every criterion record the site documents, assembled from the per-guideline
 * modules. Content tasks add a module here; nothing else changes.
 */

import { GLOSSARY } from '../glossary/glossary';
import { TERM_WORDS, termLinks, termPieces, termText } from '../glossary/terms';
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

export function criteriaFor(guideline: string): readonly CriterionRecord[] {
  return CORPUS.filter((c) => c.guideline === guideline);
}

/** Every criterion under one principle, in corpus order (resolved through its guideline). */
export function criteriaInPrinciple(principle: Principle['num']): readonly CriterionRecord[] {
  return CORPUS.filter((c) => principleFor(c.guideline)?.num === principle);
}

/**
 * What is wrong with a record's "See also", one line each: two or three entries, each another
 * criterion in the corpus, none named twice. A record without it has nothing to check.
 */
export function seeAlsoProblems(record: Pick<CriterionRecord, 'num' | 'seeAlso'>): string[] {
  const entries = record.seeAlso;
  if (!entries) return [];
  const problems: string[] = [];
  if (entries.length < 2 || entries.length > 3)
    problems.push(`${record.num}: see also has ${entries.length} entries, not 2 or 3`);
  const seen = new Set<string>();
  for (const { num } of entries) {
    if (num === record.num) problems.push(`${record.num}: see also names the record itself`);
    else if (!criterion(num)) problems.push(`${record.num}: see also names ${num}, which is not in the corpus`);
    if (seen.has(num)) problems.push(`${record.num}: see also names ${num} twice`);
    seen.add(num);
  }
  return problems;
}

/** The prose a reader meets on a criterion page, in page order. */
function pageProse(record: CriterionRecord): string[] {
  return [
    record.plain,
    record.impact,
    record.fail.caption,
    record.pass.caption,
    record.quickCheck?.question,
    record.quickCheck?.answer,
    record.diff?.note,
    ...record.procedure,
    // A question is a heading and carries no link, so a term it uses is linked in its answer.
    ...record.questions.flatMap((q) => [q.answer, q.question]),
    record.history,
  ].filter((t): t is string => t !== undefined);
}

/**
 * The glossary terms a rewritten record's page uses and never links, one line each (#123). Only
 * a record with a history has been rewritten for the newcomer, so only that is checked. A term
 * counts wherever the page shows it, a caption included, so a term first met in prose that
 * carries no link is linked earlier, in the restatement or impact. `TERM_WORDS` says which
 * words mean which entry.
 */
export function unlinkedTermProblems(record: CriterionRecord): string[] {
  if (!record.history) return [];
  const page = pageProse(record);
  const linked = new Set(page.flatMap((text) => termLinks(text).map((l) => l.id)));
  const words = page.map(termText).join('\n');
  return Object.entries(TERM_WORDS)
    .filter(([id, pattern]) => pattern.test(words) && !linked.has(id))
    .map(([id]) => `${record.num}: uses the glossary term ${id} and never links it`);
}

/**
 * What is wrong with a record's glossary links (`[words](glossary#id)`, `glossary/terms.ts`), one
 * line each. Each must name a glossary entry, link it once on the page, and be the first use of
 * its words, reading the page's prose in page order (a question after its own answer, since the
 * question is a heading). A mark may sit only in prose the page draws links in: the restatement,
 * impact, test procedure, answers and history. The quick check shows as plain text, its answer
 * hidden until asked for, so it carries no mark.
 */
export function glossaryLinkProblems(record: CriterionRecord): string[] {
  const problems: string[] = [];
  const linked = [record.plain, record.impact, ...record.procedure, ...record.questions.map((q) => q.answer), record.history];
  const unlinked: [string, string | undefined][] = [
    ['fail caption', record.fail.caption],
    ['pass caption', record.pass.caption],
    ['quick check question', record.quickCheck?.question],
    ['quick check answer', record.quickCheck?.answer],
    ['diff note', record.diff?.note],
    ...record.questions.map((q) => ['question', q.question] as [string, string]),
    ...(record.seeAlso ?? []).map((s) => ['see-also reason', s.reason] as [string, string]),
  ];
  for (const [field, text] of unlinked)
    if (text && termLinks(text).length > 0) problems.push(`${record.num}: a glossary link in a ${field}, which shows it as plain text`);

  const page = pageProse(record);
  const seen = new Set<string>();
  let before = '';
  for (const text of page) {
    for (const piece of termPieces(text)) {
      if (typeof piece === 'string') {
        before += piece;
        continue;
      }
      if (!linked.includes(text)) continue;
      const { text: words, id } = piece;
      if (!GLOSSARY.some((entry) => entry.id === id)) problems.push(`${record.num}: links ${id}, which the glossary does not have`);
      const escaped = words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (seen.has(id)) problems.push(`${record.num}: links ${id} twice`);
      else if (new RegExp(`\\b${escaped}\\b`, 'i').test(before))
        problems.push(`${record.num}: links "${words}" after its first use on the page`);
      seen.add(id);
      before += words;
    }
    before += '\n';
  }
  return problems;
}

/** Guidelines that have at least one authored criterion, in standard order. */
export function populatedGuidelines(): readonly string[] {
  return [...new Set(CORPUS.map((c) => c.guideline))].sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true }),
  );
}
