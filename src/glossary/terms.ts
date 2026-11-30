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
