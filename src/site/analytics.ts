/**
 * The Cloudflare Web Analytics beacon (docs/PRD-seo.md, S-06): the one script tag every page
 * loads when `CF_ANALYTICS_TOKEN` is set in src/site/config.ts, and nothing while it is unset.
 * `scripts/prerender.mjs` writes it at the end of `<body>`, outside `#root`, so hydration never
 * sees it.
 */

import { escapeMarkup } from './text';

const BEACON_SRC = 'https://static.cloudflareinsights.com/beacon.min.js';

export function analyticsBeacon(token: string | undefined): string {
  if (!token) return '';
  return `<script defer src="${BEACON_SRC}" data-cf-beacon="${escapeMarkup(JSON.stringify({ token }))}"></script>`;
}
