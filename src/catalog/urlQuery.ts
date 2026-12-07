/**
 * The All criteria page keeps its filters in the URL so a filtered view can be shared.
 *
 *   ?p=1 … ?p=4   a principle
 *   ?l=A, ?l=AA   a level
 *   ?new          new in 2.2 (any value, or none)
 *   ?q=…          the search text
 *
 * Anything unrecognised is ignored rather than rejected: a bad link still opens the page.
 */

import { EMPTY_QUERY, type Counts, type LevelFilter, type PrincipleFilter, type Query } from './filter';

const PRINCIPLES: Record<string, PrincipleFilter> = { '1': 1, '2': 2, '3': 3, '4': 4 };
const LEVELS: Record<string, LevelFilter> = { A: 'A', AA: 'AA' };

export function queryFromSearch(search: string): Query {
  const params = new URLSearchParams(search);
  return {
    principle: PRINCIPLES[params.get('p') ?? ''] ?? EMPTY_QUERY.principle,
    level: LEVELS[params.get('l') ?? ''] ?? EMPTY_QUERY.level,
    newIn22: params.has('new'),
    text: params.get('q') ?? '',
  };
}

/** The search string for a query, with its leading `?`, or `''` for the empty query. */
export function searchFromQuery(query: Query): string {
  const parts: string[] = [];
  if (query.principle !== 'All') parts.push(`p=${query.principle}`);
  if (query.level !== 'All') parts.push(`l=${query.level}`);
  if (query.newIn22) parts.push('new');
  if (query.text.trim() !== '') parts.push(`q=${encodeURIComponent(query.text)}`);
  return parts.length ? `?${parts.join('&')}` : '';
}

/** The polite line under the filters: "Showing 6 of 55 criteria." */
export function resultsLine({ shown, total }: Counts): string {
  return `Showing ${shown} of ${total} criteria.`;
}

function chipSet(query: Query): boolean {
  return query.principle !== 'All' || query.level !== 'All' || query.newIn22;
}

/**
 * What to try when nothing matches. It names filters only when a chip is set, so a reader who
 * only typed is not told to undo filters they never set. The count line carries it to the live
 * region while the count is 0.
 */
export function emptyHint(query: Query): string {
  return chipSet(query)
    ? 'Try a number such as 2.4, a shorter word, or fewer filters.'
    : 'Try a number such as 2.4, or a shorter word.';
}

/** What the empty box says when nothing matches: the search repeated, then the hint. */
export function emptyMessage(query: Query): string {
  const text = query.text.trim();
  return `Nothing matches${text ? ` “${text}”` : ''}. ${emptyHint(query)}`;
}

/** The empty box's button, naming only what is set: "Clear search", "Clear filters" or both. */
export function clearLabel(query: Query): string {
  const search = query.text.trim() !== '';
  if (search && chipSet(query)) return 'Clear search and filters';
  return search ? 'Clear search' : 'Clear filters';
}
