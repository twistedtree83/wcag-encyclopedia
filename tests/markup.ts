import type { AxNode } from '../src/labs/shared/announce';

/**
 * A test-only reader for the well-formed HTML React writes (`renderToStaticMarkup`), into the
 * announcement log's node shape. The unit tests run in Node with no DOM; in the browser the log
 * reads real elements through `fromDom`. Handles tags, quoted attributes, void elements and the
 * entities React escapes. Not a general HTML parser.
 */

const VOID = new Set(['area', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'wbr']);

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#x27': "'", '#39': "'", nbsp: ' ' };
const decode = (s: string) => s.replace(/&(#?\w+);/g, (m, e: string) => ENTITIES[e] ?? m);

export function parseMarkup(html: string): AxNode {
  const root: { tag: string; attrs: Record<string, string>; children: (AxNode | string)[] } = {
    tag: 'body',
    attrs: {},
    children: [],
  };
  const stack = [root];
  const token = /<\/([a-z0-9]+)\s*>|<([a-z0-9]+)((?:\s+[^\s=/>]+(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/gi;
  // React's server render separates adjacent text with `<!-- -->`, which is not text.
  for (const m of html.replace(/<!--[\s\S]*?-->/g, '').matchAll(token)) {
    const top = stack[stack.length - 1]!;
    if (m[1]) {
      if (stack.length > 1) stack.pop();
    } else if (m[2]) {
      const attrs: Record<string, string> = {};
      for (const a of (m[3] ?? '').matchAll(/([^\s=/>]+)(?:="([^"]*)")?/g)) {
        attrs[a[1]!] = decode(a[2] ?? '');
      }
      const tag = m[2].toLowerCase();
      const node = { tag, attrs, children: [] as (AxNode | string)[] };
      if (tag === 'input' && 'checked' in attrs) Object.assign(node, { checked: true });
      top.children.push(node);
      if (!m[4] && !VOID.has(tag)) stack.push(node);
    } else if (m[5]) {
      top.children.push(decode(m[5]));
    }
  }
  return root;
}

/** Every element under `node`, itself included, that `match` accepts, in document order. */
export function findAll(node: AxNode, match: (el: AxNode) => boolean): AxNode[] {
  const found = match(node) ? [node] : [];
  for (const child of node.children) if (typeof child !== 'string') found.push(...findAll(child, match));
  return found;
}

/** The first element under `node` that `match` accepts, if any. */
export const find = (node: AxNode, match: (el: AxNode) => boolean): AxNode | undefined => findAll(node, match)[0];

/** The text a reader sees under a node, entities decoded, each run of white space one space. */
export function textOf(node: AxNode | string): string {
  const raw = (n: AxNode | string): string => (typeof n === 'string' ? n : n.children.map(raw).join(''));
  return raw(node).replace(/\s+/g, ' ').trim();
}

/** Matches an element by tag name. */
export const tag = (name: string) => (el: AxNode) => el.tag === name;

/** Matches the section a heading labels (`aria-labelledby`), or else the element with that id. */
export const labelled = (id: string) => (el: AxNode) => el.attrs['aria-labelledby'] === id || el.attrs.id === id;
