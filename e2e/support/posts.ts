import { readFileSync } from 'node:fs';
import { parsePost } from '../../src/blog/parse';
import type { Post, PostElement, PostNode } from '../../src/blog/post';
import { POST_SLUGS } from '../../src/blog/slugs';

/**
 * The posts as the build reads them, for the e2e specs: every post in `POST_SLUGS` (the one list
 * of posts, src/blog/slugs.ts) parsed with the build's own parser, and what each embeds (S-08),
 * so a spec can run each embedded lab and example on the post page that shows it.
 */

/** Every post, in slug order. */
export const POSTS: readonly Post[] = POST_SLUGS.map((slug) =>
  parsePost(readFileSync(new URL(`../../src/blog/posts/${slug}.md`, import.meta.url), 'utf8'), slug),
);

/** One embed in a post: its tag, criterion and, for a lab, the lab id, as the parser gives them. */
export type PostEmbed = Required<Pick<PostElement, 'num'>> &
  Pick<PostElement, 'lab'> & {
    readonly slug: string;
    /** The post page's URL, `/blog/<slug>/`. */
    readonly url: string;
    readonly tag: Extract<PostElement['tag'], 'example' | 'lab'>;
  };

const embedsIn = (nodes: readonly PostNode[]): Pick<PostEmbed, 'tag' | 'num' | 'lab'>[] =>
  nodes.flatMap((n) => {
    if (typeof n === 'string') return [];
    if (n.tag === 'example' || n.tag === 'lab') return [{ tag: n.tag, num: n.num!, ...(n.lab ? { lab: n.lab } : {}) }];
    return embedsIn(n.children);
  });

/** Every embed in every post, in file order. */
export const POST_EMBEDS: readonly PostEmbed[] = POSTS.flatMap((post) =>
  embedsIn(post.body).map((e) => ({ slug: post.slug, url: `/blog/${post.slug}/`, ...e })),
);

/**
 * The folder each lab id lives in, from src/labs/INDEX.md (generated from the lab registry, which
 * needs Vite). A lab's e2e cases are in `e2e/labs/<folder>.lab.spec.ts`.
 */
export const LAB_FOLDERS: ReadonlyMap<string, string> = new Map(
  [...readFileSync(new URL('../../src/labs/INDEX.md', import.meta.url), 'utf8').matchAll(/^\| `([^`]+)` \|.*\| \[`([^`/]+)\/`\]/gm)].map(
    (m) => [m[1]!, m[2]!] as const,
  ),
);
