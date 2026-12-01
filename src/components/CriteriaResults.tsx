import type { Counts, Query } from '../catalog/filter';
import { emptyMessage, resultsLine } from '../catalog/urlQuery';
import type { CriterionRecord } from '../criteria/types';
import { IndexCard } from './IndexCard';

/**
 * The results under a filter panel, on Home's index and the All criteria page: the polite
 * "Showing N of M criteria." line, then the grid of index cards, or, when nothing matches, a
 * box that says what to try and a button that clears the query (design guide §8.7).
 *
 * The owner keeps the query, so it also owns clearing it: `onClear` resets the query and moves
 * focus to its search field. `idle` (Home before any search or chip) shows no cards and no
 * count line; the live region stays in the page, empty, so the first result is still announced.
 */
export function CriteriaResults({
  records,
  counts,
  query,
  onClear,
  idle = false,
}: {
  readonly records: readonly CriterionRecord[];
  readonly counts: Counts;
  readonly query: Query;
  readonly onClear: () => void;
  readonly idle?: boolean;
}) {
  return (
    <>
      <p className="count" aria-live="polite">
        {idle ? '' : resultsLine(counts)}
      </p>
      {idle ? null : records.length > 0 ? (
        <ul className="grid">
          {records.map((record) => (
            <IndexCard key={record.num} record={record} />
          ))}
        </ul>
      ) : (
        <div className="empty">
          <p>{emptyMessage(query)}</p>
          <button type="button" className="btn o" onClick={onClear}>
            Clear search and filters
          </button>
        </div>
      )}
    </>
  );
}
