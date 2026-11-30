import { Breadcrumb } from '../components/Breadcrumb';
import { GLOSSARY } from '../glossary/glossary';
import { trailFor } from '../site/breadcrumbs';
import { pageName } from '../site/meta';
import { useRoute } from '../site/RouteContext';

/**
 * The glossary (`/glossary/`, CONTEXT.md "Glossary"): breadcrumb, a short head, then every
 * entry in `GLOSSARY` as a term and its definition. Each term carries its entry's id, so a
 * page can link a term's first use to `glossary/#<id>`.
 */
export function GlossaryPage() {
  const { route } = useRoute();
  return (
    <>
      <Breadcrumb trail={trailFor(route, pageName(route))} />
      <section className="ph" aria-labelledby="glossary-title">
        <p className="eyebrow">Glossary</p>
        <h1 id="glossary-title">The words you will meet</h1>
        <p className="lede">
          Web accessibility has its own vocabulary. Here are the words you will meet on this
          site, each explained in a sentence or two.
        </p>
        <dl className="glossary">
          {GLOSSARY.map(({ term, id, definition }) => (
            <div key={id} className="glossary__entry">
              <dt id={id}>{term}</dt>
              <dd>{definition}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
