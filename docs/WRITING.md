# Writing

The standard for every post (`src/blog/posts/<slug>.md`), for the prose of every criterion
record (the restatement, impact, history, see-also reasons, test procedure and common
questions) and for every glossary entry in `src/glossary/glossary.ts` (CONTEXT.md). ADR 0007
says why it exists. The copy rules in `design/new-design/DESIGN-GUIDE.md` §11 apply too: plain
language, British spelling, sentence case, numbers with their unit, and "Name it the first
time".

Two checks hold it. The **writing test**, `tests/writing.test.ts` with its rules in
`tests/writing.ts`, runs in `npm run verify` and fails a post for anything below marked
_(tested)_. The owner's **review** of the pull request covers the rest. Nothing publishes
without that review.

Run the test alone while drafting:

```sh
npx vitest run tests/writing.test.ts
```

Each failure names the rule, the post and the text that broke it. The post's own build checks
(frontmatter, links, headings, what a body may hold) are in `docs/CONVENTIONS.md`, "Blog posts";
the writing test reports those too.

## Voice

- Write to one newcomer (ADR 0008): someone who makes websites and is new to accessibility and
  to WCAG. Explain every term the first time you use it. Say what goes wrong and who it hurts,
  then what to do, then how to check it.
- Plain and specific. Every sentence carries a fact, a step or an example. Cut sentences that
  only announce the next one.
- Short sentences, active voice, "you" for the reader. No "we" for the site.
- Claim only what you can show or source. No hype, no promises, no feelings on the reader's
  behalf.
- No byline, and nothing about how the post was written. The site, "WCAG Encyclopedia", is the
  author.
- Restate, never reproduce: no WCAG normative text copied across. Quote a source only where its
  exact words matter (a legal text, say), briefly, in quotation marks, with the source named.

## Banned constructions _(tested)_

Each is matched in any case, in the title, the description and every paragraph of the body,
and in every restatement, impact, history, see-also reason, test procedure, common question
and glossary entry. Code is not read.

| Construction | Why |
| --- | --- |
| "delve" | A word almost no one uses in speech. It marks text as generated and says nothing "look at" or "explain" does not. |
| "in today's digital landscape" | An opening that could start any article on any subject (also "in today's world", "age", "era"). Start with the fact the reader came for. |
| "it's important to note" | It announces a point instead of making it (also "it's worth noting", "it is crucial to remember"). If it matters, say it. |
| "not just X, but Y" | A sales construction that inflates the second half (also "not only … but"). Say the thing it does. |
| "it's not X, it's Y" | It argues with a claim nobody made in order to sound decisive (also "this isn't X, it's Y"). State what is true. |
| "navigate the complexities" | Filler that makes a subject sound harder than it is (also "intricacies", "maze"). Name the part that is hard. |
| "unlock" | Marketing for "allow" or "make possible". Say what becomes possible, and for whom. |
| "seamless" | A claim no reader can check. Describe what works and how you know. |
| "robust" (outside principle 4, Robust) | Vague praise, and confusing on a site where Robust is the name of principle 4. Use it only as that name, capitalised, next to "principle" or "4". |
| "game-changer" | Hype. No criterion changes a game; say what changes for the reader. |
| "in conclusion" | A school-essay signpost (also "in summary"). The last section is the conclusion; let its heading say what it holds. |
| "ever-evolving" | Filler that dates nothing (also "ever-changing"). Give the version or the date that changed. |
| "leverage" | Business jargon for "use". |
| "empower" | It promises a feeling instead of naming what a person can now do. |
| "realm" | Grand wording for "area" or "subject", or for nothing at all. |
| "tapestry" | A metaphor that stands in for the actual list of things. |
| "a testament to" | Praise in place of evidence. |
| "plays a crucial role" | It says something matters without saying what it does (also "vital", "key", "pivotal" role). Say what it does. |
| straight apostrophes and quotation marks | The site sets copy with curly marks: ’ for an apostrophe, “ ” around a quotation. A straight `'` or `"` is a typewriter mark that reads as code or unfinished text. Markup written out in prose, such as `lang="en"` or `alt=""`, is code and keeps its straight quotes. `e2e/quotes.spec.ts` holds every built page to the same, components and labs included. |
| more than one em dash in a paragraph | A run of dashes reads as breathless and hides the structure of the sentence. Use one, or a comma, a colon or a new sentence. |
| three-item lists of adjectives | "Fast, simple and accessible" is rhythm, not information. Keep the one you can show, and show it. A list of nouns ("borders, icons and focus rings") is fine. |

The adjective check is a heuristic: it treats a word as an adjective when it is on a short list
or ends like one (-ive, -ous, -ful, -less, -able, -ible, -ic, -al, -ary, -ish). If it flags a
list that is not adjectives, reword it anyway; a list of three that reads like adjectives reads
like this rule's target to a person too.

A new rule is one entry in `RULES` in `tests/writing.ts`, with its reason and an example sentence
that must fail it, and a row here under the same name. The test checks both. It then runs over
every existing post, so a new rule can fail an old post: fix the post in the same change.

## Substance

A post covers what no single criterion page does: a topic that spans criteria, a change between
WCAG versions, the law, a way of testing, or the criteria one role or one component meets. It
never restates a criterion page; it links to it. A newcomer's first questions ("What is WCAG?")
belong to the learning path and the glossary, not to a post.

- A **role post** takes one piece of the role's work, in the order they do it ("what a designer
  decides before handing over a mockup"). A role post that cannot be ordered that way is a
  filtered index, not a post.
- A **component post** describes the component in prose and a markup snippet, and shows each
  criterion it meets by embed. A post that needs an exhibit the site lacks waits for a lab,
  built under the criterion it belongs to.
- Link a glossary term's first use to its entry _(tested)_ and still explain it in a clause
  _(review)_: the feed and a search result carry the post without the glossary. See "Glossary
  links in a post" below.
- `published` is the date the post's pull request merges.

Every post carries:

- **The criteria it discusses**, each linked to its page _(tested)_, and listed in `criteria`
  in the frontmatter (the build fails on a mismatch either way). The list also puts the post,
  with its `description`, under "Further reading" on each of those criterion pages.
- **A concrete example**: a criterion's own example or lab shown in the post, or a worked case
  with real values (a colour pair and its ratio, a field and its label). Review.
- **Sources**, in a section headed `## Sources` _(tested)_. See below.
- **Frontmatter** with every required field _(tested)_: `title` (30–65 characters),
  `description` (70–160), `published`, `updated` when it changes, `criteria`.
- **A slug chosen for good** _(tested)_: the file name is the post's address and its feed id,
  so pick it before the first commit and never rename or remove the file after.
  `tests/slugs.test.ts` fails on any post file the history once held that is gone. Adding a
  post needs nothing else: committing its file is what makes the slug permanent. A correction
  goes into the post, with `updated`, never a new slug.

A test procedure is an ordered list of steps a reader can follow with a browser and, where it
needs one, a named free tool. Each step is one action and what to look for. A common question
is one a reader would type into a search box, and its answer starts with the answer ("Yes, …",
"No, …", "Only when …") before the reason.

## Glossary links in a post _(tested)_

A post links the first use of every glossary term in its body to the term's entry, written as a
path from the root: `[screen reader](/glossary/#screen-reader)`. Later uses need no link. The
terms come from the glossary itself (`src/glossary/glossary.ts`), so a new entry is checked with
no change to the test. The words that mean an entry are `TERM_WORDS` in `src/glossary/terms.ts`
where it has the entry ("Level AA" for level, "assistive technologies" for assistive
technology); otherwise the entry's term, singular or plural, in lower case or capitalised at the
start of a sentence. A capitalised term in mid-sentence is a name, not the term: the Web
Accessibility Directive, Lighthouse's Accessibility panel. A term inside a longer one is a use of
the longer one ("Accessibility" in "European Accessibility Act"). A link to an id the glossary
does not have fails, as in a record.

Code, headings and the text of other links are not read, since none can carry a glossary link:
a term first met in a heading or a criterion link is linked at its first use in the prose after.
The title and description are not read either. The test checks the link; the review checks
that the term is also explained in a clause.

| Rule | Why |
| --- | --- |
| a glossary term whose first use is not linked | A newcomer meets the term here first. A link to its glossary entry gives the fuller definition one step away; later uses need none. |

The rule is an entry in `POST_RULES` in `tests/writing.ts`: a rule that reads the whole body,
not one paragraph, with its reason and an example sentence that must fail it at the top of a
post.

## Sources _(tested)_

Primary sources only, each one fetched and read while drafting. A post lists them under
`## Sources`, one link each, written in full (`https://…`), with the publisher after the link:

```md
## Sources

- [Understanding Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), W3C
```

The test fails a post with no `## Sources` section, with no source on an allowed domain, or
with any source off them. The allowed domains are `SOURCE_DOMAINS` in `tests/writing.ts`, and
any subdomain of one:

- **Standards**: W3C (WCAG, Understanding, Techniques, ARIA), WHATWG, ETSI (EN 301 549).
- **Law and regulators**: EU law and the Commission (`europa.eu`), UK legislation and
  guidance (`gov.uk`), the US Department of Justice, Access Board, Section 508, eCFR and
  Federal Register, and Canada's federal law and guidance.
- **Health statistics**: the World Health Organization (`who.int`), for how many people live
  with a disability. Home's figure, about one in six people worldwide, cites its "Disability"
  fact sheet.
- **Browser and assistive-technology vendors**: Mozilla (MDN), Apple, Microsoft, Chromium and
  Chrome, WebKit, Google's Android and support documentation, NV Access (NVDA), Freedom
  Scientific (JAWS).

A new primary source is one line in `SOURCE_DOMAINS`, reviewed with the post that needs it.

Cite the WCAG 2.2 Understanding pages and techniques (`w3.org/WAI/WCAG22/…`). The 2.0 and 2.1
copies are no longer maintained and some changed: the 2.0 G183 asked for a cue on hover and
focus, the current one asks only for 3 : 1 against the surrounding text. `tests/w3cSources.test.ts`
fails a post, record or page that links to an old copy _(tested)_. A review that corrects a fact
names the 2.2 page it read, and checks it there rather than from memory. Read a technique's
procedure, not only its summary. EUR-Lex refuses automated readers, so read an
EU act's Official Journal text at `publications.europa.eu/resource/celex/<CELEX number>` and
cite the EUR-Lex page.
No statistic without a primary source next to it. No blog, vendor marketing page, overlay
company or secondary summary, however good.

## Length _(tested)_

A post is **900 to 2,500 words**, counting its prose and leaving out code. Under 900 rarely
covers a topic no criterion page does; over 2,500 is two posts. Test procedures and common
questions have no word count, but an answer longer than a short paragraph is a post.

A glossary entry's definition is **one or two sentences**: what the word means, then, where it
helps, who it matters to or how it shows on a page. A full stop inside a number ("WCAG 2.2",
"4.5:1") does not end a sentence.

## Criterion records _(tested)_

A criterion page teaches in this order: what the criterion asks (the restatement), who it helps
and what happens to them when it fails (impact, "Why it matters"), the examples, how to test,
the common questions, then where it came from (history, "Where it came from") and what to read
next (see also). Each field is plain text and original prose. Every fact in impact and history
is checked against the criterion's WCAG 2.2 Understanding page, and the review names that page.

- **Restatement**: what the criterion asks, for someone who has never read WCAG.
- **Impact**: name the people concretely ("people who use a screen reader", not "users with
  disabilities") and say what happens to them when it fails. The Understanding page's Benefits
  section lists who it helps.
- **History**: the WCAG version and year that added the criterion, what came before it, and
  any change in meaning since. One sentence is enough when that is all there is. Open with the
  short form, the version then its year in brackets: "[WCAG](glossary#wcag) 1.0 (1999) asked
  for …", then "WCAG 2.0 (2008) made it [success criterion](glossary#success-criterion) …".
  Only 1.1.1, the first criterion a newcomer reads, spells it out: "The first Web Content
  Accessibility Guidelines, WCAG 1.0, asked … in May 1999". The sources are the same for every
  history: the WCAG 1.0 Recommendation, W3C's comparison of WCAG 1.0 and 2.0, and the WCAG 2.0,
  2.1 and 2.2 Recommendations. Never type the Understanding link: the page adds it from
  `understanding` in `src/criteria/manifest.ts`.
- **See-also reason**: why to read that criterion next, not what it says. Cross guidelines when
  that is more useful (1.4.3 to 1.4.11).
- **Quick check**: a question a newcomer can answer from the examples, about a case the page
  does not show, ending "Does it pass 1.4.3?". The answer is the reason, in one to three
  sentences; the page adds "Passes" or "Fails" with a glyph, so the answer need not repeat it.
  Mix passes and fails across records, so the answer is not always no.
- **Glossary links**: link the first use on the page of every term that has a glossary entry
  (WCAG or Web Content Accessibility Guidelines, success criterion, Level A, AA or AAA, screen
  reader, and so on), by hand, as `[screen reader](glossary#screen-reader)`: the words the reader
  sees, then the entry's id from `src/glossary/glossary.ts`. Link each entry once, whichever of
  its words come first: "Level AAA" in an answer links the level entry, so "Level AA" in the
  history after it does not. `unlinkedTermProblems` (`tests/criteria.test.ts`) fails a
  record whose page uses a term and never links it, for the terms
  whose words mean nothing else (`TERM_WORDS` in `src/glossary/terms.ts`) _(tested)_; for the
  rest, such as label or principle, judge whether the word means the entry. The same rule holds
  on Home and every other page, where a term inside a link or a heading, such as a card that is
  one link, cannot carry a link, so its first use outside one is linked
  (`tests/homePage.test.tsx`). In a record, only the restatement, impact, test procedure steps,
  answers and history draw links; a term first met in a question is linked in its answer. Still
  explain the term in the sentence where a newcomer needs it, since a link is not an explanation.
  `glossaryLinkProblems` (`tests/criteria.test.ts`) fails an unknown id, a second link to the
  same entry, a link that is not the first use of its words, or a mark in a caption, question,
  quick check or see-also reason _(tested)_. The quick check shows as plain text, so a term it
  meets first is linked earlier, in the restatement or impact.

Gotchas that recur when rewriting a record:

- **History is history.** It says which version added the criterion and when, what came before
  and what changed. It does not restate what the criterion asks; the restatement does that.
  The dates: WCAG 1.0 5 May 1999, 2.0 11 December 2008, 2.1 5 June 2018, 2.2 5 October 2023.
  Where a fact holds for a version's additions as a group (2.1's additions for people using
  phones and tablets), say so, not that this one criterion was added for them.
- **Quick check.** The question says exactly what the code does ("a CSS counter draws each
  number", not "the numbers are drawn by hand"). The answer anticipates what a newcomer testing
  it may see, such as a browser or screen reader that behaves differently. It comes before the
  test procedure in page order and carries no links, so it cannot be the first use of a term:
  leave out "Level A/AA/AAA" (name the AAA criterion instead) and `aria-*` attributes unless
  the restatement or impact already links them.
- **Words that count as a term.** `aria-label` is a use of "label" and any `aria-` attribute a
  use of ARIA, so link label or ARIA before them. Captions and diff notes count as page prose
  but cannot carry a link: reword them, or link the term earlier in the restatement or impact.
- **Gist.** A newcomer restatement's first sentence is usually too long for the description, so
  the record needs a `gist` of about 95 characters or fewer (the description adds "Broken:" and
  the fail caption, 160 in all). It must not share a four-word phrase with another criterion's
  description (`tests/headMeta.test.ts`).
- **"Rule".** The style test fails the word anywhere in a record, see-also reasons included
  ("broadcast rules" too): write "standard" or name the criterion.

The test counts a sentence as ending at a full stop, question mark or exclamation mark followed
by a space, so "1.4.3", "4.5:1" and a closing quotation mark end nothing. Each limit is an entry
in `FIELD_RULES` in `tests/writing.ts`, with a reason and an example that must fail it, and a
row here under the same name.

| Limit | Why |
| --- | --- |
| a restatement over three sentences | The restatement is the first thing a newcomer reads on the page. Past three sentences it stops being a summary. |
| impact outside two to four sentences | One sentence cannot name who is affected and what happens to them; five is an essay above the examples. |
| impact that names no group of people | Impact says who the criterion helps. A sentence about the page alone leaves the reader to guess whom it fails. |
| history over four sentences | History is context, not the lesson. Where there is little to say, one sentence is enough; four is the most. |
| history without a year | A version number alone means nothing to a newcomer. The year says how long the criterion has been expected. |
| a see-also reason over one sentence or 90 characters | The reason sits under a card and is read at a glance. One short sentence says why to click; more is a paragraph. |

## Naming a criterion

- The first time a post names a criterion, give its number and its name, as WCAG writes the
  name, and link it to its page: `[1.4.3 Contrast (Minimum)](/criteria/1.4.3/)`.
- The link text of every criterion link holds its number or its exact name _(tested)_, so the
  reader knows where it goes. "This criterion" or "the contrast rule" is not a link text.
- After the first mention, the number alone ("1.4.3") or the name alone is enough.
- Give the level when it matters to the point: "1.4.3 Contrast (Minimum), Level AA".
- A principle is named by its number and name: "principle 4, Robust". A guideline by its
  number and name: "guideline 1.4, Distinguishable".
- Say "success criterion" only where it is needed to be exact (in a legal context, say);
  "criterion" otherwise.
