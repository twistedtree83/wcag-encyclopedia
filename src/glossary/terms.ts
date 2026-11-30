/**
 * Glossary links in criterion prose (CONTEXT.md "Glossary"). A record's prose marks the first use
 * of a glossary term by hand, as `[screen reader](glossary#screen-reader)`: the words the reader
 * sees, then the entry's id. There is no automatic term detection (#98).
 *
 * The criterion page draws each mark as a link (`components/Terms.tsx`); anything else that shows
 * the prose as plain text (the page description, the index filter, Home, the writing test) reads
 * it through `termText`, so the reader never sees the markup.
 */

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
