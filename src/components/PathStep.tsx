import type { CriterionRecord } from '../criteria/types';
import { useRoute } from '../site/RouteContext';
import { criterionPath, PATHS } from '../site/routes';

/**
 * The learning-path step on a criterion page: which step this is and a link to the next one.
 * The last step links to the all-criteria index. It reads on its own, for a reader who arrived
 * from search and has not seen Home's "Start here".
 */
export function PathStep({ step, total, next }: { step: number; total: number; next?: CriterionRecord }) {
  const { href } = useRoute();
  return (
    <nav className="path-step surf" aria-label="Learning path">
      <p className="k">
        <b>
          Step {step} of {total}
        </b>{' '}
        in the learning path for people new to accessibility
      </p>
      {next ? (
        <a href={href(criterionPath(next.num))}>
          Next step: {next.num} {next.name} <span aria-hidden="true">→</span>
        </a>
      ) : (
        <a href={href(PATHS.criteria)}>
          That is the whole path. Next, browse all criteria <span aria-hidden="true">→</span>
        </a>
      )}
    </nav>
  );
}
