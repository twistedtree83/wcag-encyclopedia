# SEO review fixes — code review of the `seo` integration branch

**Branch:** `review-fixes` (from `origin/seo`)  **Status:** done, not pushed

Each finding from the standards and spec review, and what was done. The six launch-post PRs
(#91–#96) were not touched; S3, S5, P3 and P6 exist so they can be content-only.

## Standards

| Finding | What was done |
|---|---|
| S1 CONTEXT.md stale | "Share card" names the per-post card (`postCard`); "Structured data" names `BlogPosting`; "Breadcrumb trail" says the criterion and post pages draw it, named by `pageName`. "Gist" and "Post" (slug guard) updated for P3/P4. |
| S2 trail name by hand | `CriterionPage` and `PostPage` call `trailFor(route, pageName(route))`. `tests/blogPage.test.tsx` now answers `postMeta` for the fixture slug (the page names itself from frontmatter), real posts still through the real module. |
| S3 post-aware tests | `tests/criterionPage.test.tsx` expects "Further reading" when `postsAbout(num, POSTS)` is non-empty (section order and the 4.1.2/4.1.3 list); `tests/share.test.ts` counts one card per post. Same lines as the post PRs, so their conflicts resolve to either side. Grepped the rest: no other test hard-codes a count or h2 list a post changes. Proof: with the fixture copied into `src/blog/posts/`, the full vitest run had one failure, the fixture failing the writing test (expected); repeated after all fixes. |
| S4 duplication | `src/site/text.ts`: `escapeMarkup` (share, feedCheck/feed, analytics, crawl) and `DAY` (parse, jsonLd). `scripts/prerender.mjs` takes `escapeMarkup` from the SSR entry, so it keeps no copy. jsonLd: `articleBody` holds the nine shared article fields; the home `Organization` block and `organization()` share `organizationFields()`. |
| S5 e2e | `e2e/support/posts.ts` lists posts through `POST_SLUGS` (the one list) and parses each with `parsePost`, exporting `POSTS`; `blog.spec.ts` reads criteria from it. `PostEmbed` is built from `PostElement`'s types. Lab-case coverage no longer splits spec text: each lab spec's `labCases` registers a test that every post embed of its folder's labs has a criterion-page case there (folder from the spec's path, labs per folder from the generated `src/labs/INDEX.md`); `blog.spec.ts` checks each embedded lab's folder has a lab spec. Spec files can't be imported by another spec (Playwright forbids it), hence the in-spec check. Checked red with a renamed case id. |
| S6 SITE_NAME / pageMeta | `SITE_NAME` in `src/site/config.ts`. `pageMeta`, `pageName`, `recordFor` moved from `Site.tsx` to `src/site/meta.ts`; share.ts and the SSR entry import them from there. |
| S7 timeouts | 60 s on the every-route tests in blogBuild, structuredData (three) and criterionPage (players). |
| S8 per-kind maps | Left as they are: each map sits beside its user and a descriptor would pull pages, JSON-LD and share code into one module the e2e specs (which import `breadcrumbs.ts`/`jsonLd.ts` without Vite) could not load. CONVENTIONS "Routes and adding a page" now lists every place a new kind touches, and the two decisions not keyed by kind (`shareCard`, `render`'s `head`). |

## Spec

| Finding | What was done |
|---|---|
| P1 sitemap XSD | `tests/sitemapSchema.test.ts` validates `sitemapXml` over every route against the published sitemaps.org XSD (committed at `tests/fixtures/schemas/sitemap.xsd`) with system `xmllint`, plus three invalid sitemaps that must fail. CI installs `libxml2-utils` if missing. Atom not done: RFC 4287's schema is RELAX NG Compact, which `xmllint` doesn't read, so not cheap. |
| P2 bundle budget | `bundle-budget.json` (`jsBytes` 760000, `perPostBytes` 2000) and `e2e/bundle.spec.ts` over `dist/assets/*.js`, post body modules left out. A post's frontmatter adds ~0.5–1.8 KB to the main bundle (measured with the fixture), hence the per-post allowance so post PRs need no budget change. How to raise it: CONVENTIONS "Build and hydration". |
| P3 permanent slugs | `tests/slugs.test.ts`: every `src/blog/posts/*.md` the git history ever added must still exist (`--no-renames`, so a rename fails too). Derived from history, so a new post needs no extra step. `NEVER_PUBLISHED` for slugs withdrawn before publishing. Fails on a shallow clone (CI's checks job is full history). WRITING.md and CONVENTIONS say so. |
| P4 template phrase | Descriptions are the restatement sentence (or gist) then "Broken: " and the fail caption: no repeated phrase but the one-word label, which also reads right before noun phrases ("Broken: auto-captions, uncorrected."). headMeta test now fails on any 4-word phrase in two criterion descriptions (sentence-scoped) and has a case proving it catches one; gist rule is now "needed when the first sentence doesn't fit or repeats a phrase". Gists edited: 2.2.2, 3.2.1, 3.2.6; added 1.2.4; dropped 3.1.2 (now fits). All 70–160. |
| P5 PRD lab example | `::lab{id="fade-text" num="1.4.3"}` in docs/PRD-seo.md. Parser unchanged. |
| P6 post lastmod | `pageDates(route, commits, today)` in `src/site/pageDates.ts` is the one source of a page's dates: a post's is its frontmatter (`updated ?? published`) in the sitemap and JSON-LD alike. Tested in `tests/pageDates.test.ts` and `tests/blogBuild.test.ts`; checked in a build with the fixture post (lastmod 2026-11-20). |
| P7 per-record dates | Done, not deviated: `pageHistory` gives a criterion page its record's line range, and the prerender adapter runs `git log -L '/^    num: .../,/^  },/:<file>'`. A record not in HEAD dates as today. `tests/pageDates.test.ts` holds all 55 records to the shape the range needs (one `num:` start line, closing `  },`, no other record inside). |

## Accepted with no change
Scope creep that supports S-02/S-03, kept: the 1.4.10 caption rewrite, the extra og/twitter
image tags, the `gist` field, and the vite preview 404 middleware.

## Lasting rules (in docs/CONVENTIONS.md)
- No phrase of four words in two criterion descriptions; a gist only where needed for that.
- Page dates come from `pageDates`; a criterion is dated by its own record's lines.
- Slugs are permanent, guarded by the history; `NEVER_PUBLISHED` is the only escape.
- JS bundle budget in `bundle-budget.json`; raise it deliberately, never for a runtime dependency.
- A new page kind: the full checklist under "Routes and adding a page".
