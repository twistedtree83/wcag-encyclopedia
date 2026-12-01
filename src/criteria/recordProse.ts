/**
 * The record prose fields (CONTEXT.md "Criterion record"): every piece of prose a criterion
 * record holds, in the order a reader meets it on the page. This one list is read by
 *
 *   - the client build's stubs (`clientModule` in `serverProse.ts`, ADR 0009): `client`
 *   - the glossary checks (`src/glossary/terms.ts`): `page` and `links`
 *   - the writing test (`recordProse` in `tests/writing.ts`, ADR 0007): `written`
 *
 * so a new prose field is one entry here, and every check sees it. Type-only imports: the Vite
 * config loads this module.
 */

import type { CriterionRecord } from './types';

export type ProseField = {
  /**
   * Where the text sits: a field (`impact`), a field of a nested object (`quickCheck.question`),
   * every string in a list (`procedure[]`), or a field of every object in a list
   * (`questions[].answer`). Entries on the same list sit next to each other and are read item
   * by item: the first question's answer and question, then the second's.
   */
  readonly path: string;
  /** What a problem line calls it. */
  readonly name: string;
  /**
   * What the client build gets in its place: the text as written (`kept`), `'-'` (`text`), or
   * an empty list in place of the whole list that holds it (`list`).
   */
  readonly client: 'kept' | 'text' | 'list';
  /**
   * Read as the page's prose, in this order, when finding a glossary term's first use. Not the
   * gist, which only the description shows, nor the see-also reasons, which sit on the cards
   * after it.
   */
  readonly page: boolean;
  /** The page draws glossary links in it (`[words](glossary#id)`); anywhere else a mark is wrong. */
  readonly links: boolean;
  /** Held to docs/WRITING.md by the writing test. */
  readonly written: boolean;
};

export const RECORD_PROSE: readonly ProseField[] = [
  { path: 'plain', name: 'restatement', client: 'kept', page: true, links: true, written: true },
  { path: 'gist', name: 'gist', client: 'text', page: false, links: false, written: false },
  { path: 'impact', name: 'impact', client: 'text', page: true, links: true, written: true },
  { path: 'fail.caption', name: 'fail caption', client: 'kept', page: true, links: false, written: false },
  { path: 'pass.caption', name: 'pass caption', client: 'kept', page: true, links: false, written: false },
  { path: 'quickCheck.question', name: 'quick check question', client: 'text', page: true, links: false, written: true },
  { path: 'quickCheck.answer', name: 'quick check answer', client: 'text', page: true, links: false, written: true },
  { path: 'diff.note', name: 'diff note', client: 'kept', page: true, links: false, written: false },
  { path: 'procedure[]', name: 'test procedure step', client: 'list', page: true, links: true, written: true },
  // A question is a heading and carries no link, so a term it uses is linked in its answer.
  { path: 'questions[].answer', name: 'answer', client: 'list', page: true, links: true, written: true },
  { path: 'questions[].question', name: 'question', client: 'list', page: true, links: false, written: true },
  { path: 'history', name: 'history', client: 'text', page: true, links: true, written: true },
  { path: 'seeAlso[].reason', name: 'see-also reason', client: 'text', page: false, links: false, written: true },
];

/** A path in its parts: the record field, whether it is a list, and the property inside. */
export function pathParts(path: string): { key: string; each: boolean; part?: string } {
  const m = /^(\w+)(\[\])?(?:\.(\w+))?$/.exec(path);
  if (!m) throw new Error(`RECORD_PROSE: cannot read the path ${path}`);
  return { key: m[1]!, each: m[2] !== undefined, ...(m[3] ? { part: m[3] } : {}) };
}

const at = (value: unknown, key: string): unknown =>
  value && typeof value === 'object' ? (value as Record<string, unknown>)[key] : undefined;

/**
 * Every piece of prose in a record, with its field, in `RECORD_PROSE` order. A field the record
 * lacks gives nothing, so a partial record (a test fixture) reads too.
 */
export function proseIn(record: Partial<CriterionRecord>): { readonly field: ProseField; readonly text: string }[] {
  const out: { field: ProseField; text: string }[] = [];
  const push = (field: ProseField, value: unknown) => {
    if (typeof value === 'string') out.push({ field, text: value });
  };
  for (let i = 0; i < RECORD_PROSE.length; ) {
    const field = RECORD_PROSE[i]!;
    const { key, each, part } = pathParts(field.path);
    const value = at(record, key);
    if (!each) {
      push(field, part ? at(value, part) : value);
      i++;
      continue;
    }
    const group = [field];
    while (RECORD_PROSE[i + group.length] && pathParts(RECORD_PROSE[i + group.length]!.path).key === key)
      group.push(RECORD_PROSE[i + group.length]!);
    for (const item of Array.isArray(value) ? value : [])
      for (const f of group) {
        const inner = pathParts(f.path).part;
        push(f, inner ? at(item, inner) : item);
      }
    i += group.length;
  }
  return out;
}
