/**
 * The site's favicon: the logo's three accent dots (`Brand.tsx`) on the dark theme's deep
 * panel, so it reads on a light or a dark tab bar. Colours come from the tokens, never typed
 * here. The prerender step writes it to `dist/assets/favicon.svg` and puts `faviconLink()` in
 * every page's head, the 404 page's included; the head's `./assets/` links are rewritten for
 * each page's depth (and to `/assets/` on the 404 page) like every other asset link.
 */

import { dark } from '../theme/tokens';

/** Where the build writes the favicon, from the root of `dist/`. */
export const FAVICON_PATH = 'assets/favicon.svg';

export function faviconSvg(): string {
  const dots = (['a1', 'a2', 'a3'] as const)
    .map((token, i) => `<circle cx="${7 + i * 9}" cy="16" r="4" fill="${dark[token]}"/>`)
    .join('');
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' +
    `<rect width="32" height="32" rx="7" fill="${dark.deep}"/>${dots}</svg>\n`
  );
}

/** The head's link to the favicon, relative as the template's other asset links are. */
export function faviconLink(): string {
  return `<link rel="icon" type="image/svg+xml" href="./${FAVICON_PATH}" />`;
}
