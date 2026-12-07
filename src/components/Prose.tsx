import type { ReactNode } from 'react';

/**
 * Record prose the client build leaves out (ADR 0009, `src/criteria/serverProse.ts`).
 *
 * On the server (and in unit tests) `Prose` renders its children inside the element, marked
 * `data-prose="<key>"`. In the browser, `copyServerProse` copies each marked element's HTML before
 * hydration, and `Prose` then renders that HTML in place of its children, which there are only
 * stubs. The markup matches the server's exactly, so hydration keeps it as it is, and the copy
 * lasts the page's lifetime, so prose that leaves the page and comes back (the quick check's
 * answer) comes back the same. A key is unique on its page.
 */

type Tag = 'p' | 'ol' | 'div' | 'span';

let kept: ReadonlyMap<string, string> | undefined;

/** Before hydration: keep the HTML of every `Prose` the server wrote under `root`. */
export function copyServerProse(root: ParentNode): void {
  const html = new Map<string, string>();
  for (const el of root.querySelectorAll<HTMLElement>('[data-prose]')) html.set(el.dataset.prose ?? '', el.innerHTML);
  kept = html;
}

export function Prose({
  as: Element,
  id,
  className,
  children,
}: {
  as: Tag;
  /** The element's `data-prose` key, unique on the page. */
  id: string;
  className?: string;
  children: ReactNode;
}) {
  const html = kept?.get(id);
  return html === undefined ? (
    <Element data-prose={id} className={className}>
      {children}
    </Element>
  ) : (
    <Element data-prose={id} className={className} dangerouslySetInnerHTML={{ __html: html }} />
  );
}
