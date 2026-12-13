# CONTEXT — WCAG Encyclopedia domain model

The vocabulary of this project. Use these words exactly; they map one-to-one onto types and
modules. A task that needs a noun that isn't here adds it, with a one-line definition, in the
same commit (see `scripts2/RALPH_PROMPT.md`).

---

## The standard

**Principle** — one of the four top-level divisions of WCAG: Perceivable, Operable,
Understandable, Robust. Numbered 1–4. Each has an accent hue *and* a marker shape, so the
grouping survives greyscale.

**Guideline** — a subdivision of a principle, e.g. `1.4 Distinguishable`. There are thirteen.
Identified by a dotted pair.

**Criterion** (plural **criteria**) — a success criterion, e.g. `1.4.3 Contrast (Minimum)`.
Identified by a dotted triple, which is also its URL fragment and its React key. Never call
these "rules", "guidelines", or "requirements" — those words mean other things here.

**Level** — `A`, `AA`, or `AAA`. The conformance level of a criterion.

**Threshold** — a minimum contrast ratio a criterion sets: 4.5 : 1 for body text and 3 : 1 for large
text (1.4.3), 7 : 1 for enhanced text (1.4.6), 3 : 1 for borders, icons and controls (1.4.11). One
criterion can carry more than one threshold. Never call a threshold a "rule".

**Corpus** — the complete set of criterion records the site documents. Closed at **55**: every
Level A and AA criterion in WCAG 2.2. Twenty Perceivable, twenty Operable, thirteen
Understandable, two Robust. WCAG 2.2 removed `4.1.1 Parsing`; its absence is correct and the
data-integrity test asserts the exact set.

---

## Content

**Criterion record** — the typed data for one criterion. The unit of authoring. Shape:

```
{ num, name, level, guideline, since, plain, gist?, impact, history, seeAlso, quickCheck, fail, pass, procedure, questions, diff?, demo?, labs? }
```

`impact`, `history`, `seeAlso` (`{ num, reason }` × 2–3) and `quickCheck`
(`{ question, answer, verdict: 'pass' | 'fail' }`) are required on every record. The link that
ends "Where it came from" is built from `understanding` in `src/criteria/manifest.ts`.

**Since** — the WCAG version that introduced a criterion: `2.0`, `2.1` or `2.2`. Six criteria in
the corpus are new in 2.2.

**Restatement** (`plain`) — the criterion in plain English. Original prose, never W3C normative
text copied across.

**Gist** (`gist`) — the restatement cut to one short sentence, used only for the page's
description in search results, and only on records whose restatement opens with a sentence too
long to share that description with the fail caption, or one that shares a phrase of four words
with another criterion's description. Original prose, like the restatement.

**Impact** (`impact`) — why a criterion matters: the people it helps, named concretely, and what
happens to them when it fails. On the page it is headed "Why it matters" and sits under the
restatement. Original prose, checked against the criterion's W3C Understanding page.

**History** (`history`) — where a criterion came from: the WCAG version and year that added it,
what came before it, and any change in meaning since. On the page it is headed "Where it came
from" and ends with a link to the criterion's W3C Understanding page. One sentence is enough
when that is all there is.

**See also** — the two or three criteria a record names as related, each with a one-sentence
reason to read it next, shown as index cards at the foot of the criterion page.

**Quick check** — one "Does this pass?" question on a criterion page, built on its fail or pass
example, whose written answer is announced when the reader chooses. Never scored or remembered.
The page states the verdict as a word and a glyph ("Passes 1.4.3"); `answer` gives the reason.

**Test procedure** (`procedure`) — the ordered steps a reader follows to check their own
interface against a criterion. On the page it is headed "How to test". Not the site's own tests.
A list of plain-text steps. Every criterion record has one, of three steps at least.

**Common question** (`questions`) — a question people ask about a criterion, with a short
answer. On the page they are headed "Common questions". Every criterion record has at least one.
Each is a `CommonQuestion`, `{ question, answer }`, both plain text and both required.

**Example** — a rendered piece of interface, not a description of one. Every criterion has a
**fail example** and a **pass example**. On screen these are labelled "Broken" / "Fixed" on
criterion pages and "Badly" / "Well" on colour pairs; those words are copy, not terms.

**Live example** — an example the reader can operate: tab through it, hover it, submit it. It
lets the reader *experience* the failure or the fix as a user would, but not change how it is
built — changing it is a lab's job. A live example reads fully as a static example before any
script runs, and its caption is true in both states. The fail and pass examples stay side by side;
neither turns into the other in place. In a live fail example the reader operates the failure
through simulated input; in a live pass example they operate it for real.

**Simulated input** — how a reader operates a depicted failure: buttons such as "Press Tab",
"Hover" or "Read it aloud" that move a drawn focus ring or cursor and write to the instruments,
while the broken interface itself stays inert and hidden from assistive technology. The failure is
experienced without ever being committed against a real keyboard or screen-reader user.

**Colour check** — the tool that measures one text colour against one background against every
contrast threshold, shown in a realistic preview drawn in the two colours. It checks a pair, not
a site.

**Caption** — the one line under an example naming the single thing that is wrong, or the single
thing that changed. Not a summary of the criterion.

**Diff** — the optional markup or CSS diff beneath the visual, for criteria whose point is
code-level. Changed lines carry `-` / `+` glyphs *as well as* tint, so the diff reads in
greyscale.

**Measured ratio** — a contrast ratio displayed on an example. Always computed from the colours
the example actually renders, by the contrast engine. Never a literal in content data.

---

## Demos

**Demo** — an animated illustration of a criterion whose point is temporal: focus moving, a
screen reader announcing, a layout reflowing. There are nine. They are code-driven, silent,
looping, captioned. They are **not video files** — never introduce `<video>` or a media asset.

**Timeline** — how a demo is authored: an ordered list of keyframes.

**Keyframe** — one entry in a timeline, carrying a timestamp `t`, a visual state, and a caption.
Captions live on keyframes so they cannot desynchronise from the visuals.

**`frameAt(timeline, t)`** — the runtime. A **pure** function returning the state and caption in
effect at time `t`. This is the only path to the screen: pause is "stop advancing `t`", scrub is
"set `t`", loop is "`t` modulo duration", reduced motion is "do not auto-advance". If you are
writing a second rendering path, the abstraction has been broken.

**Player** — the shell that binds a timeline to the DOM: 16:9 chrome-less browser mock, caption
line, and transport row. One player, nine timelines.

**Lab** — an interactive exhibit the reader controls directly, such as dragging a slider that
fades text until it fails 1.4.3. Distinct from a demo: a demo plays a timeline, a lab responds
to the reader. A lab adds to a criterion's fail and pass examples and never replaces them. The
colour check is a lab. Every criterion has at least one lab: readers see each criterion pass and
fail by changing it themselves. The motion a lab shows is the reader's change taking effect —
never something that plays on its own.

**Lab folder** — `src/labs/<name>/`: one lab (or the few that share a component file) with its
component, models, query module, `lab.ts` registration and `lab.css`. The registry finds it
by its `lab.ts`; `src/labs/shared/` holds the parts every lab uses and is not a lab folder.

**Verdict** — the line in a lab stating whether the lab's current state passes or fails, naming
the criterion by number and carrying a glyph as well as colour: "1.4.3 fails". A lab that shows
several thresholds names the one its verdict judges: "1.4.3 fails for body text". Every lab
has exactly one, and it is announced politely after the reader stops changing things, and after
Swap and Reset, naming the action.

**Flagship lab** — a lab with more depth than crossing the pass/fail line once: several
thresholds, presets, or markup the reader edits. A handful of criteria have one; every other lab
only has to let the reader cross the line at least once.

**Instrument** — a reusable part that labs are built from and that readers learn to recognise
across criteria: the announcement log, the focus tracker, the zoom frame, the vision filter, the
clock, the gesture pad, the mock player and the mock site. One instrument, many labs.

Under a live example the instruments are registered by id (`src/live/instruments.tsx`), grouped
here with the eight they belong to:

- Announcement log: `announcement-log`, what a screen reader says; `voice-log`, the same lines
  naming the voice (language) each is read in.
- Focus tracker: `focus-tracker`, the Tab stops, where focus is and its trail; `key-log`, the
  last key sent, where focus was and what it set off; `pointer-log`, where the pointer went and
  what the tooltip did; `context`, every page the example has shown and what moved it there.
- Zoom frame (drawn by the stage, not registered): `zoom-meter`, the zoom, window and what
  scrolls; `text-fit`, text size, spacing and whether a box clips; `orientation-meter`, the way
  up and whether content shows; `text-look`, how sharp the heading is and whether it takes the
  reader's colours.
- Vision filter: `vision-filter`, the filter on and whether each colour cue still stands out.
- Clock: `clock`, the mock time and each change the example made on it.
- Gesture pad: `gesture-pad`, the last gesture drawn over the targets; `voice-control`, the
  last voice command and what it clicked; `autofill`, what autofill put in each field.
- Mock player: `mock-player`, what is heard and captioned, and where the player is now.
- Mock site: `mock-site`, the page, the ways round and the trail; `menu-order`, `search-name`
  and `help-place`, the menu, search control and help link on each page, judged against the
  first.

**Announcement log** — the instrument showing what a screen reader would say. Like a measured
ratio, it is computed from the markup actually rendered, never typed in, so it cannot drift from
what it describes.

**Mock site** — a miniature site of a few pages, inside a lab, that the reader moves between. For
the criteria that are only visible across pages: consistent navigation, identification and help,
and multiple ways.

**Mock player** — the stand-in for a video in the media criteria (1.2.x): a scene drawn by a
timeline, with captions, a transcript or description cues the reader switches on and off.
Silent, so audio description appears as on-screen cues. Not a video file.

---

## The page

**Criterion page** — the page for one criterion: its restatement, facts, fail and pass
examples, and any diff, demo or lab. The unit people link to.

**Learning path** — the one curated order of six criteria a newcomer starts with, shown as
"Start here" on Home. Each criterion page on it names its step and the next one; the step
comes from the page. The steps a reader has opened are kept in the browser's localStorage, so
Home can mark them "Read".

**Glossary** — `/glossary/`, the page defining the words a newcomer meets, one **glossary
entry** (a term and one or two plain sentences) each. A page links a term's first use to its
entry, marked by hand in a criterion record's prose as `[words](glossary#id)` and in a post as
`[words](/glossary/#id)`. Not this file, which is the project's vocabulary, not the reader's.

**Index card** — the short linked summary of a criterion (number, name, level, the "fails when"
line) used in the index, on Home and in a criterion page's see-also. With a see-also reason
it says why to read the criterion in place of the "fails when" line. It leads to the criterion page.

**Post** — a dated article in the blog on a subject no single criterion page covers: a topic
that spans criteria, a change between WCAG versions, the law, a way of testing, or the criteria
one role or one component meets. It is not where a newcomer's first questions ("What is WCAG?",
"What does Level AA mean?") are answered: the learning path and the glossary do that. A **role
post** follows one piece of that role's work in the order they do it; a **component post**
describes the component in prose and markup and shows, by embed, each criterion it meets. It links to
every criterion page it discusses and never restates one; the criterion page stays the authority
on its criterion. A post may show a criterion's existing examples and labs, but brings none of
its own. It is one Markdown file, `src/blog/posts/<slug>.md`: its **frontmatter** (`title`,
`description`, `published`, `updated?`, `criteria`) and its **post body**, which the build turns
into a tree of plain nodes (`PostNode`, `src/blog/post.ts`). The **slug** is the file name and
the post's address, `/blog/<slug>/`, and never changes once published: `tests/slugs.test.ts`
fails if a post file the history ever added is gone.

**Writing standard** — `docs/WRITING.md`, the voice, banned constructions, substance, sources
and length every post, test procedure and common question is written to. The **writing test**
(`tests/writing.test.ts`, its rules in `tests/writing.ts`) checks the parts a machine can, in
the verify gate; the owner's review of the pull request checks the rest (ADR 0007).

**Post rule** — a writing rule that reads a whole post body rather than one paragraph, such as
the glossary link rule: an entry in `POST_RULES` (type `PostRule`) in `tests/writing.ts`.

**Embed** — a line in a post body that shows something the site already has, exactly as its
criterion page shows it, with a link to that page: `::example{num="1.4.3"}` is that criterion's
fail and pass examples, `::lab{id="fade-text" num="1.4.3"}` is that lab with its verdict naming
that criterion. An embed points, it never adds: it takes no other attribute and no label, and
there is no embed for an example or lab of the post's own.

**Blog index** — `/blog/`, every post newest first with its date and description. "Blog" is in
the header nav, and the index and the post pages sit under it.

**Blog feed** — `/blog/feed.xml`, an Atom 1.0 feed of every post in full, newest first, with
absolute addresses (ADR 0006). An embed in it is only a link to its place on the criterion page. The blog index and each post page link it from their head.

**Further reading** — the section of a criterion page listing up to three posts whose
`criteria` include that criterion, newest first. Built from the posts' frontmatter, and absent
when no post discusses the criterion.

**Site origin** — `SITE_ORIGIN`, the production address `https://wcagencyclopedia.com`. Joined
to a route's path, it gives the page's **canonical URL**, the one absolute address crawlers are
told to credit (ADR 0006).

**Share card** — the 1200×630 image a page's link shows when shared, named by its `og:image`
tag: one per criterion page (number, name, level and principle marker), one per post (title,
published date and the criteria it discusses, `postCard` in `src/site/share.ts`), and one site
card for the fixed pages and the blog index. Drawn at build time into `dist/share/`.

**Crawl files** — `robots.txt` and `sitemap.xml`, written into `dist/` by the prerender step.

**Breadcrumb trail** — a page's path from Home to itself, as **crumbs** (a route path and the
name it is shown with), from `trailFor` in `src/site/breadcrumbs.ts`, the page's own crumb named
by `pageName` (`src/site/meta.ts`). The criterion page and the post page draw it, and the
structured data repeats it on every page below Home. Home and the 404 page have none.

**Structured data** — the JSON-LD blocks in a page's head that tell search engines what the
page is (`src/site/jsonLd.ts`): `WebSite` and `Organization` on Home, a `BreadcrumbList` on
every other page, a `TechArticle` about the criterion on each criterion page, and a
`BlogPosting` about the criteria it discusses on each post page. The organisation is author and
publisher; no person is named.

**404 page** — "Page not found", `NOT_FOUND` in `src/site/routes.ts`: written once to
`dist/404.html` and served with status 404 for any path that matches no built file. Not a
route, so it is in neither the sitemap nor the per-route checks, and it is `noindex`.

**Token** — a CSS custom property in one of the two theme palettes. Token names and values come
from the `:root` block of `design/mockups/swatch/swatch.css` verbatim, so the design and the
build stay diffable.

---

## Testing

**Token contrast audit** — the test enumerating every foreground/background token pair that
actually occurs, in both themes, asserting 4.5 : 1 for body text and 3 : 1 for UI and large text.
The site's central claim; the only one that rots silently.

**Data-integrity test** — asserts every criterion record is complete and that the corpus is
exactly the 55 A/AA criteria.

**Axe scan** — Playwright plus axe-core against every built page, in both themes and at 320px.

**Verify gate** — `npm run verify`: types, unit tests, build, axe. The single gate. Never
commit red.

---

## Standing constraints

- **The page obeys every criterion it documents.** Where a design choice would fail a criterion
  on the page, the design changes. This outranks visual fidelity.
- **Nothing is carried by hue alone**, anywhere, including in the site's own chrome.
- **Failures are depicted, never committed.** A lab or example may show a failure inside its own
  mock — a drawn keyboard trap with an always-available, labelled escape; a flash-rate graph
  instead of flashing; a countdown that never really expires the reader's session — but the real
  page never fails a criterion. 2.3.1 never flashes, not even when broken.
- **Motion never carries meaning on its own.** Every animated change ends in a readable state and
  a text verdict. Under reduced motion, or with motion switched off, changes are instant and
  nothing is lost.
- **No backend.** Static build. The only persisted state is the theme preference.
- **English only.** No i18n layer.
