import type { Counts, Query } from '../catalog/filter';
import { emptyMessage, resultsLine } from '../catalog/urlQuery';
import type { CriterionRecord } from '../criteria/types';
import { IndexCard } from './IndexCard';

/** The count line while Home's index is idle. */
export const IDLE_LINE = 'Search, or pick a principle or level, to list criteria.';

/**
 * The results under a filter panel, on Home's index and the All criteria page: the polite
 * "Showing N of M criteria." line, then the grid of index cards, or, when nothing matches, a
 * box that says what to try and a button that clears the query (design guide §8.7).
 *
 * The owner keeps the query, so it also owns clearing it: `onClear` resets the query and moves
 * focus to its search field. `idle` (Home with no search or chip) shows no cards, and the count
 * line says what to do instead (`IDLE_LINE`). On first load that line is page content; after a
 * clear the region's text changes to it, so the clear is spoken. It is set at once, with no delay:
 * a polite region waits for the focused field to be read, and nothing here changes fast enough
 * to need the lab shell's settling delay.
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
        {idle ? IDLE_LINE : resultsLine(counts)}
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
