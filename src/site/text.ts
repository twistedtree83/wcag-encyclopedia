/**
 * Small text rules more than one writer of markup shares: the escaping for text placed in HTML
 * or XML, and the date form posts and structured data use. Pure strings, no JSX and no Node
 * APIs, so the e2e specs can import what imports it; `scripts/prerender.mjs` gets
 * `escapeMarkup` through the SSR entry.
 */

/**
 * Text made safe as element content, or as an attribute value in double quotes, in HTML and
 * XML alike: `&`, `<`, `>` and `"` become entities.
 */
export function escapeMarkup(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

/** A calendar date, as frontmatter and structured data write it: `2026-11-02`. */
export const DAY = /^\d{4}-\d{2}-\d{2}$/;
