/**
 * Glossary links in criterion prose (CONTEXT.md "Glossary"). A record's prose marks the first use
 * of a glossary term by hand, as `[screen reader](glossary#screen-reader)`: the words the reader
 * sees, then the entry's id. There is no automatic term detection (#98).
 *
 * The criterion page draws each mark as a link (`components/Terms.tsx`); anything else that shows
 * the prose as plain text (the page description, the index filter, Home, the writing test) reads
 * it through `termText`, so the reader never sees the markup.
 *
 * `glossaryLinkProblems` and `unlinkedTermProblems` check a record's marks against the glossary;
 * only `tests/criteria.test.ts` runs them. Which fields the page shows, in what order, and which
 * draw links comes from `RECORD_PROSE` (`src/criteria/recordProse.ts`).
 */

import { proseIn } from '../criteria/recordProse';
import type { CriterionRecord } from '../criteria/types';
import { GLOSSARY } from './glossary';

/** A marked term: `[words](glossary#id)`. */
const MARK = /\[([^\]]+)\]\(glossary#([a-z0-9-]+)\)/g;

/** A marked term, as the reader sees it and the glossary entry it links to. */
export type TermLink = { readonly text: string; readonly id: string };

/** The prose split into plain runs and marked terms, in order. */
export function termPieces(prose: string): (string | TermLink)[] {
  const out: (string | TermLink)[] = [];
  let at = 0;
  for (const m of prose.matchAll(MARK)) {
    if (m.index > at) out.push(prose.slice(at, m.index));
    out.push({ text: m[1]!, id: m[2]! });
    at = m.index + m[0].length;
  }
  if (at < prose.length) out.push(prose.slice(at));
  return out;
}

/** The marked terms in a piece of prose, in order. */
export function termLinks(prose: string): TermLink[] {
  return termPieces(prose).filter((p): p is TermLink => typeof p !== 'string');
}

/** The prose as the reader reads it: each mark replaced by its words. */
export function termText(prose: string): string {
  return prose.replace(MARK, '$1');
}

/**
 * The words that can only mean a glossary entry, by its id, for checking that a page links every
 * term it uses (#123). Entries whose words are also everyday words (accessibility, label,
 * principle, guideline, conformance) are left out: whether "label" means the entry is a judgement.
 */
export const TERM_WORDS: Readonly<Record<string, RegExp>> = {
  wcag: /\bWCAG\b|Web Content Accessibility Guidelines/,
  'success-criterion': /\bsuccess criteri(?:on|a)\b/i,
  level: /\bLevels? A{1,3}\b/,
  'screen-reader': /\bscreen readers?\b/i,
  'screen-magnifier': /\bscreen magnifi/i,
  'voice-control': /\bvoice control\b/i,
  'assistive-technology': /\bassistive technolog/i,
  'keyboard-focus': /\bkeyboard focus\b/i,
  'contrast-ratio': /\bcontrast ratios?\b/i,
  'alt-text': /\balt text\b/i,
  'accessible-name': /\baccessible names?\b/i,
  aria: /\bARIA\b/,
  'heading-structure': /\bheading structure\b/i,
  reflow: /\breflow/i,
  'european-accessibility-act': /\bEuropean Accessibility Act\b/,
  ada: /\bADA\b/,
};

/** The prose a reader meets on a criterion page, in page order, each piece with its field. */
const pageProse = (record: CriterionRecord) => proseIn(record).filter(({ field }) => field.page);

/**
 * The glossary terms a record's page uses and never links, one line each (#123). A term
 * counts wherever the page shows it, a caption included, so a term first met in prose that
 * carries no link is linked earlier, in the restatement or impact. `TERM_WORDS` says which
 * words mean which entry.
 */
export function unlinkedTermProblems(record: CriterionRecord): string[] {
  const page = pageProse(record).map(({ text }) => text);
  const linked = new Set(page.flatMap((text) => termLinks(text).map((l) => l.id)));
  const words = page.map(termText).join('\n');
  return Object.entries(TERM_WORDS)
    .filter(([id, pattern]) => pattern.test(words) && !linked.has(id))
    .map(([id]) => `${record.num}: uses the glossary term ${id} and never links it`);
}

/**
 * What is wrong with a record's glossary links (`[words](glossary#id)`, `terms.ts`), one line
 * each. Each must name a glossary entry, link it once on the page, and be the first use of its
 * words, reading the page's prose in page order (a question after its own answer, since the
 * question is a heading). A mark may sit only in a field the page draws links in: the
 * restatement, impact, test procedure, answers and history. The quick check shows as plain
 * text, its answer hidden until asked for, so it carries no mark.
 */
export function glossaryLinkProblems(record: CriterionRecord): string[] {
  const problems: string[] = [];
  for (const { field, text } of proseIn(record))
    if (!field.links && termLinks(text).length > 0)
      problems.push(`${record.num}: a glossary link in a ${field.name}, which shows it as plain text`);

  const seen = new Set<string>();
  let before = '';
  for (const { field, text } of pageProse(record)) {
    for (const piece of termPieces(text)) {
      if (typeof piece === 'string') {
        before += piece;
        continue;
      }
      if (!field.links) continue;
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
