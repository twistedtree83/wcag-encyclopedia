import type { CriterionRecord } from '../criteria/types';
import { principleFor } from '../criteria/structure';
import { useRoute } from '../site/RouteContext';
import { criterionPath } from '../site/routes';
import { Prose } from './Prose';
import { LevelTag, Marker, NewTag } from './Tags';

/**
 * One criterion as a card in a grid (design guide 8.8); the whole card links to its page.
 * Render inside `<ul className="grid">`. Shared by the criterion page ("See also" or "Also in"),
 * the All criteria index and Home. Given a `reason` (a see-also entry), the card says why to
 * read the criterion in place of when it fails. The reason is `Prose` (ADR 0009): the client
 * build has none.
 */
export function IndexCard({ record, reason }: { record: CriterionRecord; reason?: string }) {
  const { href } = useRoute();
  const principle = principleFor(record.guideline);
  if (!principle) throw new Error(`${record.num}: no principle for guideline ${record.guideline}`);
  return (
    <li>
      <a className="surf" href={href(criterionPath(record.num))}>
        <span className="top">
          <Marker principle={principle.num} />
          {record.num}
          <span className="sr">, {principle.name}</span>
          {record.since === '2.2' ? <NewTag /> : null}
          <LevelTag level={record.level} />
        </span>
        <h3>{record.name}</h3>
        {reason ? (
          <Prose as="p" id={`reason-${record.num}`}>
            <b>Why read it next:</b> {reason}
          </Prose>
        ) : (
          <p>
            <b>Fails when:</b> {record.fail.caption}
          </p>
        )}
      </a>
    </li>
  );
}
