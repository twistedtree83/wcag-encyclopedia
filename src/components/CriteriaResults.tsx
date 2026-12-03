import { useEffect, useState } from 'react';
import type { Counts, Query } from '../catalog/filter';
import { clearLabel, emptyHint, emptyMessage, resultsLine } from '../catalog/urlQuery';
import type { CriterionRecord } from '../criteria/types';
import { ANNOUNCE_DELAY_MS } from '../labs/shared/LabShell';
import { IndexCard } from './IndexCard';

/** The count line while Home's index is idle. */
export const IDLE_LINE = 'Search, or pick a principle or level, to list criteria.';

/**
 * The results under a filter panel, on Home's index and the All criteria page: the polite
 * "Showing N of M criteria." line, then the grid of index cards, or, when nothing matches, a
 * box that repeats the search, says what to try, and has a filled button that clears what is set
 * (design guide §8.7).
 *
 * The owner keeps the query, so it also owns clearing it: `onClear` resets the query and moves
 * focus to its search field. `idle` (Home with no search or chip) shows no cards, and the count
 * line says what to do instead (`IDLE_LINE`). On first load that line is page content; after a
 * clear the region's text changes to it, so the clear is spoken. It is set at once: a polite
 * region waits for the focused field to be read.
 *
 * Every other count line settles first. The cards follow each keystroke, but the line waits for
 * the lab shell's 500 ms after the last change, so typing a word is announced once. While the
 * count is 0 the line also carries the box's hint, in text only a screen reader gets, since the
 * box shows it on screen.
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
  const line = idle ? IDLE_LINE : resultsLine(counts);
  const hint = !idle && counts.shown === 0 ? emptyHint(query) : '';
  const settled = useSettled({ line, hint }, idle);
  return (
    <>
      <p className="count" aria-live="polite">
        {settled.line}
        {settled.hint ? <span className="sr">{` ${settled.hint}`}</span> : null}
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
          <button type="button" className="btn p" onClick={onClear}>
            {clearLabel(query)}
          </button>
        </div>
      )}
    </>
  );
}

type Line = { readonly line: string; readonly hint: string };

/**
 * `now` as given when `immediate`, otherwise as it stood `ANNOUNCE_DELAY_MS` after it last
 * changed.
 */
function useSettled(now: Line, immediate: boolean): Line {
  const [settled, setSettled] = useState(now);
  const { line, hint } = now;
  useEffect(() => {
    if (immediate) {
      setSettled({ line, hint });
      return;
    }
    const timer = setTimeout(() => setSettled({ line, hint }), ANNOUNCE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [line, hint, immediate]);
  return immediate ? now : settled;
}
