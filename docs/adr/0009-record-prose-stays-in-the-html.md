# 0009: Record prose stays in the HTML, not the client bundle

Every page is pre-rendered and then hydrated whole (ADR 0001), so until now every criterion
record, prose and all, rode in the one client bundle that every page loads. The newcomer rewrite
(#98) adds an impact, a history, see-also reasons and a quick check to all 55 records, and the
bundle budget only recorded each rise (760 kB to 778 kB for the first six). A site about access
should not make people on low-end devices download every page's prose to read one.

The prose a page only displays is now written into the static HTML and never shipped as script.
The client build reads each guideline module through the `clientProseStubs` Vite plugin
(`src/criteria/serverProse.ts`), which replaces a record's `gist`, `impact`, `history`,
`procedure`, `questions`, quick-check `question` and `answer`, and see-also `reason`s with stubs
of the same shape. The page renders those inside `Prose` (`src/components/Prose.tsx`), marked
`data-prose`; before `hydrateRoot`, the client entry copies each marked element's HTML, and
`Prose` renders that copy with `dangerouslySetInnerHTML`. The markup matches the server's, so
React keeps it, and the copy outlives hydration, so the quick check can reveal its answer again.
The SSR build, the unit tests and the dev server read the modules as written.

What stays in the bundle is what the client uses: identity and level fields, the restatement
(the index filter searches it), the examples with their captions, the diff, demos, labs, see-also
numbers and the quick-check verdict.

## Considered options

- **Lazy-load each record's prose per route** (like a post's body). Not adopted: the prose would
  still download as script on every criterion page, only to re-render text the HTML already holds.
- **Move prose into separate files per record.** Not adopted: it splits the unit of authoring
  (CONTEXT.md "Criterion record"), breaks the one-record line range that dates a page
  (`pageHistory`), and would churn all 55 records while they are being rewritten.
- **Islands or partial hydration.** Not adopted: a framework change for what one component and
  one build transform do.

## Consequences

- Adding or rewriting a record's impact, history, procedure, questions, quick check or see-also
  reasons no longer grows the bundle. `jsBytes` fell from 778000 to 687000.
- Record prose a page shows must sit in a `Prose`, with its field stubbed by the plugin; a field
  the client build strips but the page renders outside `Prose` breaks hydration on that page.
  `e2e/bundle.spec.ts` fails if any stripped prose reaches `dist/assets`, and
  `e2e/criterion-page.spec.ts` checks the learning-path pages keep their prose through hydration.
- The plugin finds records by shape (an object literal with `num`, `plain` and `procedure`) and
  needs `quickCheck` and `seeAlso` written as literals, which the records already are.
