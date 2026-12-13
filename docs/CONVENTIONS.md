# Conventions

How the pre-rendered Swatch site is put together, and the gotchas the redesign hit. Read
this before changing the build, adding a page, or touching tokens. The vocabulary is in
`CONTEXT.md`, the why is in `docs/PRD.md` and `docs/adr/`, and the look is in
`design/new-design/DESIGN-GUIDE.md`.

## Build and hydration

- `npm run build` runs three steps: the client build, then
  `vite build --ssr src/entry-server.tsx --outDir dist-ssr`, then `node scripts/prerender.mjs`.
  It writes one `index.html` per route into `dist/` (61 pages, plus one per post).
- `site.html` is the only HTML template. Its placeholders are `<!--@title-->`, `<!--@description-->`,
  `<!--@canonical-->`, `<!--@structured-data-->`, `<!--@share-->`, `<!--@tokens-->`, `<!--@legacy-redirect-->`, `<!--@fonts-->`, `<!--@app-->` and `<!--@analytics-->`.
  `render(route)` in `src/entry-server.tsx` returns `{ html, title, description, head, beacon, share }`.
  Home's `head` holds the `#1.4.3` → `criteria/1.4.3/` redirect from
  `src/site/legacyRedirect.ts`, the 404 page's holds `noindex`, and the blog index's and each post's hold the feed link
  (see "Blog posts"); other pages have none. `beacon` is the Cloudflare Web Analytics script
  (`src/site/analytics.ts`), written at the end of `<body>` outside `#root`. It is empty while
  `CF_ANALYTICS_TOKEN` in `src/site/config.ts` is unset, and the committed config leaves it unset.
  The beacon sets no cookie, so the site has no consent banner.
- Titles and descriptions come from `pageMeta` in `src/site/meta.ts`, beside `pageName` (the
  page's own name: its last crumb and its article headline) and `recordFor`. It is no component,
  so the pages, the share tags and the SSR entry all read it. Fixed pages write theirs by hand;
  criterion pages build theirs from the record: number, name and level for the title, and the
  restatement's first sentence (or its `gist`) then "Broken:" and the fail caption for the
  description. `tests/headMeta.test.ts` holds every route to a unique title of 30–65 characters
  and a unique description of 70–160, with the brand at most once per title and first on Home,
  and no phrase of four words in more than one criterion description (S-02: no template
  sentence). When a record's first sentence would repeat a phrase, or not fit, the record gets a
  `gist`; the test fails on a gist that is not needed as well as a missing one.
- Text written into markup by hand (share tags, feed, sitemap, beacon, the prerender step's
  title and description) is escaped by `escapeMarkup` in `src/site/text.ts`; the prerender step
  gets it through the SSR entry. `DAY` there is the `2026-11-02` date form posts and the
  structured data share.
- **The client bundle budget.** `e2e/bundle.spec.ts` holds the JavaScript in `dist/assets` to
  `jsBytes` in `bundle-budget.json`, plus `perPostBytes` per post (a post's frontmatter rides in
  the main bundle; its body module is left out). A change that adds code past it fails the e2e
  step. `jsBytes` moves in steps of 10,000, so branches that each add a little text share one
  step instead of each editing the number and conflicting. To raise it, rebuild, read the size
  the failure names, and set `jsBytes` to the next multiple of 10,000 above it in the same pull
  request, saying in its description what grew and why it is worth the bytes. A new runtime
  dependency is not a reason (docs/PRD-seo.md S-03).
- **Record prose stays in the HTML** (ADR 0009). The client needs only this from a record:
  `num`, `name`, `level`, `guideline` and `since` (cards, facts, filters, pager); the
  restatement `plain` (the index filter searches it, with the fail caption); both examples with
  their captions and live versions, the diff, `demos` and `labs` (rendered and operated on the
  page; index cards and Home show captions); each see-also `num` (the card is built from the
  target record); and the quick check's `verdict` (the page writes "Passes 1.4.3"). Everything
  else is read only by the prerender step: `gist` (the description), `impact`, `history`,
  `procedure`, `questions`, the quick check's `question` and `answer`, and see-also `reason`s.
  The `clientProseStubs` plugin (`src/criteria/serverProse.ts`) stubs those in the client build of
  each `src/criteria/g*.tsx` (`'-'` for a string, `[]` for a list, so the page draws the same
  sections), and the page renders them inside `Prose` (`src/components/Prose.tsx`), which the
  client entry fills with the server's HTML before `hydrateRoot`. So **adding or rewriting a
  record's impact, history, gist, test procedure, common questions, quick check or see-also
  reasons does not grow the bundle**; only the restatement, captions, examples and diffs do.
  A figure worked out from record prose (Home's step reading times, `readingMinutes`) is the
  same: only the server has the words, so it renders inside a `Prose` too.
  New record prose the page shows goes in a `Prose` with a key unique on the page, and its field
  in `RECORD_PROSE`; e2e/bundle.spec.ts fails if any of it reaches `dist/assets`, and
  e2e/criterion-page.spec.ts checks the learning-path pages keep it through hydration.
- **One list of record prose fields**: `RECORD_PROSE` in `src/criteria/recordProse.ts`, in page
  order, says for each field what the client build gets in its place, whether the page shows it
  and draws glossary links in it, and whether the writing test reads it. The client stubs
  (`serverProse.ts`), the glossary checks (`src/glossary/terms.ts`) and the writing test
  (`recordProse` in `tests/writing.ts`) all read it through `proseIn(record)`, so a new prose
  field is one entry there and no check skips it.
- The prerender step rewrites `./assets/` to `../` repeated once per directory level, so the
  relative base works at any depth and under the GitHub Pages sub-path.
- **Canonical tag and crawl files** (ADR 0006). The only absolute addresses the site writes are
  built from `SITE_ORIGIN` in `src/site/config.ts` by `src/site/crawl.ts`, which the prerender
  step imports through the SSR entry. It fills `<!--@canonical-->` on every page and fails the
  build if `canonicalProblems` finds the tag missing, doubled, relative or naming another route.
  It then writes `dist/robots.txt` (allow all, `Sitemap:` line) and `dist/sitemap.xml` (every
  route in `ROUTES`, in order). Nothing is kept in `public/` and no crawl file is hand-written.
  A page's `lastmod` is `modified` from `pageDates(route, commits, today)`
  (`src/site/pageDates.ts`): a post's frontmatter (`updated`, else `published`); for any other
  page, the UTC day of the last commit in its `pageHistory` (`src/site/crawl.ts`). A criterion
  page's history is its own record, the line range (git's `-L`) from its `    num: '1.4.3',`
  line to the record's closing `  },` in its guideline file, so editing one criterion doesn't
  re-date its siblings (`tests/pageDates.test.ts` holds every record to that shape); a fixed
  page's is its component in `PAGE_FILES`. No commit yet (a new page, or a record not in HEAD)
  counts as today. The CI build job checks out with `fetch-depth: 0`, because a shallow clone
  would date every page to the one commit it has. A new page kind adds its file to `PAGE_FILES`
  there. `tests/crawl.test.ts` and `e2e/crawl.spec.ts` check them, and
  `tests/sitemapSchema.test.ts` validates the sitemap against the sitemaps.org XSD
  (`tests/fixtures/schemas/sitemap.xsd`) with `xmllint` (libxml2: on macOS already; the CI job
  installs `libxml2-utils`).
- **Structured data** (S-04). `structuredData(route, { published, modified })` in the SSR entry
  returns the page's JSON-LD script elements, built by `src/site/jsonLd.ts`, and the prerender
  step fills `<!--@structured-data-->` with them. Both dates are the page's `pageDates`: `modified`
  is the sitemap `lastmod`, and `published` is a post's frontmatter `published` or the first
  commit in the same history (a criterion page's own record). The build fails if `jsonLdProblems` finds a block that doesn't parse, a
  missing or extra block type for the page kind, a missing required property, or an address
  not on `SITE_ORIGIN` or not the page's own route. The `BreadcrumbList` and the visible trail
  both come from `trailFor` (`src/site/breadcrumbs.ts`), with the page's own name from
  `pageName` in `src/site/meta.ts`. A new page kind adds its blocks to `BLOCKS` and its block
  types to `TYPES` (typed by `PageKind`), and a new block type (S-07's `BlogPosting`) adds its
  required properties to `REQUIRED` and any deeper check to `CHECKS`. The WebSite's
  `SearchAction` points into All criteria's `?q=`; if that parameter goes, the action goes too.
  A criterion page's `TechArticle` carries its share card (S-03) as `image`.
  `tests/structuredData.test.ts` and `e2e/crawl.spec.ts` check them.
- **Share tags and share cards** (S-03). `share` is the page's Open Graph and Twitter tags from
  `shareTags(route)` in `src/site/share.ts`, with the title and description from `pageMeta`.
  `og:image` points at the page's share card, a 1200×630 PNG in `dist/share/`: `<num>.png` for
  a criterion page, `blog-<slug>.png` for a post (`postCard`), `site.png` for every fixed page. `share.ts` describes each card as a tree
  of boxes in the dark theme's tokens; `scripts/prerender.mjs` draws it with satori and resvg
  (dev dependencies, imported only there) using the `.woff` files of `@fontsource` (satori
  reads no woff2), and fails the build if `cardContrastProblems` finds text under 4.5 : 1 or a
  marker under 3 : 1, or `openGraphProblems` (`crawl.ts`) finds a tag missing, doubled, empty or
  pointing off `SITE_ORIGIN`. satori sizes boxes content-box, and every `div` is a flex box.
  The client entry never imports `share.ts`; `e2e/share.spec.ts` fails if satori, resvg or the
  tags reach `dist/assets/`. A new page kind gets the site card unless `shareCard` says otherwise.
- **The 404 page** (`NOT_FOUND` in `src/site/routes.ts`, `src/pages/NotFoundPage.tsx`) is not
  in `ROUTES`. The prerender step writes it once to `dist/404.html`, with `noindex` (in `head`),
  no canonical tag, JSON-LD or share tags (it has no address of its own: `render` returns an
  empty `share`, and its `BLOCKS`/`TYPES` entries are empty), and asset links from the root (`/assets/`). Cloudflare serves it with
  status 404 for any path that matches no asset (`not_found_handling: "404-page"` in
  `wrangler.jsonc`), at that path's depth, so `href` links from it are root-absolute
  (`linkFrom`). `vite preview` does the same through the `notFoundPage` plugin in
  `vite.config.ts`, so a missing page in e2e is the 404 page with status 404, not an empty body.
  Its checks, axe included, are in `e2e/not-found.spec.ts`, not the per-route loops.
- **The favicon** (`src/site/favicon.ts`) is drawn from the tokens. The prerender step writes it
  to `dist/assets/favicon.svg` (outside Vite, so it is never inlined or hashed) and adds
  `faviconLink()` beside the font preloads, so the `./assets/` rewrite gives every page, the
  404 page included, its own path. `e2e/crawl.spec.ts` checks each built page's link resolves.
- **Copy words** (`tests/copyAndCards.test.tsx`, over every rendered page and the 404 page): no
  "checker" (not even "an automated checker", nor the W3C "Nu Html Checker": say tool, test or
  validator), no "live exhibit"/"failing exhibit", no "Controls and graphics", and every ratio
  written "4.5 : 1", never "4.5:1". A YAML post `description` holding " : " must be quoted.
- `src/entry-client.tsx` reads the route from `#root[data-route]`, never from
  `location.pathname`, then calls `hydrateRoot`.
- **Hydration rule:** never read `localStorage`, `matchMedia`, `location.search` or the theme
  during render. Read them in a mount effect, otherwise the server and client markup differ.
  React 19 doesn't repair mismatched attributes such as `aria-pressed`. Pages with state in the
  URL pre-render their default state and apply `?…` after mount, writing back with
  `history.replaceState`.
- `vite.config.ts` uses `appType: 'mpa'`, so a missing page returns 404 (the 404 page) in
  `vite preview`. A URL without its trailing slash also 404s there (Cloudflare redirects it
  instead), so every link ends in `/`.

## Routes and adding a page

`src/site/routes.ts` is pure (no JSX), so e2e can import it. Paths have no leading slash and do
have a trailing slash, and Home is `''`. Links are always relative: use `useRoute().href(PATHS.x)`.

To add a page:
1. Add a `PageKind` and an entry in `FIXED_ROUTES`.
2. Put the component in `src/pages/` and import it from the entry. `tests/retired.test.ts`
   fails on any module under `src/` that the entry points don't reach.
3. Give the kind its entry in each place keyed by `PageKind`. The compiler flags every one you
   miss (each is a `Record<PageKind, …>` or an exhaustive `switch`), so this is the full list:
   - `Page` in `src/site/Site.tsx`: the component it renders;
   - `pageMeta` and `pageName` in `src/site/meta.ts`: its title, description and own name;
   - `trailFor` in `src/site/breadcrumbs.ts`: its breadcrumb trail;
   - `SECTION` in `src/site/Header.tsx`: which nav item is current;
   - `PAGE_FILES` in `src/site/crawl.ts`: the file that dates it;
   - `BLOCKS` and `TYPES` in `src/site/jsonLd.ts`: its JSON-LD blocks and their types.

   Two places are not keyed by kind and need a decision instead: `shareCard` in
   `src/site/share.ts` (the site card unless the kind gets its own), and `render`'s `head` in
   `src/entry-server.tsx` (extra head markup, if any).
4. Nothing else is needed for axe. `e2e/axe.spec.ts` scans every route in light and dark at
   1280px and 320px. A page with URL-driven states passes its query URLs to `axeStates` there;
   a lab passes its own from its lab spec (see "Labs").

The per-kind maps stay separate on purpose: each sits beside the code that uses it (the trail
beside the breadcrumb, the blocks beside the JSON-LD check), and a new kind is rare. One
descriptor per kind would gather them, but it would import the pages, the JSON-LD and the share
module into one place, which the e2e specs (they import `breadcrumbs.ts` and `jsonLd.ts` without
Vite) could no longer load.

## Blog posts

A post (ADR 0007) is one Markdown file, `src/blog/posts/<slug>.md`. Adding a post is adding
that file: no list is edited. Its frontmatter:

```yaml
---
title: Two contrast thresholds, for text and for everything else   # the page title too: 30–65 characters
description: …                                                 # 70–160 characters
published: 2026-11-02
updated: 2026-11-20                                            # optional, not before published
criteria: [1.4.3, 1.4.11]                                      # every criterion the post discusses
---
```

- **Build-time only.** The `posts` plugin (`src/blog/plugin.ts`, in `vite.config.ts`) parses each
  file with `src/blog/parse.ts` (mdast-util-from-markdown and yaml, both devDependencies) and
  emits plain data: `<slug>.md` is the whole post, `<slug>.md?meta` the frontmatter alone. The
  blog index reads every `?meta` (`src/blog/posts.ts`); the prerender step reads every full post
  (`src/blog/bodies.ts`); the browser loads only the post it is on (`entry-client.tsx`) and draws
  the tree with `PostBody.tsx`. `e2e/blog.spec.ts` fails if parser code reaches `dist/assets`.
- **Problems fail the build** (and the unit tests), each naming the post and line: a missing,
  unknown or malformed frontmatter field, a criterion number not in the manifest, a criterion
  link not in `criteria`, a `criteria` entry the body never links, an h1 in the body or a
  skipped heading level (the body starts at `##`, under the page's h1), raw HTML, an image, or a
  reference-style link. What a body may hold is the `NODES` table in `parse.ts`: a new node type
  is one entry there and, if it draws something new, a branch in `PostBody`.
- **Embeds** (S-08, CONTEXT.md "Embed"). One line each, under a heading (never before the first
  `##`), with exactly these attributes:

  ```md
  ::example{num="1.4.3"}
  ::lab{id="fade-text" num="1.4.3"}
  ```

  `id` is a lab id from `src/labs/INDEX.md`; `num` must be one of the post's `criteria`, and the
  embed counts as linking it (it links the criterion page), in the parser and in the writing
  test's `criterion-link` rule alike. The parser fails on an unknown
  criterion, a missing or extra attribute, a label (`::example[…]`), any other `::name`, a
  container (`:::`), the same example or lab twice, or an embed before the first heading.
  Inline directives are not switched on, so `Note:this` stays text. The lab id and that the lab
  judges `num` are checked when `PostBody` renders (the registry needs Vite), so the prerender
  fails the build. Embeds draw `ExamplePair` (`src/components/ExamplePair.tsx`) and `LabSlot`
  (`src/labs/shared/LabSlot.tsx`), the components the criterion page uses; the lab's title is
  an h3 and its steps an h4. The post body's CSS stops at `.embed`, which runs full width.
- **Embedded labs in e2e.** Every `labCases` case carries the lab's `id`; a criterion-page case
  runs again on each post that embeds that lab for that criterion (`e2e/support/posts.ts` parses
  every post in `POST_SLUGS` with `parsePost` and lists the embeds). Each lab spec's `labCases`
  also registers a test that fails when a post embeds one of its folder's labs (the folder from
  `src/labs/INDEX.md`) for a criterion it has no case on, and `e2e/blog.spec.ts` fails if an
  embedded lab's folder has no lab spec.
- **Links.** Link a page of the site by its path from the root, ending in `/`:
  `[Contrast (Minimum)](/criteria/1.4.3/)`. The page turns it into a relative link. Any other
  link is written in full (`https://…`). A post cannot link another post: the parser accepts
  only the paths in `SITE_PAGES` (`src/blog/parse.ts`) and criterion pages, so name the other
  post in plain text.
- **Frontmatter is YAML.** An unquoted `: ` inside a value (a colon in the `description`) breaks
  the parse, and the error then reports the title as missing. Leave colons out or quote the value.
- **Dates.** The page, the `BlogPosting` and the sitemap `lastmod` all use the frontmatter dates
  (`pageDates`): `lastmod` is `updated`, else `published`. The blog index is dated from the git
  history of its component and the posts folder. Write `published` and `updated` as the UTC date
  (`date -u +%F`): `e2e/crawl.spec.ts` fails a `lastmod` later than today in UTC, and a local
  date east of Greenwich runs ahead of it for part of the day.
- **Rewrapping a post.** Keep each link's text on one line, and leave `## Sources` as it is (its
  long URLs would wrap). The glossary rule reads a term across a line break, but a link split over
  two lines is hard to review. A post's word count is the `length` problem: run `postProblems`
  from `tests/writing.ts` with `WORDS.max` set low in a throwaway test, and it prints the total.
- **Length when revising.** Explaining each term where it is first linked and saying who each
  failure hurts added 400 to 550 words to each existing post. A post near 2,000 words needs cuts
  planned from the start; one near 1,800 took the additions whole.
- **Slugs are permanent.** The slug is the post's address and its feed entry id. Never rename or
  remove a post file once it is committed: `tests/slugs.test.ts` fails if any
  `src/blog/posts/*.md` the history ever added is gone. The list is the history itself, so a new
  post needs no extra step. A slug withdrawn before it was ever published (merged and deployed)
  goes in `NEVER_PUBLISHED` in that test, with why. The test needs the full history and fails on
  a shallow clone.
- **Share card.** Each post has its own, `share/blog-<slug>.png` (`postCard` in
  `src/site/share.ts`), which is also its `BlogPosting` image; the blog index has the site card.
- **Feed.** The prerender step writes `dist/blog/feed.xml` (`FEED_PATH`) with `feedXml` in
  `src/blog/feed.tsx`, through `blogFeed` in `entry-server.tsx`, and fails the build on anything
  `feedProblems` finds (RFC 4287's required elements, absolute entry URLs, RFC 3339 dates, well
  formed). `feedProblems` is in `src/blog/feedCheck.ts`, apart from the feed, so the e2e specs
  can import it without `PostBody` and the lab registry, which need Vite. Each entry's `content` is the body drawn by `PostBody` with `link={absoluteUrl}`, so
  its site links are absolute. An embed there is one paragraph with one link, to
  `criteria/<num>/#examples-title` or `#lab-title`: a feed reader runs no lab, so the entry holds
  no lab or example markup. The blog index and post pages carry
  `<link rel="alternate" type="application/atom+xml">` in `render()`'s `head`, with a relative
  href (`./feed.xml`, `../feed.xml`): only the feed's own contents are absolute. The feed is a
  file, not a route, so it is not in the sitemap. With no posts it is dated by the blog index.
- **Further reading.** `CriterionPage` takes `posts` (`POSTS` from `Site`) and lists
  `postsAbout(num, posts)` (`src/blog/post.ts`): the newest three whose `criteria` include the
  criterion, between the labs and "See also". No posts about it, no section.
- **Routes without Vite.** `src/blog/slugs.ts` lists the slugs with `import.meta.glob`, and falls
  back to reading the folder when the e2e specs import `ROUTES` without Vite. The two must agree.
  It is the one list of posts: the e2e specs read each post through `POST_SLUGS` too.
- **The writing test.** Every post is also drafted to `docs/WRITING.md` and checked by
  `tests/writing.test.ts` (rules as data in `tests/writing.ts`): banned phrases and patterns,
  criterion links that name their criterion, a `## Sources` section on allowed domains, and
  900–2,500 words. It reads `src/blog/posts/` from disk, so the fixture post is never held to
  it. The same prose rules run over each record's `procedure` and `questions` (S-17).
- **Fetching primary sources.** Some allowed sources refuse a plain fetch:
  - eCFR's pages send scripts to a block page. Read a section through its API:
    `https://www.ecfr.gov/api/versioner/v1/full/<date>/title-28.xml?part=35&section=35.200`
    (with `curl --compressed`, and a date no later than the latest issue);
    `…/versions/title-28.json?part=35` shows when each section changed.
  - A Federal Register document's plain text is at `federalregister.gov/documents/full_text/text/…`;
    search it with `LC_ALL=C grep -a`, as it reads as binary.
  - EU law: `curl -H 'Accept: application/xhtml+xml'
    https://publications.europa.eu/resource/celex/<number>` returns the text, where a page fetch
    stops at an RDF redirect.
  - Apple's VoiceOver guide pages read with plain `curl`; its Command Charts page is a script app
    that renders blank.
- **The fixture post**, `tests/fixtures/posts/fixture-contrast-thresholds.md`, exists only in tests
  (`tests/fixturePost.ts`). `tests/blogBuild.test.ts` mocks the post modules with it to test a
  post through `render`, `ROUTES` and the JSON-LD check.

## Tokens and CSS

- Every colour is a token in `src/theme/tokens.ts`. `src/styles/*.css` contains no literal hex
  colours, and a test enforces it. Every new pairing gets a row in `TOKEN_PAIRS` so the token
  contrast audit (`tests/tokens.test.ts`, which mirrors the design guide's §3.4 table) covers it.
- Express a light/dark difference as a token, never as a `:root[data-theme=light]` selector.
  Readers without JS on a light OS have no attribute.
- Theme-specific content renders once per theme with `data-theme-only="light|dark"`. In e2e, read
  it with `:visible`.
- `swatch.css` holds the site and `examples.css` holds criterion examples and demos. Add a site
  section as `/* --- <Component> --- */` before "Breakpoints", and put its media rules in the
  shared blocks. A lab's own rules go in its folder's `lab.css` instead (see "Labs"). Check `examples.css` before naming a site class: examples own names such as
  `.crumbs` and `.res`.
- Fonts are Figtree and Onest only, set as `var(--fh)` and `var(--fb)`. Code uses
  `ui-monospace, 'SF Mono', Menlo, Consolas, monospace`. `e2e/retired.spec.ts` fails if the old
  fonts or the old single-page markup come back into `dist/`.
- The fonts are self-hosted, never loaded from Google Fonts: a reader's visit is not reported
  to a third party, and layout in tests never waits on the network, so it is the same on every
  run. `src/entry-client.tsx` imports the latin subset of each weight the design uses from
  `@fontsource/figtree` and `@fontsource/onest` (each face sets `font-display: swap`), and Vite
  bundles the woff2 files into `dist/assets/`. `scripts/prerender.mjs` fills `<!--@fonts-->`
  with preloads for the two faces above the fold, Onest 400 (body) and Figtree 800 (h1). A new
  weight is a new import there. `e2e/fonts.spec.ts` fails if a built page or stylesheet names
  `fonts.googleapis.com` or `fonts.gstatic.com`.
- A site class in `swatch.css` also styles a criterion example that uses the same name (the
  hero's old `.mini` styled the 1.4.10 example). When a site section goes, delete its CSS and
  grep `src/criteria/` for its class names.
- Bold large text is 18.66px everywhere. `tests/largeTextSize.test.ts` fails any other 18.x px
  figure in `src/`, comments and copy included.
- Flex items drop the spaces between them. Put a separator ("·") in its own flex item, not in
  spaces around it.
- The `font` shorthand resets `font-variant-numeric`, so `tabular-nums` goes after it.
- The phone nav at 390px has no room to spare. A longer label or a new item wraps it and pushes
  "Start here" off the first screen; `e2e/home.spec.ts` checks both.
- The no-literal-hex test reads comments too: a ticket number such as `#100` in a `swatch.css`
  comment fails it.
- `tests/styleRules.test.ts` enforces the mechanical rules: transitions, font stacks, sections
  before "Breakpoints", axe excludes and the "rule" wording.

## Records, labs and thresholds

- Every record has `since` (`'2.0' | '2.1' | '2.2'`). Exactly six criteria are new in 2.2.
- `labs?: readonly string[]` names entries in `src/labs/registry.ts`. Omit the field rather than
  leaving it empty. 1.4.3 carries `['colour-check', 'fade-text']`. A lab renders its own h3 under
  the page's single "Try it yourself" h2, never an h2 of its own.
- `procedure: readonly string[]` and `questions: readonly { question, answer }[]` are required
  plain text, rendered on every criterion page as "How to test" (an `ol`) and "Common
  questions" (an h3 per question) after the demos and before the labs. The data-integrity test
  (`tests/criteria.test.ts`) fails a record with fewer than three steps or no question, or
  with a step or question repeated in the record (each is the React key).
  `tests/writing.test.ts` holds every string to `docs/WRITING.md`.
- `impact`, `history` and `seeAlso` are required on every record, rendered as "Why it matters",
  "Where it came from" and "See also" (`docs/WRITING.md` "Criterion records"). The
  data-integrity test fails a record missing one, and `seeAlsoProblems`
  (`src/criteria/corpus.ts`) fails a see-also that is not two or three other corpus criteria.
- Contrast maths lives in `src/color/contrast.ts`. Ratios are truncated, never rounded:
  `formatScore`, `passesThreshold`. Threshold lists live in `src/labs/shared/thresholds.ts`. Don't
  re-implement either in a lab.
- Judge against a named threshold (`BODY_TEXT`, `LARGE_TEXT`, `ENHANCED_TEXT`,
  `BORDERS_ICONS_CONTROLS`) or `checkJudgedOn(criterion)`, never by looking one up by its ratio:
  large text and borders, icons and controls are both 3, so a ratio names neither. Each
  threshold's `name` is the one source of its wording, on tiles, cards and in what is spoken.
- Never call a threshold or a criterion a "rule" in code, class names or copy. That includes a
  record's `procedure` and `questions`, even about CSS ("styles on `:focus`", not "`:focus`
  rules"). Only the full unit run catches it, since `tests/styleRules.test.ts` reads every record.
- The repo has no Prettier config. Don't run `prettier --write`: bare Prettier rewrites files to
  double quotes and 80 columns. The house style is single quotes and 100 columns, and a change
  leaves the lines it doesn't touch as they are.
- A script that edits one record must match the record's own indented `    num: '1.2.2',` line.
  A bare `num: '1.2.2'` also matches see-also entries in earlier records, and the edit lands in
  the wrong place.
- Some unit tests pin a record's exact list of section headings (`tests/criterionPage.test.tsx`)
  or build a `CriterionRecord` by hand; both change when a record gains a required field or
  section.
- Parallel branches that each cross a `jsBytes` step still conflict on `bundle-budget.json`.
  Whoever merges re-measures the combined build rather than taking either number: the size the
  e2e failure names, less `perPostBytes` for each post, rounded up to the next 10,000.
- Slider and colour-input announcements: the visible `<output aria-live="off">` plus one polite
  `.sr` region, set 500 ms after the reader's last change. Changes the reader didn't make, such
  as a URL preload, must not announce.

## Labs

A lab lives in its own **lab folder**, `src/labs/<name>/` (ADR 0004). `src/labs/registry.ts`
collects every `src/labs/*/lab.ts` with `import.meta.glob`, so adding a lab is adding a folder:
no shared list is edited. `src/labs/INDEX.md` lists lab → criteria → folder. Every lab renders
inside `LabShell` (`src/labs/shared/LabShell.tsx`), which adds the verdict line, the Reset button
and the one polite region. To add a lab:

1. Make `src/labs/<name>/`, named after the lab id. Put the component there and keep its pure
   model (state → ratio, results, verdict, announcement) in a separate `.ts` file beside it, as
   `fade-text/fade.ts` does, and unit-test that in `tests/`. Use the parts in `src/labs/shared/`
   (`LabShell`, `LabChoice`, `Choice`, `Slider`, the announcement log, `thresholds`, the zoom
   frame); a part a second lab needs moves into `shared/`, never into an import across lab
   folders.
2. Render `<LabShell className verdict said onReset>` with the mock first, then the controls row.
   Mark the mock `data-lab-mock`. Ids come from `useId`, since a page may show a lab twice.
   The mock passes axe in every state like the rest of the lab. Only a mock that depicts a
   failure axe would flag (failing contrast) carries `data-depicts-failure`, on exactly the
   depicted content and only while it fails.
3. `verdict` is `{ criterion, passes, scope? }` for what's on screen; `scope` names the
   threshold judged when the lab shows several ("1.4.3 fails for body text"), and only the
   fade lab and the colour check set it. `tests/labVerdicts.test.tsx` fails a lab with two or
   more threshold tiles and no scope, or one tile and a scope. `said` is a new `{ text }` object for each change the
   reader makes, and `null` (or unchanged) otherwise: the starting state, a URL preload. An action
   that may leave the result as it was names itself first ("Colours swapped. …"). Reset sets it to
   `null`: the shell announces Reset itself in every lab ("Lab reset. <verdict>."). The shell
   empties the region before each message, so a repeat of the same words is spoken again. Don't add
   a live region of your own: a message that is not a result (the colour check's note on a
   part-typed hex code) goes through `said` too, as the colour pair state's `note()` does.
4. Register it in `src/labs/<name>/lab.ts`: `export default { id, title, criteria, steps, Lab } satisfies
   LabEntry;`. `steps` is "How to use this lab" (goal, controls, what to try, what the result
   means), which the shell shows above the lab on criterion pages; `tests/labSteps.test.tsx` holds every lab to it. A step that puts a control in curly quotes (“Live captions”) must quote what the lab shows when it opens, as `tests/labStepNames.test.tsx` checks; the only other quotes are values the reader types (type “#999999”). with `flagshipFor: '<num>'` if it is that criterion's flagship, and
   `import './lab.css';` if it has styles. Then add its id to each record in `criteria` (the
   record's `labs` sets the order on the page). Every criterion has at least one lab and live
   fail and pass examples; the data-integrity test fails on any gap, and
   `tests/labRegistry.test.ts` fails if `criteria` and the records disagree.
5. Put the lab's own CSS in `src/labs/<name>/lab.css`, narrow-width rules included under their
   own `@media`. Lab sheets load after `swatch.css` and `examples.css`, so a lab rule that must
   lose to a shared rule of equal specificity stays in the shared sheet.
6. Add `e2e/labs/<name>.lab.spec.ts` passing its cases to `labCases` (`e2e/labs/support.ts`).
   Each case covers both verdicts by keyboard, axe in the failing state, Reset and the motion
   rules. A lab with URL state passes its query URLs to `axeStates` in the same file.
7. Run `npm run labs:index` and commit `src/labs/INDEX.md`; a unit test fails while it is stale.

A lab that shows what a screen reader would say uses the announcement log
(`src/labs/shared/AnnouncementLog.tsx`, computation in `src/labs/shared/announce.ts`): render the mock
`aria-hidden="true" inert` into a ref, read it with `useAnnouncementLog(ref, state)` and draw it
with `<AnnouncementLog>`. The log reads the root even though it is hidden. Unit tests feed it
React markup through `tests/markup.ts` (no DOM in vitest). A lab that starts failing sets
`startsFailing` and `toPass` in its `e2e/labs/<name>.lab.spec.ts` case.

A **live example** (ADR 0002) is set on the record: `live: { Example, keys, instruments }` on
both `fail` and `pass` (`src/criteria/types.ts`). The page pre-renders `render` and swaps the
live one in after hydration. `src/live/LiveStage.tsx` wraps the fail `Example` in
`aria-hidden inert` and drives it with the input bar; the pass `Example` is real. Instruments
are pure views of the stage's `StageEvent`s (`src/live/events.ts`), registered one per line in
`src/live/instruments.tsx`. Write the broken markup with its real `tabindex`: the focus model
reads attributes. e2e pattern: `e2e/live-examples.spec.ts`.

Motion follows design guide §7: `--speed-state` and `--ease-out` for state changes; only
opacity, transform and colour animate. Reduced motion and `data-motion="off"` are handled
globally at the end of `swatch.css`.

## Instruments

`CONTEXT.md` lists every registered id under the eight instruments it belongs to. Each is a pure
view of the stage's events. "Fail" is the inert stage, driven by the bar only; "pass" is real.

| Ids | Model and drawing | Reads (`StageEvent` kind) | Simulated vs real |
|---|---|---|---|
| `announcement-log`, `voice-log` | `src/labs/shared/announce.ts`, `logOf` in `src/live/events.ts`, `src/labs/language/language.ts` | `focus`, `change`, `read`, `status` | Fail: the bar steps a model over `tabStops` (attributes, not real focus). Pass: real `focusin`/`change`. Live-region text from a MutationObserver on both. |
| `focus-tracker` | `src/live/focusTrack.ts`, `src/live/focus.ts` | `focus` with `map` | As above, with the same output on both stages. |
| `key-log` | `keyLines` in `events.ts`, `didAction` in `src/live/actions.ts` | `keys` | The bar dispatches real `keydown`s on both. Pass also logs real keys whose handler calls `didAction`. |
| `pointer-log`, `context` | `src/live/pointer.ts` | `pointer`, `popup`, `context` | The bar's Hover dispatches `mouseover`/`mouseout`. Pass also logs the real mouse. Tooltips (`role="tooltip"`) and `[data-context]` come from a MutationObserver. |
| `zoom-meter`, `text-fit`, `orientation-meter`, `text-look` | `src/labs/shared/ZoomFrame.tsx`, `src/labs/shared/zoom.ts`, `src/labs/shared/textFit.ts`, `src/live/clip.ts`, `src/live/ReaderColours.tsx` | `zoom`, `text-fit`, `rotate`, `look` | The frame is real layout on both stages and only the bar changes it. On the pass stage the window is a real scrollable region. |
| `vision-filter` | `src/live/vision.ts`, `src/live/cues.ts`, `src/live/VisionDefs.tsx` | `vision` | Identical on both: the filter is depicted, and `[data-cue]` colours are read from computed style. |
| `clock` | `src/live/clock.ts` | `clock` | Mock time from the bar's Wait and Run only. It never starts on its own. |
| `gesture-pad`, `voice-control`, `autofill` | `src/live/gesture.ts`, `src/labs/label-in-name/labelInName.ts`, `src/labs/input-purpose/inputPurpose.ts` | `gesture`, `voice`, `autofill` | The bar sends real `PointerEvent`s (touch, not primary) and hit-tests Tab stops with `hitAt`. A real pointer on the pass stage is logged but not spoken. |
| `mock-player` | `src/live/mockPlayer.ts`, `src/live/PlayerWindow.tsx` | `player` | `[data-player-*]` attributes read by a MutationObserver on both. Play runs in real time. |
| `mock-site`, `menu-order`, `search-name`, `help-place` | `src/live/mockSite.ts`, `src/live/SiteWindow.tsx` | `site` | `[data-site-*]` attributes read by a MutationObserver on both. |

## Changing the shared lab files

A new lab touches no shared file: it is a lab folder, a lab spec and a regenerated index
("Labs" above). The only shared lines it edits are the `labs` field on its own criterion
records. A new key, event or instrument still touches files every lab shares. Keep each edit to
one entry per line so parallel work merges cleanly, and check each step:

1. **Key:** a `SimKey` member in `src/criteria/types.ts`, its label in `KEY_LABEL` and a
   self-contained branch in `press` (`src/live/LiveStage.tsx`). A record lists the same `keys`
   on both stages, and the data-integrity test checks that.
2. **Event:** a `StageEvent` member in `src/live/events.ts`, produced in `press` and in the
   stage's real listeners or MutationObserver. If the stage should speak it, add a
   `<kind>Said` function and a branch in `push`. Never speak real focus: the reader's own screen
   reader does that.
3. **Instrument:** one line in `INSTRUMENTS` (`src/live/instruments.tsx`), which types
   `live.instruments`. Add it to its group in `CONTEXT.md` and to the table above.
4. **Shared lab part:** a part two labs use moves into `src/labs/shared/`, and its styles stay
   in `swatch.css` as a `/* --- <Component> --- */` section before "Breakpoints", with
   narrow-width rules in the shared `max-width` blocks.
5. **URL state:** one `*Query.ts` module in the lab's folder, a line under "URL contracts"
   below, and its URLs passed to `axeStates` in the lab's spec, which scans each in four modes.
6. **Live example:** its own `e2e/<topic>-live.spec.ts`.

## Lab and live-example gotchas

- To take a lab off a criterion, grep the criterion number: it also appears in lab e2e specs,
  unit tests and comments, not only in the record's `labs` and the lab's `criteria`.
- macOS's disk is case-insensitive, so a component can't share a model's name with different
  case: `mockPlayer.ts` and `MockPlayer.tsx` are one file there. Name the drawing differently
  (`PlayerWindow.tsx`, `SiteWindow.tsx`).
- The bar sends real events into the inert fail stage. `el.click()`, `keydown`, pointer events
  and `focusin`/`focusout` all reach the example's own handlers. Hover is `mouseover`/`mouseout`,
  so use `onMouseEnter`/`onMouseLeave`, not CSS `:hover`. A pass example that listens on
  `document` must ignore untrusted events from outside itself, or the fail bar reaches it.
- Hide a closed popup with the `hidden` attribute, and keep status regions in the DOM from the
  start, never `display: none`. The stage reads attributes: a stop hidden by CSS alone still
  counts as a Tab stop.
- `aria-labelledby` and `<label for>` ids resolve only inside the example root, so keep labels
  inside the example.
- A focus ring on a control inside `.cf` (the colour field) must be inset (`outline-offset:
  -3px`): `.cf` keeps `overflow: hidden`, which clips an outward ring.
- To count announcements in e2e, use `countSpoken(lab)` from `e2e/labs/support.ts`: the shell
  empties the region and refills it, so reading its text once misses a repeat.
- Memoise a lab's `said` on what it derives from. A new object every render restarts the 500 ms
  timer, so the lab never announces.
- axe's `color-contrast` skips inert content and `link-in-text-block` doesn't. A hue-only link
  on the fail stage must be a `<span>`. `data-depicts-failure` is for depicted content axe would
  otherwise fail. Tests hold every mark to `figure.bad` or a `[data-lab-mock]`, and a passing
  lab start has none.

## URL contracts

- All criteria and Home: `?p=1..4`, `?l=A|AA`, `?new`, `?q=`, handled only in
  `src/catalog/urlQuery.ts`.
- Colour check: `?fg=` and `?bg=`, handled only in `src/labs/colour-check/pairQuery.ts`.
- 4.1.2 flagship lab: `?el=`, `?name=`, `?state=`, `?on=`, handled only in `src/labs/name-role-value/nrvQuery.ts`.
- 2.4.7 flagship lab: `?w=`, `?off=`, `?c=`, handled only in `src/labs/focus-ring/ringQuery.ts`.
- 1.1.1 flagship lab: `?img=`, `?alt=` (absent: no alt attribute), handled only in `src/labs/alt-text/altQuery.ts`.
- 1.3.1 flagship lab: `?mock=`, `?real=` (comma list), handled only in `src/labs/structure/structureQuery.ts`.
- 2.5.8 flagship lab: `?size=8..44`, `?gap=0..24`, handled only in `src/labs/target-size/targetQuery.ts`.
- 2.4.3 flagship lab: `?src=`, `?ti=`, handled only in `src/labs/focus-order/orderQuery.ts`.
- 1.4.10 flagship lab: `?zoom=100|200|400`, `?layout=fixed|reflow`, handled only in `src/labs/reflow/reflowQuery.ts`.
- 2.2.1 flagship lab: `?limit=60|120|300`, `?help=none|late|extend|adjust|off`, handled only in `src/labs/session-timeout/timeoutQuery.ts`. The lab's clock is never in the URL.
- 1.4.12 flagship lab: `?spacing=` (comma list of `line,paragraph,letter,word`, may be empty), `?boxes=fixed|flexible`, handled only in `src/labs/text-fit/spacingQuery.ts`.
  A flagship lab pre-renders its start, applies the query in a mount effect without announcing
  it, and writes changes back with `history.replaceState` (the start writes no query).

## Running e2e

- Several checkouts (git worktrees) can't share the default port 4173: `reuseExistingServer`
  makes one checkout's scan silently test another checkout's build. Give each its own port with
  `E2E_PORT=4505 npm run verify`.
- `E2E_WORKERS` sets Playwright's workers. Unset, a local run takes the cores the machine has
  free (cores less the one-minute load average), from 1 to 6; CI keeps 6. So checkouts running
  the suite at once share the machine, but each run still slows: run the full `npm run verify`
  in one checkout at a time where you can, and at most three at once on one machine, since past
  that a 12-minute suite takes hours and fails on timeouts that say nothing about the code.
  Locally a failed test is retried once
  (never on CI), and `test:a11y` ends by printing every test that passed only on retry and the
  15 slowest (`scripts/flaky.mjs`, reading `test-results/results.json`). Treat a flaky test as a
  bug to fix, not a pass.
- CI (`.github/workflows/verify.yml`) runs lint, types, unit tests and the build once, uploads
  `dist/`, then runs Playwright in four parallel shards (`--shard=i/4`) against that build, each
  printing its own `scripts/flaky.mjs` summary. `deploy.yml` calls the same workflow and deploys
  that `dist/` only when every shard has passed.
- `npm run verify:changed` runs lint, types, unit tests and the build, then only the e2e spec
  files changed since `labs` (`playwright test --only-changed=labs`). A new lab's spec is its
  own file, so this runs just that lab's bar. The lab bar's tests report their location as
  `e2e/labs/support.ts`; the describe name says which lab. Iterate with it; commit
  only on a green `npm run verify`.
- Merging a branch whose full gate passed: if the target branch has not moved since the branch
  was cut (`git merge-base --is-ancestor <target> <branch>`), the merged tree is the tree that
  passed, so the gate is not re-run; confirm with `npm run build`. If the target has moved, run
  the full `npm run verify` on the merge.
- A state that lives only in component state (Home's index while filtered or empty) has no URL,
  so `axeStates([...urls])` can't reach it. Drive it in the spec instead, as `e2e/axe.spec.ts`
  does by typing into Home's search.
- The copy-words test reads rendered pages only. The design guide, `CONTEXT.md`, the docs that
  steer work and the code are held to "4.5 : 1" notation by `tests/sourceRules.test.ts`, and to
  the same words by review alone. The same file holds two more rules review kept catching: a
  unit test reads markup with `parseMarkup`/`textOf`, not a tag-stripping regex (ADR 0003), and a
  post a branch changes gets a new `updated` date. `tests/styleRules.test.ts` fails on a class
  only one lab uses that sits in a shared sheet (see "Labs", step 5).
- Open pages with `open(page, url)` from `e2e/support/open.ts`: it checks the page was built
  (200), waits for `<html data-hydrated="true">` and then for `document.fonts.ready`, so
  controls are live and geometry is measured in the real fonts. After a reload or a navigation
  the test caused, call `whenReady(page)`. `tests/e2eOpen.test.ts` fails if a spec waits for
  hydration itself.
- The suite covers about 1,700 tests across 61 pages. On a heavily loaded machine, tests fail on
  the 30s timeout rather than on assertions, the axe scans first. Re-run those with
  `npx playwright test --last-failed --workers=1` before treating them as real. Assertion
  failures are always real.
- Press input-bar buttons by keyboard (`locator.press('Enter')`, or focus then Enter), not with
  `click()`. A click leaves the real mouse resting on the page, and while the page smooth-scrolls
  under it a stray real `mouseover` reaches the live example and overrides the bar's pointer.
- The e2e specs run without Vite, so a spec can import only modules that load without it: no
  JSX that pulls in `PostBody`, the lab registry or `import.meta.glob`. Keep a check the specs
  share in a plain module of its own (as `src/blog/feedCheck.ts` is). An import that needs Vite
  doesn't error: Playwright quietly finds no tests in that file.
- Unit tests time out at 30s (`testTimeout` in `vite.config.ts`), not vitest's 5s default,
  because tests that render every route ran past 5s on a loaded machine and stopped `verify` at
  the unit stage. A slower test sets its own timeout. To tell a load timeout from a real
  failure, re-run with `npx vitest run --testTimeout=60000`.
- Running `npm run verify > log; echo EXIT $?` as a background task reports the task's own exit
  as 0 whatever the gate did. Read the `EXIT` line in the log.
- Make a worktree with `scripts/worktree.sh <branch>`: it checks the branch out under
  `.claude/worktrees/`, gives it `node_modules` (a link to this checkout's when the lockfiles
  match, else `npm ci`; without either, vitest picks up the main checkout's config cache and
  fails to load a dependency) and prints the path. `scripts/worktree.sh --remove <branch>`
  removes it once merged. On a loaded machine Playwright's 60s
  wait for its preview server times out before any test runs: start
  `npx vite preview --port $E2E_PORT --strictPort` yourself, wait until it answers, then run the
  specs (outside CI Playwright reuses a running server). A "Port already in use" from a server you
  started earlier is that server: check with `lsof -iTCP:$E2E_PORT`.
- The header renders two `ThemeToggle`s (wide and narrow), and CSS shows one, so the Tab order
  matches what is drawn. A query by role in the DOM or jsdom finds two "Dark theme" buttons.
- Some copy is checked on another page. The pledge's commitment titles are About's "How we
  test" headings, which `e2e/about.spec.ts` checks exactly, so change both together. Posts embed
  the fade lab, so a heading change in it changes the post outline in `tests/blogPage.test.tsx`.
- Home's index count line settles 500 ms after the last change. Wait for its text
  (`toHaveText`); don't read it at once.
- To scan one guideline's pages, filter the axe spec by URL:
  `npx playwright test e2e/axe.spec.ts -g "/criteria/2\.4\.[0-9]+/.*has no accessibility"`.
- Mark a test `test.slow()` if it runs more than one full-page axe scan. Two scans per test come
  close to the 30s limit under load.
- A lab announces `ANNOUNCE_DELAY_MS` (500 ms) after the reader's last change. Wait for an
  announcement on its own budget (`heard` in `e2e/labs/support.ts`, 15s). To show something was
  *not* announced, wait past two delays first, then assert the region is unchanged.
- Mock play and the running clock are real time. Reach a time with Wait presses or the player's
  slider (ArrowRight is +1 s). Drive Play by the bar only on the fail stage, and poll with a long
  timeout.
