import { termPieces } from '../glossary/terms';
import { useRoute } from '../site/RouteContext';
import { PATHS } from '../site/routes';

/**
 * A piece of record prose with its marked glossary terms (`glossary/terms.ts`) drawn as links to
 * their entries on `/glossary/`, relative to the page. Render it inside the element that holds
 * the prose, such as a `<p>` or `<li>`.
 */
export function Terms({ text }: { text: string }) {
  const { href } = useRoute();
  return (
    <>
      {termPieces(text).map((piece, i) =>
        typeof piece === 'string' ? (
          piece
        ) : (
          <a key={i} href={`${href(PATHS.glossary)}#${piece.id}`}>
            {piece.text}
          </a>
        ),
      )}
    </>
  );
}
